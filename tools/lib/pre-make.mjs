// The pre-make gate (LEDGER 4tp, 4tr): a plan is checked against the
// guidelines BEFORE anything is made, so a plan that breaks one is
// refused before any model, picture or render call and nothing is
// spent. plan = { kind, madeBy, inputs, prompt, order? }. Rule sets are
// registered below; org/pre-make.json holds the lists and the one pause
// switch (4tr). Pure apart from reading that file.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { seoPlanFaults } from "./seo-plan-rules.mjs";
import { AUDIT_OPEN } from "./audit-hold.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)),
  "..", "..");
let refusal = null;

/** A plan that was refused, and why. */
export class PremakeRefusal extends Error {
  constructor(refusals) {
    super(`premake refused: ${refusals.map((r) => `${r.rule}: ${r.why}`)
      .join("; ")}`);
    this.refusals = refusals;
  }
}
export const lastPremakeRefusal = () => refusal;

/** The gate's lists: the file, or `over` (a test passes its own). */
export function config(root = ROOT) {
  return JSON.parse(fs.readFileSync(path.join(root, "org",
    "pre-make.json"), "utf8"));
}

function catalogueKinds(root) {
  const f = path.join(root, "org", "element-library.json");
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")).kinds
    : [];
}

/** The approved made-by paths of a kind: the element library's own
 * `approvedPaths` when it holds them, else this gate's list. */
export function approvedPaths(kind, cfg, root = ROOT) {
  const own = catalogueKinds(root).find((k) => k.id === kind)
    ?.approvedPaths;
  return own ?? cfg.approvedPaths?.[kind] ?? null;
}

// A test that has to make with fakes injects its own config IN CODE
// (`injectGate`); nothing is read from the environment, so no variable
// can lift the pause (LEDGER 4tr).
let injected = null;
export const injectGate = (cfg) => { injected = cfg; };
/** The config the gate reads now: a test's injected one, or the file. */
export const current = (root = ROOT) => injected ?? config(root);
export const openGate = () => ({ ...config(), visualMaking: { paused:
  false }, requiredGuidelines: [], [AUDIT_OPEN]: true });
/** The gate a test injected, or null (the audit hold reads it). */
export const injectedGate = () => injected;

const RULES = [
  function pause(plan, cfg, o) {
    const visual = cfg.visualKinds.includes(plan.kind);
    const on = cfg.visualMaking?.paused === true;
    return visual && on
      ? [{ rule: "4tr", why: `visual making is paused (${plan.kind}); `
        + "the lead lifts it on the owner's word" }] : [];
  },
  (plan, cfg) => cfg.bannedMadeBy.includes(plan.madeBy)
    || /code-drawn|primitive|procedural/i.test(plan.madeBy ?? "")
    ? [{ rule: "banned-path", why: `the path "${plan.madeBy}" is not `
      + "offered: no code-drawn 3D, raw model call, stock or rival input" }]
    : [],
  (plan, cfg, o) => {
    const ok = approvedPaths(plan.kind, cfg, o.root ?? ROOT);
    return ok && !ok.includes(plan.madeBy) ? [{ rule: "approved-path",
      why: `${plan.kind} is made by ${ok.join(" or ")}, not by `
        + `"${plan.madeBy}"` }] : [];
  },
  (plan, cfg) => (plan.inputs ?? []).filter((i) =>
    cfg.bannedInputKinds.includes(i.kind) || /horizonx|rival|capture/i
      .test(i.source ?? "")).map((i) => ({ rule: "input", why: `input `
    + `"${i.source ?? i.kind}" is a rival, capture or stock input` })),
  (plan, cfg) => promptFaults(plan, cfg),
  // no brief checklist, no making: the plan lists the guideline files it
  // has read (LEDGER 4tn); in a test run only when a test gives a config
  function checklist(plan, cfg, o) {
    if (!cfg.visualKinds.includes(plan.kind)) return [];
    const have = new Set(plan.checklist ?? []);
    const miss = (cfg.requiredGuidelines ?? []).filter((f) => !have.has(f));
    return miss.length ? [{ rule: "checklist", why: `the plan lists no `
      + `answer for the guideline files: ${miss.join(", ")}` }] : [];
  },
  // SEO and GEO plans: no invented fact, no price unless released, no
  // off-site action unapproved (the one copy: seo-plan-rules.mjs)
  (plan, cfg) => (cfg.seoKinds ?? []).includes(plan.kind)
    ? seoPlanFaults(plan).map((why) => ({ rule: "seo-plan", why })) : [],
];

const PICTURE = new Set(["pictures", "picture", "video", "film",
  "image-looks", "models-3d", "environments-3d", "mockups", "logo",
  "logo-marks"]);

/** What a prompt keeps out ("no neon", "without stock photos"), to the end
 * of its own clause, so naming a ban is not breaking it. A comma ends the
 * clause, unless it lists single words closed by "or" or "nor". */
const EXCLUDED = new RegExp("\\b(?:no|not|without|never|avoid|nor|free of)"
  + "\\b(?:(?!\\bbut\\b)[^.,;:\\n])*"
  + "(?:(?:,\\s*[\\w-]+)*,?\\s+n?or\\b(?:(?!\\bbut\\b)[^.,;:\\n])*)?", "gi");

/** Prompt rules for picture and film plans (ui-bans, 4mn, 4sd). */
export function promptFaults(plan, cfg = {}) {
  const p = String(plan.prompt ?? "");
  if (p === "" || !PICTURE.has(plan.kind)) return [];
  const out = [];
  const add = (rule, why) => out.push({ rule, why });
  const shown = p.replace(EXCLUDED, " ");
  if (/[\u0600-\u06FF]/.test(p)) add("arabic-in-picture", "Arabic "
    + "text in a picture prompt (4mn): letters in images are not made");
  if (/\bneon\b|glow(?:ing)? (?:purple|cyan|magenta)/i.test(shown)) {
    add("neon", "a neon look is banned (4sd)");
  }
  if (/stock (?:photo|image)|shutterstock|getty|unsplash|adobe stock/i
    .test(shown)) add("stock", "a stock picture is not a source (4sd)");
  if (/\p{Extended_Pictographic}/u.test(p)) add("emoji", "an emoji "
    + "icon is banned (4sd)");
  return out;
}

/** The refusals for a plan: [] when it may go ahead. `o`: { config
 * (a test's own), root }. */
export function premake(plan, o = {}) {
  const cfg = o.config ?? injected ?? config(o.root ?? ROOT);
  const out = RULES.flatMap((r) => r(plan ?? {}, cfg, o));
  refusal = out.length ? out : null;
  return out;
}

/** Throws PremakeRefusal when the plan is refused: the form the make
 * tools use, before anything is sent. */
export function assertPremake(plan, o = {}) {
  const out = premake(plan, o);
  if (out.length) {
    console.error(`premake refused ${plan?.kind}: ${out.map((r) =>
      r.why).join("; ")}`);
    throw new PremakeRefusal(out);
  }
}
