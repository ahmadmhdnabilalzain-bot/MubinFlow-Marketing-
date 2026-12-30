// The model door (LEDGER 4sk). Every model call of an agent goes through
// it: it adds the owner's rules of the call's service, the rule modules
// (org/model-door.json) and the signed brief, and judges the output with
// the modules' checks. No knowledge pack, pool page or guide is read
// (LEDGER 5dt).
import { marketingExamplesBlock }
  from "../../packages/contract/src/marketing-examples.ts";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { materialsText } from "./order-materials.mjs";
import { cardsFor } from "./ledger-scope.mjs";
import { SEAT_LINES } from "./seat-lines.mjs";
import { gateLines } from "./web-gate-rules.mjs";
import { isTalk, talkPrefix } from "./talk-core.mjs";
import { cacheMark, cacheMarkProblems, stableOf, systemWith }
  from "./prompt-cache.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.join(HERE, "..", "..");
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");

/** A call that was not made because the agent's knowledge or rules
 * are not all there. */
export class DoorRefusal extends Error {
  constructor(message) {
    super(`door refused: ${message}`);
    /** Our own door, not the client's doing. */
    this.ours = true;
  }
}
/** An output that broke a rule it carried: send it back. */
export class RuleBreach extends Error {
  constructor(agent, faults, text) {
    super(`rule breach by ${agent}: ${faults.join("; ")}`);
    this.faults = faults;
    this.text = text; // the refused answer, for a retry of the same one
  }
}

const read = (root, f) => {
  const p = path.join(root, f);
  return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : null;
};

/** The registry, read fresh each time (a test plants faults in it). */
export function registry(root = REPO) {
  const t = read(root, "org/model-door.json");
  if (!t) throw new DoorRefusal("org/model-door.json is missing");
  return JSON.parse(t);
}

/** The roster agent a role names, or a refusal. */
export function agentOf(role, root = REPO) {
  const id = role;
  if (!id || !fs.existsSync(path.join(root, "agents", id, "agent.md"))) {
    throw new DoorRefusal(`role "${role ?? "none"}" is not a roster `
      + "agent");
  }
  return id;
}

/** The whole rule set goes to every agent (LEDGER 4su): a module bound
 * to a list of roles is a slice, and a slice is refused. */
function wholeSet(reg) {
  const mods = reg.modules ?? [];
  const sliced = mods.find((m) => m.roles !== "*");
  if (sliced) throw new DoorRefusal(`rule module ${sliced.id} is bound `
    + "to some roles only; every agent carries the whole rule set");
  if (!mods.some((m) => m.id === "ui-bans")) {
    throw new DoorRefusal("the rule set has no ui-bans module");
  }
  return mods;
}

/** The names and rule modules of the services (org/door-services.json). */
function serviceTable(root) {
  const t = read(root, "org/door-services.json");
  if (!t) throw new DoorRefusal("org/door-services.json is missing");
  return JSON.parse(t);
}

/** The services a call names, as roster ids in the table's order; a
 * call with none (or an unknown one) is refused (4tz). */
export function servicesOf(raw, root = REPO) {
  const map = serviceTable(root);
  const list = [].concat(raw ?? []).filter((x) => x
    && !map.ignore?.includes(x));
  if (list.length === 0) {
    throw new DoorRefusal("the call names no service");
  }
  const ids = list.map((x) => map.aliases?.[x] ?? x);
  const bad = ids.find((x) => !map.services[x]);
  if (bad) throw new DoorRefusal(`"${bad}" is not a service`);
  return Object.keys(map.services).filter((x) => ids.includes(x));
}

/** The modules the services map to, in registry order; a module the
 * registry lacks is a refusal. */
function serviceModules(mods, services, root) {
  const map = serviceTable(root);
  const ids = new Set(services.flatMap((s) => map.services[s]));
  const lacking = [...ids].filter((id) => !mods.some((m) => m.id === id));
  if (lacking.length) throw new DoorRefusal(`service rule ${lacking
    .join(", ")} is not a module of the door`);
  return mods.filter((m) => ids.has(m.id));
}

/** The owner's rules of the services, one line each (LEDGER cards). */
function ownerRules(services, root) {
  const cards = cardsFor(root, services);
  if (!cards?.length) throw new DoorRefusal("no owner rules can be read "
    + "for " + services.join(", "));
  return cards.map((c) => `- ${c.id}: ${c.text}`).join("\n");
}

/** The brief of the call's order. Only a call that makes the brief
 * (`preBrief`) may go without one: it records "pending". */
function briefFor(opts, root) {
  try { return briefOf(opts.order, opts.jobsRoot, root); } catch (err) {
    if (opts.preBrief && err instanceof DoorRefusal) return { pending:
      true, sha256: null, version: null, amendments: 0, text: "" };
    throw err;
  }
}

