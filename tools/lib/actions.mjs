// Actions and the guides each opens (LEDGER 4zl, 4zn): one vocabulary in
// org/actions.json. A call declares its actions in code; the call's own
// words add the ones they ask for. The guides are put, whole sections
// and best first, into the text the seat receives. A missing or empty
// guide never stops a running order (4zo): it is reported as a gap for
// action-gaps.mjs to fill. The seat names the
// guides it followed (or, a judge, broke) in one last tagged line.
import { AsyncLocalStorage } from "node:async_hooks";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { craftFor, markOf, craftMap, sectionOf } from "./craft-handover.mjs";
import { ASK_WORKED } from "./worked-from.mjs";

export const ROOT = path.resolve(path.dirname(fileURLToPath(
  import.meta.url)), "..", "..");

export class ActionRefusal extends Error {
  constructor(m) { super(`guide gap: ${m}`); }
}

const joined = (v) => Array.isArray(v) ? v.map(joined)
  : v?.join ? v.join.join("")
    : v && typeof v === "object" ? Object.fromEntries(Object.entries(v)
      .map(([k, x]) => [k, joined(x)])) : v;

/** org/actions.json with long strings joined and "@x/" folders spelt. */
export function actionMap(root = ROOT) {
  const raw = joined(JSON.parse(fs.readFileSync(
    path.join(root, "org", "actions.json"), "utf8")));
  const full = (rows) => rows?.map(([f, ...h]) => [f.replace(/^@(\w+)/,
    (_, k) => raw.dirs[k]), ...h]);
  const more = path.join(root, "org", "learned-guides.json");
  const learned = fs.existsSync(more)
    ? JSON.parse(fs.readFileSync(more, "utf8")).actions : {};
  for (const [id, a] of Object.entries(raw.actions)) {
    a.guides = [...(full(a.guides) ?? []),
      ...(learned[id] ?? []).map((f) => [f])];
    a.judgeGuides = full(a.judgeGuides);
  }
  const steps = documentRows(root);
  for (const [id, r] of Object.entries(steps?.artifacts ?? {})) {
    raw.actions[`doc-${id}`] = { is: `the ${id} document`, makes: ["text"],
      guides: joined(r.guides).map((x) => [x]) };
  }
  return raw;
}

/** org/artifact-actions.json: what each document step opens. */
function documentRows(root) {
  const p = path.join(root, "org", "artifact-actions.json");
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null;
}

/** A step that judges: it is never a maker, whatever it declares. */
export const judging = ({ stepKind, step } = {}) => stepKind === "review"
  || stepKind === "sign-off"
  || /(^|[-_ :])(judge|review|reviewer|sign-off)([-_ :]|$)/i.test(step ?? "");

/** The actions of a document step (an artifact, or a named step). */
export function documentActions(name, { judge, root = ROOT } = {}) {
  const map = documentRows(root);
  const id = map?.steps?.[name] ?? name;
  const row = map?.artifacts?.[id];
  if (!row) return [];
  const ids = [`doc-${id}`, ...row.actions];
  return judge || judging({ step: name })
    ? ids.map((x) => `judge:${x}`) : ids;
}

const store = new AsyncLocalStorage();
/** Runs `fn` with a caller's actions: { actions, kind, model }. */
export const withActions = (ctx, fn) => store.run({ ...store.getStore(),
  ...ctx }, fn);
export const actionContext = () => store.getStore() ?? {};

const bare = (id) => id.replace(/^judge:/, "");

/** The actions a call's own words ask for. */
export function detect(text, map = actionMap()) {
  return Object.entries(map.actions).filter(([, a]) => (a.signals ?? [])
    .some((s) => new RegExp(s, "i").test(text))).map(([id]) => id);
}

/** Whether a declaration can make what the call makes (`kind`: the loop
 * job's): the declared action must be what the call makes. */
