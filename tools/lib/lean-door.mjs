// The lean door (LEDGER 4vh), arm B of the door A/B (tools/door-ab.mjs).
// Today's door (model-door.mjs `assemble`, arm A) carries the service's
// whole rules segment AND the order steps with the owner's whole ledger,
// and gives the role's own knowledge packs as ids only. The lean door
// carries, stable parts first so the cache still works:
//   1. the service's rules that need judgement, whole; a rule a code
//      gate already enforces (checkOutput and the gates it calls) is
//      named in one line, with how it is enforced (gatedOf);
//   2. the role's own SKILL.md, whole, then the playbook of the step;
//   3. the order's brief;
//   4. the retrieved passages (the same retriever and query as arm A);
//   5. the task (the caller's message).
// The order steps (routes, hand-offs, the ledger digest) are not
// carried: they govern the order's flow, not one answer; they are
// recorded as left out (leftOutOf), never silently.
import { packsOf } from "./held-packs.mjs";
import fs from "node:fs";
import path from "node:path";
import { agentOf, briefOf, DoorRefusal, registry, REPO, servicesOf }
  from "./model-door.mjs";
import { open as openSegment, PoolRefusal } from "./knowledge-pool.mjs";
import { loadMap } from "./pool-map.mjs";
import { retrieve, passageBlock } from "./pool-retrieve.mjs";

const read = (root, f) => {
  const p = path.join(root, f);
  return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : null;
};

/** The service modules of the registry, in its order. */
function modulesOf(services, root) {
  const map = loadMap(root);
  const ids = new Set(services.flatMap((s) => map.services[s].rules));
  const mods = registry(root).modules.filter((m) => ids.has(m.id));
  const lacking = [...ids].filter((id) => !mods.some((m) => m.id === id));
  if (lacking.length) throw new DoorRefusal(`service rule ${lacking
    .join(", ")} is not a module of the door`);
  return mods;
}

/** What a module carries as text (the same as the door's). */
function moduleText(root, m) {
  const files = m.files.map((f) => {
    const t = read(root, f);
    if (t === null || t.trim() === "") throw new DoorRefusal(
      `rule module ${m.id}: ${f} is missing or empty`);
    return t;
  });
  if (m.inline === "all-mistakes") {
    return (JSON.parse(files[0]).mistakes ?? []).map((x) => `- ${x.id}: ${
      [].concat(x.what).join(" ")}`).join("\n");
  }
  return m.inline === "whole" ? files.join("\n\n") : "";
}

/** The rules segment's inline files of the services, unique. */
function segmentFiles(services, root) {
  const seen = new Map();
  for (const s of services) {
    for (const f of openSegment(s, "rules", { root, text: true,
      scope: services }).files) {
      if (f.inline && !seen.has(f.path)) seen.set(f.path, f);
    }
  }
  return [...seen.values()];
}

/** How each gated module is enforced, in words a reviewer can check. */
const HOW = {
  "ambition-copy": "copyAmbitionFaults flags size words that frame the "
    + "client or work as small, basic or limited; the spirit of the rule "
    + "(a big, ambitious vision) is judged, not gated",
  "briefing-gate": "briefingFaults refuses a password ask or a price "
    + "figure, only for a call that names the briefing gate",
  "seo-geo-answer-blocks": "answerBlockFaults counts the words of the "
    + "answer paragraph under every H1 and H2 (aim 40 to 60 words)",
};

/** The modules a code gate enforces (a `check` in the registry): each
 * is named in one line instead of carried whole. */
export function gatedOf(services, root = REPO) {
  return modulesOf(services, root).filter((m) => m.check).map((m) => ({
    id: m.id, files: m.files,
    enforcedBy: `${m.check.file}#${m.check.fn}`,
    how: HOW[m.id] ?? `${m.check.fn} runs on the answer`,
  }));
}

/** What the lean door does not carry, and why. */
export const leftOutOf = (services, root = REPO) => {
  const out = [];
  for (const s of services) {
    const seg = openSegment(s, "order-steps", { root, text: false,
      scope: services });
    out.push({ segment: `${s}/order-steps`, files: seg.files.length,
      why: "order flow (routes, rounds, hand-offs, the ledger digest), "
        + "not the content rules of one answer" });
  }
  return out;
};

