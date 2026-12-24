// The knowledge door (LEDGER 4sk). Every model call an agent makes
// names a role. The door resolves it to a roster agent, loads the
// agent's knowledge packs and the rule modules bound to the role
// (org/model-door.json), and REFUSES the call when any is missing or
// empty. It returns the text the call must carry and the record of
// what it carried (pack ids with content hashes, the rules version),
// which the usage gateway files with the call. A module with a
// `check` also judges the agent's output (`checkOutput`) before it is
// stored or shown. "The agent did not have or use the rule" is a
// wiring fault, fixed here and proved by tools/model-door.test.mjs.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { materialsText } from "./order-materials.mjs";
import { carriedOf } from "./door-carried.mjs";
import { SKILL_REF, open as openSegment, poolRecord, mapAt, PoolRefusal,
  SERVICES } from "./knowledge-pool.mjs";
import { loadMap } from "./pool-map.mjs";
import { packOf, retrieve, passageBlock } from "./pool-retrieve.mjs";
import { isLean, leanRules, stepBlocks, stepKeeps }
  from "./rule-binding.mjs";
import { isTalk, talkPrefix } from "./talk-core.mjs";
import { baseOf } from "./action-steps.mjs";
import { forCall, judging, actionContext } from "./actions.mjs";
import { cacheMark, cacheMarkProblems, messageOf, stableOf, systemWith }
  from "./prompt-cache.mjs";
import { CleanRefusal, cleanPrefix, cutOld, familyOf, POOL }
  from "./clean-door.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.join(HERE, "..", "..");
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
const cache = new Map();

/** A call that was not made because the agent's knowledge or rules
 * are not all there. */
export class DoorRefusal extends Error {
  constructor(message) { super(`door refused: ${message}`); }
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

/** The pack ids an agent lists in its frontmatter. */
export function packIds(root, agent) {
  const t = read(root, `agents/${agent}/agent.md`);
  if (!t) throw new DoorRefusal(`agents/${agent}/agent.md is missing`);
  const head = t.split("\n").slice(0, 80);
  const at = head.findIndex((l) => /^skills:\s*$/.test(l));
  if (at < 0) return [];
  const ids = [];
  for (const l of head.slice(at + 1)) {
    const m = SKILL_REF.exec(l);
    if (!m) break;
    ids.push(m[1]);
  }
  return ids;
}

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out.sort();
}

/** The content hash of a pack: every file's path and bytes. */
export function packHash(root, id) {
  const dir = path.join(root, "skills", id);
  const card = path.join(dir, "SKILL.md");
  if (!fs.existsSync(card) || fs.readFileSync(card, "utf8").trim()
    .length < 20) throw new DoorRefusal(`pack ${id} is missing or `
    + "its SKILL.md is empty");
  const key = `${dir}:${fs.statSync(card).mtimeMs}`;
  if (!cache.has(key)) {
    const h = crypto.createHash("sha256");
    for (const f of walk(dir)) {
      h.update(path.relative(dir, f)).update(fs.readFileSync(f));
    }
    cache.set(key, h.digest("hex"));
  }
  return cache.get(key);
}