export function unfit(declared, kind, map) {
  // only a loop kind says what is made; a runner step ("sign-off") does not
  if (!["picture", "film", "website", "social", "logo"].includes(kind)) {
    return false;
  }
  return !declared.some((id) => map.actions[bare(id)]?.makes
    .includes(kind));
}

/** The actions of one call: declared, then detected; a review judges. */
export function resolve({ declared = [], text = "", kind, review,
  only, map = actionMap() }) {
  const known = declared.filter((id) => map.actions[bare(id)]);
  // `follows`: a page of a work (a named style) is opened by the call's
  // words whenever that work is among its actions, step row or not
  const asked = detect(text, map).filter((id) => !only
    || only.includes(id) || map.actions[id].follows?.some((p) =>
    known.map(bare).includes(p)));
  const all = [...new Set([...known, ...asked])];
  // a judge asked for by name is not also handed the making guides
  const judged = new Set(all.filter((x) => x.startsWith("judge:"))
    .map(bare));
  const ids = all.filter((x) => x.startsWith("judge:")
    || !judged.has(x));
  return [...new Set(review ? ids.map((x) => `judge:${bare(x)}`) : ids)];
}

/** The craft work and the guide rows of one id. */
function partsOf(id, map) {
  const a = map.actions[bare(id)];
  if (!id.startsWith("judge:")) {
    // what it will be judged by is told to the maker too (4zn)
    return { craft: a.craft,
      rows: [...(a.guides ?? []), ...(a.judge ? [] : a.judgeGuides ?? [])] };
  }
  if (a.judge) return { craft: a.judge.craft, rows: a.judgeGuides ?? [] };
  return { craft: undefined, rows: a.judgeGuides ?? a.guides };
}

function read(root, [file, ...heads]) {
  const p = path.join(root, file);
  if (!fs.existsSync(p)) throw new ActionRefusal(`${file} is missing`);
  const text = fs.readFileSync(p, "utf8");
  let body;
  try {
    body = heads.length ? heads.map((h) => sectionOf(text, h, file))
      .join("\n\n") : text.trim();
  } catch (e) { throw new ActionRefusal(e.message); }
  if (body.length < 80) throw new ActionRefusal(`${file} is empty`);
  return body;
}

function craftParts(craft, model, text, root, lost) {
  if (!craft) return [];
  const made = model ?? craftMap(root).defaultModel[craft.work
    .split("-")[0]];
  let got;
  try {
    got = craftFor({ work: craft.work, model: made, people: !!craft.people,
      root });
  } catch (e) {
    lost(e.message);
    return [];
  }
  for (const why of got.missing ?? []) lost(why);
  // a call that already carries these pages is not sent them twice
  if (text.includes(markOf(craft.work, made))) return [];
  return [{ file: "org/craft-handover.json", sections: [craft.work,
    ...got.files], body: got.text }];
}

/** Every guide of the ids, each once, in the order declared, and the
 * gaps: { action, is, why } for each guide that is not there. */