/** The order record's examples as words; none when the signed brief
 * already holds them or the order keeps no list. */
const examplesOf = (ord, raw) => Array.isArray(ord.benchmarks)
  && !raw.includes("\"clientExamples\"")
  ? marketingExamplesBlock(ord.benchmarks) : "";

/** The signed brief of an order with its amendments, in full, or a
 * refusal: missing, unsigned, or older than its latest amendment. */
export function briefOf(order, jobsRoot, root = REPO) {
  const bases = [jobsRoot, jobsRoot && path.join(jobsRoot, order),
    path.join(root, "jobs", order)].filter(Boolean);
  const base = bases.find((b) => fs.existsSync(path.join(b, "docs",
    "client-brief.json")));
  if (!base) throw new DoorRefusal(`order ${order} has no client brief`);
  const raw = fs.readFileSync(path.join(base, "docs",
    "client-brief.json"), "utf8");
  const env = JSON.parse(raw).envelope ?? {};
  if (env.status !== "signed-off" || !env.signOff || !env.clientApproval) {
    throw new DoorRefusal(`order ${order}: the client brief is not signed`);
  }
  const of = path.join(base, "order.json");
  const ord = fs.existsSync(of) ? JSON.parse(fs.readFileSync(of, "utf8"))
    : {};
  const amendments = ord.amendments ?? [];
  let sources = "";
  try { sources = materialsText(ord); } catch (err) {
    throw new DoorRefusal(`order ${order}: ${err.message}`);
  }
  const latest = amendments.map((a) => String(a.date ?? "")).sort().at(-1);
  if (latest && String(env.date ?? "") < latest) {
    throw new DoorRefusal(`order ${order}: the client brief (${env.date}) `
      + `is older than its latest amendment (${latest})`);
  }
  // the client's own answers the host put on the order (5dq)
  const answers = typeof ord.clientSaid === "string" ? ord.clientSaid : "";
  const body = `${raw}\n${JSON.stringify(amendments)}${sources}`;
  return { sha256: sha(body), version: env.version ?? null, answers,
    amendments: amendments.length, examples: examplesOf(ord, raw),
    text: [`## The signed brief of order `
      + `${order} (version ${env.version}), with its amendments`, "",
    JSON.stringify(JSON.parse(raw)), "", "### Amendments",
    JSON.stringify(amendments),
    "", ...(sources ? [sources] : [])].join("\n") };
}

function moduleText(root, m, agent) {
  const files = m.files.map((f) => {
    const t = read(root, f);
    if (t === null || t.trim() === "") throw new DoorRefusal(
      `rule module ${m.id}: ${f} is missing or empty`);
    return t;
  });
  if (m.inline === "all-mistakes") {
    const all = JSON.parse(files[0]).mistakes ?? [];
    return { hash: sha(files.join("")), text: all.map((x) =>
      `- ${x.id}: ${[].concat(x.what).join(" ")}`).join("\n") };
  }
  return { hash: sha(files.join("")),
    text: m.inline === "whole" ? files.join("\n\n") : "" };
}

// every website call is told every gate its page must pass; by service,
// never by agent, so the prefix stays one cacheable part
function seatBlock(services) {
  const gates = services.includes("website");
  return ["### Lines that bind every seat",
    ...SEAT_LINES.map((t) => `- ${t}`), "",
    ...(gates ? ["### What the build checks on a website page",
      ...gateLines(), ""] : [])];
}

/** Assembles what a call of `role` carries, or throws DoorRefusal. */
export function assemble(role, root = REPO, opts = {}) {
  const reg = registry(root);
  const agent = agentOf(role, root);
  const services = servicesOf(opts.service ?? opts.services, root);
  const mods = serviceModules(wholeSet(reg), services, root)
    .map((m) => ({ m, ...moduleText(root, m, agent) }));
  const brief = opts.order ? briefFor(opts, root) : null;
  if (!mods.some((x) => x.m.id === "mistakes-of-agents")) {
    throw new DoorRefusal("no rule module is bound to " + agent);
  }
  const cards = ownerRules(services, root);
  const version = sha(`${reg.version}${mods.map((x) => x.hash)
    .join("")}${cards}`).slice(0, 12);
  // a reply in a client talk carries a small core (talk-core.mjs)
  const talk = isTalk(opts.step);
  const rules = { version, services,
    modules: mods.map((x) => ({ id: x.m.id,
      sha256: x.hash.slice(0, 12) })),
    ...(talk ? { sent: "talk-core" } : {}) };
  const prefix = talk ? talkPrefix(root)
    : ["## Rules that bind you on every call", "",
      `### Owner rules for ${services.join(" and ")} client work`, cards,
      "", ...seatBlock(services),
      ...mods.filter((x) => x.text)
        .flatMap((x) => [`### ${x.m.id}`, x.text, ""])].join("\n");
  // the order's brief comes after the role's own words, so the stable
  // part stays one cacheable prefix (4sk, W-CACHE)
  // the client's answers (5dq) and examples (5dv) ride with the brief;
  // a blind read is of the work alone
  const order = [brief?.text, ...(opts.blind === true ? []
    : [brief?.answers, brief?.examples])].filter(Boolean).join("\n\n");
  return { agent, rules, prefix, tail: "", order, gate: opts.gate,
    text: `${prefix}${order ? `\n${order}` : ""}`,
    ...(brief ? { brief: brief.pending ? { pending: true }
      : { sha256: brief.sha256, version: brief.version,
        amendments: brief.amendments } } : {}),
    checks: opts.blind === true ? []
      : mods.filter((x) => x.m.check && (!x.m.checkRoles
        || x.m.checkRoles.includes(agent))).map((x) => x.m.check) };
}