/** The roster agent a role names, or a refusal. */
export function agentOf(role, root = REPO) {
  const reg = registry(root);
  const id = reg.aliases?.[role] ?? role;
  if (!id || !fs.existsSync(path.join(root, "agents", id, "agent.md"))) {
    throw new DoorRefusal(`role "${role ?? "none"}" is not a roster `
      + "agent and has no alias in org/model-door.json");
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

/** The services a call names, as roster ids in the map's order; a
 * call with none (or an unknown one) is refused (4tz). */
export function servicesOf(raw, root = REPO) {
  const map = loadMap(root);
  if (!map) throw new DoorRefusal("org/knowledge-map.json is missing");
  const list = [].concat(raw ?? []).filter((x) => x
    && !map.ignore?.includes(x));
  if (list.length === 0) throw new DoorRefusal("the call names no service"
    + ": every call opens the pool of its service first");
  const ids = list.map((x) => map.aliases?.[x] ?? x);
  const bad = ids.find((x) => !map.services[x]);
  if (bad) throw new DoorRefusal(`"${bad}" is not a service in the map`);
  return SERVICES.filter((x) => ids.includes(x));
}

/** The map of the call's services, the same for every seat (a stable
 * cache prefix): each segment's entry, and how to open one. */
export function poolNotice(services, root = REPO) {
  const lines = ["## The knowledge pool: a map of what exists", "",
    "Rules and order steps are above, whole. The segments below are what",
    "else the pool holds for your service. The passages for this task",
    "come after your packs. You work from what is given: if something",
    "you need is not here, say what it is. A seat with a shell may open",
    "a segment: node tools/pool.mjs open <service>/<segment>."];
  for (const s of services) {
    lines.push("", `### ${s}`);
    for (const g of mapAt(s, root)) {
      lines.push(`- ${g.id.split("/")[1]} (${g.files} files, `
        + `${Math.round(g.bytes / 1024)} KB): ${g.holds}. ${g.when}.`);
    }
  }
  return lines.join("\n");
}

/** What every call of these services carries whole: the rules, then
 * the order steps (routes, rounds, sequences); unique files, in the
 * services' order. An item that binds other services only is cut. */
function ruleFiles(services, root) {
  const seen = new Map();
  for (const seg of ["rules", "order-steps"]) {
    for (const s of services) {
      for (const f of openSegment(s, seg, { root, text: true,
        scope: services }).files) {
        if (f.inline && !seen.has(f.path)) seen.set(f.path, f);
      }
    }
  }
  return [...seen.values()];
}

/** The modules the services map to, in registry order; a module the
 * registry lacks, or one no service maps, is a refusal. */
function serviceModules(mods, services, root) {
  const map = loadMap(root);
  const ids = new Set(services.flatMap((s) => map.services[s].rules));
  const lacking = [...ids].filter((id) => !mods.some((m) => m.id === id));
  if (lacking.length) throw new DoorRefusal(`service rule ${lacking
    .join(", ")} is not a module of the door`);
  return mods.filter((m) => ids.has(m.id));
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
  const body = `${raw}\n${JSON.stringify(amendments)}${sources}`;
  return { sha256: sha(body), version: env.version ?? null,
    amendments: amendments.length, text: [`## The signed brief of order `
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

/** Assembles what a call of `role` carries, or throws DoorRefusal. */
export function assemble(role, root = REPO, opts = {}) {
  const reg = registry(root);
  const agent = agentOf(role, root);
  const ids = packIds(root, agent);
  if (ids.length === 0) throw new DoorRefusal(`agent ${agent} lists `
    + "no knowledge packs");
  const packs = ids.map((id) => ({ id,
    sha256: packHash(root, id).slice(0, 16) }));
  const services = servicesOf(opts.service ?? opts.services, root);
  const set = serviceModules(wholeSet(reg), services, root);
  const family = familyOf(opts.step, services);
  if (family) return cleanCall({ reg, role, agent, services, set, family,
    opts, root });
  let files;
  try { files = ruleFiles(services, root); } catch (e) {
    if (e instanceof PoolRefusal) throw new DoorRefusal(e.message);
    throw e;
  }
  const inSeg = new Set(files.map((f) => f.path));
  const mods = set.map((m) => ({ m, ...moduleText(root, m, agent),
    ...(m.files.every((f) => inSeg.has(f)) ? { dup: true } : {}) }));
  const brief = opts.order ? briefFor(opts, root) : null;
  if (!mods.some((x) => x.m.id === "mistakes-of-agents")) {
    throw new DoorRefusal("no rule module is bound to " + agent);
  }
  const version = sha(`${reg.version}${mods.map((x) => x.hash)
    .join("")}${files.map((f) => f.sha).join("")}`).slice(0, 12);
  const rules = { version, services,
    modules: mods.map((x) => ({ id: x.m.id,
      sha256: x.hash.slice(0, 12) })),
    ...(isTalk(opts.step) ? { sent: "talk-core" } : {}) };
  const pool = poolRecord(services, { root });
  // The stable part first, so a call can cache it: the rules (the same
  // for every agent, in the registry's order), then the order's brief
  // (the same for every agent on the order); the agent's own pack list
  // comes last (LEDGER 4sk, W-T6).
  // a reply in a client talk carries a small core (talk-core.mjs)
  const talk = isTalk(opts.step);
  const act = talk ? { ids: [], block: "", gaps: [], record: {} }
    : actionsOf(opts, root);
  // a film or picture maker is sent the rules that bind its action; the
  // reviewer and everything else get all of them (4zn)
  const lean = !judging(opts) && isLean(act.ids, root);
  const blocks = [...files.map((f) => [f.path, f.text]),
    ...mods.filter((x) => x.text && !x.dup).map((x) => [x.m.id, x.text])];
  const notice = poolNotice(services, root);
  // a flow step with its own row (the concept) is sent that step's rules
  const bound = stepBlocks(blocks, ruleStepOf(opts), root);
  const prefix = talk ? talkPrefix(root)
    : lean ? leanRules(blocks, act.ids, opts.actionText
    ?? opts.query ?? "", root)
    : ["## Rules that bind you on every call", "",
      ...bound.flatMap(([name, body]) => [`### ${name}`, body, ""]),
      notice, ""].join("\n");
  // the order's brief comes after the role's own words (stable first:
  // the service's pool, the role, the order, the message; W-CACHE)
  const order = brief?.text ?? "";
  // the passages of this task come after the stable prefix, so the
  // prefix stays one cacheable block (4tz); their ids go on the record
  // the guides of the call's actions (4zn); retrieval by words is only
  // an addition, and never repeats a file the guides already carry
  const had = new Set((act.record.opened ?? []).map((x) => x.file));
  // what a task's passages are chosen for; other crafts' pages only
  // when the call's actions open them
  const wants = opts.query && !lean && !talk ? { services, role: agent,
    kind: opts.stepKind, ...(had.size ? { opened: { actions: act.ids,
      packs: new Set([...had].map(packOf)) } } : {}) } : undefined;
  // `picked`: chosen by meaning before the door (lib/picked-pages.mjs)
  // a run of several calls (`queries`) is given what any of them would
  // retrieve, in one order, so every call carries the same passages
  const found = () => (opts.queries ? [...new Map(opts.queries
    .flatMap((query) => retrieve({ ...wants, query, root }))
    .map((p) => [p.id, p])).values()]
    : opts.picked ?? retrieve({ ...wants, query: opts.query, root }));
  const passages = (wants ? found() : []).filter((p) => !had.has(p.path));
  pool.guides = { ...act.record, ...(lean ? { lean: true } : {}) };
  if (passages.length) pool.passages = passages.map((p) => ({ id: p.id,
    sha: p.sha }));
  pool.carried = carriedOf({ root, files, mods, lean, passages,
    opened: act.record.opened });
  // the system text (prefix, the call's own system, this tail) must be
  // the same bytes on every call of a role, or the API's cache misses
  // all of it: the per-call passages go in the MESSAGE (`withPassages`)
  const tail = ["## Your knowledge packs", "", packs.map((p) =>
    `- ${p.id} (${p.sha256})`).join("\n")].join("\n");
  return { agent, packs, rules, pool, prefix, tail, order, passages, wants,
    gate: opts.gate, guides: act.block, gaps: act.gaps,
    ...(opts.byStep ? { stepGuides: true } : {}),
    ...(opts.queries ? { shared: true } : {}),
    passageBlock: passageBlock(passages),
    text: `${prefix}\n${tail}${order ? `\n${order}` : ""}`,
    ...(brief ? { brief: brief.pending ? { pending: true }
      : { sha256: brief.sha256, version: brief.version,
        amendments: brief.amendments } } : {}),
    checks: (reg.uncheckedSeats ?? []).includes(role) ? []
      : mods.filter((x) => x.m.check && (!x.m.checkRoles
        || x.m.checkRoles.includes(agent))).map((x) => x.m.check) };
}


/** A clean website step (LEDGER 5cn): the clean pool's pages and the
 * signed brief, and nothing from the old pool: no rule or ban page, no
 * pack, guide or passage, no pool map. The output gates stay. */
function cleanCall({ reg, role, agent, services, set, family, opts, root }) {
  let pages;
  try { pages = cleanPrefix(family, undefined, root); } catch (e) {
    if (e instanceof CleanRefusal) throw new DoorRefusal(e.message);
    throw e;
  }
  const brief = opts.order ? briefFor(opts, root) : null;
  const order = brief?.text ?? "";
  const version = sha(pages.text).slice(0, 12);
  const prefix = `${pages.text}\n`;
  return { agent, packs: [], clean: family,
    rules: { version, services, modules: [] },
    pool: { services, segments: [{ id: POOL, sha: version }],
      guides: { clean: true, family, opened: pages.files.map((file) =>
        ({ file })) },
      carried: { whole: pages.files, part: {} } },
    prefix, tail: "", order, passages: [], passageBlock: "", guides: "",
    gaps: [], gate: opts.gate, cut: (t) => cutOld(t, root).text,
    text: `${prefix}${order ? `\n${order}` : ""}`,
    ...(brief ? { brief: brief.pending ? { pending: true }
      : { sha256: brief.sha256, version: brief.version,
        amendments: brief.amendments } } : {}),
    checks: (reg.uncheckedSeats ?? []).includes(role) ? []
      : set.filter((m) => m.check && (!m.checkRoles
        || m.checkRoles.includes(agent))).map((m) => m.check) };
}

/** The step whose row bounds a call: the flow's, else the call's own. */
const ruleStepOf = (opts) => actionContext().ruleStep
  ?? baseOf(opts.step ?? "");

function actionsOf(opts, root) {
  // a planted test repository with no action list declares nothing
  if (opts.filling || (!opts.actions?.length
    && !fs.existsSync(path.join(root, "org", "actions.json")))) {
    return { ids: [], block: "", gaps: [], record: {} };
  }
  const s = opts.byStep;
  const got = forCall({ declared: opts.actions, kind: opts.kind,
    text: opts.actionText ?? opts.query ?? "", model: opts.renderModel,
    review: opts.stepKind === "review", root,
    keep: stepKeeps(ruleStepOf(opts), root),
    // a step row has already said whether it judges
    ...(s ? { only: ["arabic-wording"] } : { step: opts.step }) });
  return s?.gap ? { ...got, gaps: [s.gap, ...got.gaps] } : got;
}

/** What the usage line records of a call's knowledge. */
export const recordOf = (k) => ({ agent: k.agent, packs: k.packs,
  rules: k.rules, rulesVersion: k.rules.version, pool: k.pool,
  briefHash: k.brief?.sha256 ?? null,
  ...(k.brief ? { brief: k.brief } : {}) });

/** The message with this call's passages in front. The guides are in
 * the cached system text (`withKnowledge`), not here. */
export const withPassages = (text, k) => messageOf(text, k);

/** The system prompt with the door's text appended; `own` is the
 * caller's guides that are the same on every call of its step. */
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
  const rest = [...words, { type: "text", text: k.tail },
    ...(k.order ? [{ type: "text", text: k.order }] : [])];
  if (guides || k.order) rest.push(mark(rest.pop()));
  return [mark({ type: "text", text: k.prefix }),
    ...(guides ? [mark({ type: "text", text: guides })] : []), ...rest];
}

/** Guides picked from the task's words, once, in the first user
 * message: a later turn of a tool loop opens with its tool results. */
function beforeTask(messages, key, block, k) {
  const last = messages?.find?.((x) => (x.role ?? "user") === "user");
  if (!k.guides || k.stepGuides || !last) return;
  const own = typeof last[key] === "string" ? [block(last[key])]
    : last[key] ?? [];
  last[key] = [block(k.guides), ...own];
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
    why: "the body is not text, so it cannot carry the pool" };
  let j;
  try { j = JSON.parse(body); } catch {
    return { body, delivered: false,
      why: "the body is not JSON, so it cannot carry the pool" };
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
          + "the pool" };
      for (const x of j.requests) x.params.system = anthropicSystem(
        x.params, k);
    } else j.system = anthropicSystem(j, k);
    for (const x of j.requests?.map((r) => r.params) ?? [j]) {
      beforeTask(x.messages, "content", (t) => ({ type: "text", text: t }),
        k);
    }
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
      ...(guides ? [{ text: guides }] : []), ...own, { text: k.tail },
      ...(k.order ? [{ text: k.order }] : [])] };
    beforeTask(j.contents, "parts", (t) => ({ text: t }), k);
  } else return { body, delivered: false,
    why: `no way to carry the pool in a ${provider} request` };
  return { body: JSON.stringify(j), delivered: true };
}

/** What a call of these services must carry whole that its system
 * text does not: rule files and modules. [] when it has them all. */
export function missingRules(services, text, root = REPO) {
  const svc = servicesOf(services, root);
  const miss = ruleFiles(svc, root).filter((f) => !text.includes(
    `### ${f.path}`) || !text.includes(f.text)).map((f) => f.path);
  const mods = serviceModules(wholeSet(registry(root)), svc, root);
  for (const m of mods) {
    const t = moduleText(root, m, "").text;
    const have = m.files.every((f) => ruleFiles(svc, root)
      .some((x) => x.path === f));
    if (!have && t && !text.includes(t)) miss.push(m.id);
  }
  return miss;
}