/** The rules text of the lean door: what is whole, what is named. */
export function leanRules(services, root = REPO) {
  const gated = gatedOf(services, root);
  const gatedFiles = new Set(gated.flatMap((g) => g.files));
  let files;
  try { files = segmentFiles(services, root); } catch (e) {
    if (e instanceof PoolRefusal) throw new DoorRefusal(e.message);
    throw e;
  }
  const whole = files.filter((f) => !gatedFiles.has(f.path));
  const inSeg = new Set(files.map((f) => f.path));
  const mods = modulesOf(services, root).filter((m) => !m.check
    && !m.files.every((f) => inSeg.has(f)))
    .map((m) => ({ id: m.id, text: moduleText(root, m) }))
    .filter((m) => m.text);
  const named = gated.map((g) => `- ${g.id} (${g.files.join(", ")}): `
    + `enforced by ${g.enforcedBy}; ${g.how}.`);
  const text = ["## Rules that bind you on every call", "",
    "Rules a code gate enforces are named here, one line each; your "
    + "answer is run through the gate and sent back when it fails:",
    ...named, "", ...whole.flatMap((f) => [`### ${f.path}`, f.text, ""]),
    ...mods.flatMap((m) => [`### ${m.id}`, m.text, ""])].join("\n");
  return { text, whole: whole.map((f) => f.path),
    modules: mods.map((m) => m.id), gated, checks: modulesOf(services,
      root).filter((m) => m.check).map((m) => m.check) };
}

/** The pack of the agent that holds a playbook: its own, else a shared
 * pack marked `heldBy` it in org/packs.json. */
function packOfPlaybook(agent, playbook, root) {
  const packs = JSON.parse(read(root, "org/packs.json") ?? "{}").packs;
  return packsOf(packs, agent).find((p) => read(root,
    `skills/${p}/playbooks/${playbook}.md`)?.trim());
}

/** The role's own SKILL.md and the step's playbook, whole; a playbook of
 * a held pack brings that pack's SKILL.md with it. */
export function roleText(agent, playbook, root = REPO) {
  const skill = read(root, `skills/${agent}/SKILL.md`);
  if (!skill?.trim()) throw new DoorRefusal(`skills/${agent}/SKILL.md is `
    + "missing or empty");
  const pack = playbook ? packOfPlaybook(agent, playbook, root) : null;
  if (playbook && !pack) {
    throw new DoorRefusal(`playbook ${playbook} of ${agent} is missing`);
  }
  const held = pack && pack !== agent
    ? `\n\n## The pack of that work: ${pack}\n\n${
      read(root, `skills/${pack}/SKILL.md`)}` : "";
  return { skill: `## Your own pack: ${agent}\n\n${skill}`,
    playbook: pack ? `## The playbook of this step: ${playbook}\n\n${
      read(root, `skills/${pack}/playbooks/${playbook}.md`)}${held}` : "" };
}

/** Assembles what a lean call of `role` carries. opts: service, order,
 * jobsRoot, playbook, query, stepKind. Stable parts first: `prefix`
 * (rules, the role's SKILL.md) is the same bytes on every call of a
 * role and service; `tail` (the playbook) and `order` (the brief)
 * follow; the passages ride in the message (`passageBlock`). */
export function assembleLean(role, root = REPO, opts = {}) {
  const agent = agentOf(role, root);
  const services = servicesOf(opts.service ?? opts.services, root);
  const rules = leanRules(services, root);
  const own = roleText(agent, opts.playbook, root);
  const brief = opts.order ? briefOf(opts.order, opts.jobsRoot, root)
    : null;
  const passages = opts.query ? retrieve({ services, role: agent,
    kind: opts.stepKind, query: opts.query, root }) : [];
  const prefix = `${rules.text}\n${own.skill}`;
  return { agent, services, prefix, tail: own.playbook,
    order: brief?.text ?? "", passages, passageBlock: passageBlock(passages),
    checks: rules.checks, gated: rules.gated,
    carried: { whole: rules.whole, modules: rules.modules,
      named: rules.gated.map((g) => g.id) },
    text: [prefix, own.playbook, brief?.text ?? ""].filter(Boolean)
      .join("\n\n") };
}

/** The message with the passages in front, as the door does. */
export const leanMessage = (task, k) => k.passageBlock
  ? `${k.passageBlock}\n\n${task}` : task;