/** What the usage line records of what a call carried. */
export const recordOf = (k) => ({ agent: k.agent, rules: k.rules,
  rulesVersion: k.rules.version, briefHash: k.brief?.sha256 ?? null,
  ...(k.makerPages ? { makerPages: k.makerPages } : {}),
  ...(k.brief ? { brief: k.brief } : {}) });

/** The system prompt with the door's text appended; `own` is the
 * caller's own words that are the same on every call of its step. */
export const withKnowledge = (system, k, own) => systemWith(k, system, own);

/** Judges an output against the rules the call carried: the faults,
 * [] when it passes. The checks are existing gate functions. */
export async function checkOutput(k, text, root = REPO) {
  const faults = [];
  for (const c of k.checks) {
    const mod = await import(path.join(root, c.file));
    faults.push(...(mod[c.fn](text, k) ?? []).map((f) => `${c.fn}: ${
      typeof f === "string" ? f : JSON.stringify(f)}`));
  }
  return faults;
}

const IMAGE_MODEL = /banana|image|imagen|veo|video/i;

/** The anthropic system part of one request's params, the door's
 * text around the request's own: rules, then the step's guides, then
 * the rest, with a mark at the end of each stable part. */
function anthropicSystem(params, k) {
  const own = params.system === undefined ? []
    : Array.isArray(params.system) ? params.system : [{ type: "text",
      text: params.system }];
  const mark = (b) => ({ ...b, cache_control: cacheMark() });
  const guides = stableOf(k);
  // four marks at most: with guides, the role's words take none
  const words = own.map((b, i) => !guides && i === own.length - 1
    ? mark(b) : b);
  const rest = [...words,
    ...(k.order ? [{ type: "text", text: k.order }] : [])];
  if ((guides || k.order) && rest.length) rest.push(mark(rest.pop()));
  return [mark({ type: "text", text: k.prefix }),
    ...(guides ? [mark({ type: "text", text: guides })] : []), ...rest];
}

/** Puts the door's text into the system part of a model request body
 * (a JSON string); returns { body, delivered, why? }. A batch body
 * ({ requests: [{ params }] }) carries it in EACH request's params,
 * never at the envelope's top (W-DOOR). A request that cannot carry a
 * system text is left as it is and reported as not delivered: a
 * picture or film model is the one listed exception (`exempt`); every
 * other case has a `why`, and the gateway refuses the call. */
export function inject(provider, body, k) {
  if (typeof body !== "string") return { body, delivered: false,
    why: "the body is not text, so it cannot carry the rules" };
  let j;
  try { j = JSON.parse(body); } catch {
    return { body, delivered: false,
      why: "the body is not JSON, so it cannot carry the rules" };
  }
  if (IMAGE_MODEL.test(String(j.model ?? ""))) {
    return { body, delivered: false, exempt: "image-model" };
  }
  if (provider === "anthropic") {
    if (Array.isArray(j.requests)) {
      const bad = j.requests.findIndex((x) => !x?.params
        || typeof x.params !== "object");
      if (bad >= 0 || j.requests.length === 0) return { body,
        delivered: false, why: "a batch request has no params to carry "
          + "the rules" };
      for (const x of j.requests) x.params.system = anthropicSystem(
        x.params, k);
    } else j.system = anthropicSystem(j, k);
    const bad = cacheMarkProblems(j);
    if (bad.length) return { body, delivered: false, why: bad[0] };
  } else if (provider === "google") {
    const key = j.systemInstruction ? "systemInstruction"
      : "system_instruction";
    const cur = j[key];
    const own = typeof cur === "string" ? [{ text: cur }]
      : cur?.parts ?? [];
    const guides = stableOf(k);
    j[key] = { parts: [{ text: k.prefix },
      ...(guides ? [{ text: guides }] : []), ...own,
      ...(k.order ? [{ text: k.order }] : [])] };
  } else return { body, delivered: false,
    why: `no way to carry the rules in a ${provider} request` };
  return { body: JSON.stringify(j), delivered: true };
}