export function guidesOfSafe(ids, { model, text = "", root = ROOT } = {}) {
  const map = actionMap(root);
  const out = [], gaps = [], seen = new Set();
  for (const id of ids) {
    const { craft, rows } = partsOf(id, map);
    const lost = (why) => gaps.push({ action: id, why,
      is: map.actions[bare(id)].is });
    const parts = craftParts(craft, model, text, root, lost);
    for (const r of rows ?? []) {
      try {
        parts.push({ file: r[0], sections: r.slice(1), body: read(root, r) });
      } catch (e) { lost(e.message); }
    }
    if (!craft && !rows?.length) lost(`action ${id} has no guides`);
    for (const p of parts) {
      const key = `${p.file}|${p.sections.join("|")}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ g: `G${out.length + 1}`, action: id, ...p });
    }
  }
  return { guides: out, gaps };
}

const ASK = "After your answer, add one last line, taken off before the "
  + "answer is read: <guides>G1: what it decided for you; G3: ..."
  + "</guides>." + ASK_WORKED;
const ASK_JUDGE = "Judge the work against these same guides. After your "
  + "answer, add one last line, taken off before it is read: <guides>"
  + "broke G2: what, where; ...</guides> or <guides>none broken</guides>."
  + " Name the guide's number in each adjustment too." + ASK_WORKED;

/** The block the seat receives, or "" when no action applies. */
export function guideBlock(ids, guides) {
  if (!guides.length) return "";
  const judging = ids.every((x) => x.startsWith("judge:"));
  return [`## The guides for this action: ${ids.join(", ")}`, "",
    "How this work is done here, best first. Work from these, never on",
    "a guess. " + (judging ? ASK_JUDGE : ASK), "",
    ...guides.flatMap((x) => [`### ${x.g} from ${x.file}`, x.body, ""]),
  ].join("\n");
}

const TAG = /\n?\s*<guides>([\s\S]*?)<\/guides>\s*/g;
/** The answer without its guides line, and what the line said. */
export function takeFollowed(text) {
  const said = [...String(text).matchAll(TAG)].map((m) => m[1].trim());
  return { text: said.length ? String(text).replace(TAG, "\n").trim()
    : text, followed: said.join("; ") || null };
}

/** What the record keeps of the line: guide numbers, followed or broke.
 * Its words are dropped, so no client's words land in a log. */
export function shaped(line) {
  if (!line) return null;
  const out = new Set();
  for (const part of String(line).split(/[;\n]/)) {
    if (/\bnone broken\b/i.test(part)) out.add("none broken");
    const head = /^\W*(broke\s+)?G\d{1,2}\b/i.exec(part)
      ?? /\bbroke\s+G\d{1,2}\b/i.exec(part);
    if (head) {
      out.add(`${/broke/i.test(head[0]) ? "broke" : "followed"} `
        + head[0].match(/G\d{1,2}/i)[0].toUpperCase());
    }
  }
  return [...out].join("; ") || null;
}

/** Takes the line off `a.text` or `a.answer.text`, in place. */
export function stripAnswer(a) {
  const at = typeof a?.text === "string" ? a
    : typeof a?.answer?.text === "string" ? a.answer : null;
  if (!at) return null;
  const got = takeFollowed(at.text);
  at.text = got.text;
  return got.followed;
}

/** A declaration that names no action, or one that cannot make what the
 * call makes, is a gap too: the work goes on, the site is put right. */
function declarationGaps(declared, kind, map) {
  const gaps = declared.filter((id) => !map.actions[bare(id)]).map((id) =>
    ({ action: "headline-hook", is: `a ${kind ?? "piece of"} work`,
      why: `"${id}" is not an action` }));
  if (declared.length && unfit(declared, kind, map)) {
    const fit = Object.entries(map.actions).find(([, a]) =>
      a.makes.includes(kind))[0];
    gaps.push({ action: fit, is: `making a ${kind}`,
      why: `${declared.join(", ")} cannot make a ${kind}` });
  }
  return gaps;
}

/** Everything one call carries for its actions. `only` limits what the
 * call's words may add (a call given its actions by its step). */
export function forCall({ declared = [], text = "", kind, model, review,
  step, only, keep = () => true, root = ROOT }) {
  const map = actionMap(root);
  const ids = resolve({ declared, text, kind, only,
    review: review || judging({ step }), map }).filter(keep);
  const got = guidesOfSafe(ids, { model, text, root });
  // the step table's rows are ours: they are no declaration to doubt
  const gaps = [...only ? [] : declarationGaps(declared, kind, map),
    ...got.gaps];
  const block = guideBlock(ids, got.guides);
  return { ids, block, gaps, record: { actions: ids, chars: block.length,
    opened: got.guides.map((x) => ({ g: x.g, action: x.action,
      file: x.file, ...(x.sections.length ? { sections: x.sections }
        : {}) })) } };
}
