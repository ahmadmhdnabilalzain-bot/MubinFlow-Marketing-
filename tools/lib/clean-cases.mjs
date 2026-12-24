// The cases of a clean step (LEDGER 5cn): the seat picks three to five
// from the finder, reads them whole with their sheets as pictures, and
// says in a block what it took from each. A step without that block, a
// case named but not opened, or a line that names no part is refused.
import fs from "node:fs";
import path from "node:path";
import { CleanRefusal, POOL, caseSites, caseText, cleanSeams, isChoice,
  rootOfPool } from "./clean-door.mjs";
import { loadSheets } from "./clean-pool-sheets.mjs";

export const COUNT = [3, 5];
const PARTS = 9;
const PHONE = /\b(phone|mobile|390)\b/i;

const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const parsed = (text) => {
  const m = /\{[\s\S]*\}/.exec(String(text));
  try { return JSON.parse(m ? m[0] : text); } catch {
    throw new CleanRefusal("the case choice is not one JSON object");
  }
};

/** Why a choice of cases does not stand; [] when it does. */
export function choiceFaults(said, sites) {
  const list = Array.isArray(said?.cases) ? said.cases : [];
  const names = list.map((x) => x?.site);
  const out = list.flatMap((x) => [
    ...(sites.includes(x?.site) ? [] : [`"${x?.site}" has no case`]),
    ...(String(x?.why ?? "").trim().length >= 8 ? []
      : [`${x?.site}: say why`])]);
  if (new Set(names).size !== names.length) out.push("a case named twice");
  if (names.length < COUNT[0] || names.length > COUNT[1]) {
    out.push(`choose ${COUNT[0]} to ${COUNT[1]} cases, not ${names.length}`);
  }
  if (!names.includes(said?.otherTrade)) {
    out.push("otherTrade must name a chosen case of another trade");
  }
  return out;
}

export const choiceTask = (task, sites) => [
  "Choose the cases to open before this work is done. Read the finder in",
  `your knowledge and pick ${COUNT[0]} to ${COUNT[1]} cases, each with why;`,
  "at least one from another trade than the client's.",
  `Cases that exist: ${sites.join(", ")}.`,
  'Answer JSON only: {"cases":[{"site":"<name>","why":"<reason>"}],',
  '"otherTrade":"<one of those names>"}',
  "", "## The work", task,
].join("\n");

/** The choice kept for the family on this job, else asked once. */
async function choose({ dir, family, task, ask, sites }) {
  const file = path.join(dir, "clean-cases", `${family}.json`);
  if (fs.existsSync(file)) {
    const had = readJson(file);
    if (choiceFaults(had, sites).length === 0) return had;
  }
  const said = parsed(await ask(choiceTask(task, sites)));
  const bad = choiceFaults(said, sites);
  if (bad.length) throw new CleanRefusal(bad.join("; "));
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(said, null, 1)}\n`);
  return said;
}

/** A case's sheets as files of the job, from the private store: the
 * visit and motion ones, the phone's when the phone is worked on. */
export async function sheetsOf(site, phone, { root = rootOfPool(), dir,
  load = cleanSeams().load ?? loadSheets }) {
  let all;
  try {
    all = await load(site, { root });
  } catch (e) {
    throw new CleanRefusal(e.message);
  }
  const wanted = all.filter((s) => /-(visit|motion)\.webp$/.test(s.file)
    || (phone && /-phone\.webp$/.test(s.file)));
  if (!wanted.some((s) => /-visit/.test(s.file))
    || !wanted.some((s) => /-motion/.test(s.file))) {
    throw new CleanRefusal(`${site} has no visit and motion sheet listed`);
  }
  const out = path.join(dir, "clean-cases", "sheets");
  fs.mkdirSync(out, { recursive: true });
  return wanted.map((s) => {
    const file = path.join(out, s.file);
    fs.writeFileSync(file, s.bytes);
    return { name: s.file, path: file, type: "image/webp",
      mediaType: "image/webp", bytes: s.bytes };
  });
}

const casesBlock = (opened, root) => [
  "## The cases opened for this work, whole (their sheets are attached)",
  "", ...opened.flatMap((x) => [`### ${x.site}: ${x.why}`,
    caseText(x.site, root), ""]),
  "After your answer, whatever its form, add this block (it is taken off",
  "before the answer is read), one line for each thing you took:",
  "<taken>", "<site> | part <1-9> | <what it is used for>", "</taken>",
].join("\n");

const JUDGE = [
  "", "You judge. Hold the work against the blacklist by number and",
  "against these cases by picture: it must beat them. Add a second block:",
  "<blacklist>", "beats the cases: <yes or no> - <what you saw>",
  "then one line for each broken blacklist or cheap-look line, as",
  "<B or C number>: broken - <what you saw>, or the word none",
  "</blacklist>",
].join("\n");

const TAKEN = /\n?\s*<taken>([\s\S]*?)<\/taken>\s*/g;
const BANNED = /\n?\s*<blacklist>([\s\S]*?)<\/blacklist>\s*/g;

/** Takes a block off a text: [the text, what the block said]. */
export function takeBlock(text, re) {
  const said = [...String(text).matchAll(re)].map((m) => m[1]).join("\n");
  return [String(text).replace(re, "\n").trim(), said.trim()];
}

/** The taken lines read, and what is wrong with them. */
export function takenFaults(said, opened) {
  const sites = new Set(opened.map((x) => x.site));
  const rows = said.split("\n").map((l) => l.trim()).filter(Boolean);
  if (!rows.length) return { rows: [], bad: ["no <taken> block"] };
  const got = [];
  const bad = [];
  for (const l of rows) {
    const [site, part, what] = l.split("|").map((x) => x?.trim() ?? "");
    const n = /^part (\d+)$/.exec(part ?? "")?.[1];
    if (!sites.has(site)) bad.push(`"${site}" was not opened`);
    else if (!n || n < 1 || n > PARTS) bad.push(`${site}: names no part`);
    else if (what.length < 8) bad.push(`${site}: says no use`);
    else got.push({ site, part: Number(n), what });
  }
  return { rows: got, bad };
}

const BEATS = /^beats the cases:\s*(yes|no)\s*-\s*(.{8,})$/i;

/** What the judge found: the lines broken and a lost comparison, as the
 * bar's answers are shaped, so an approval with one is turned back. */
export function brokenOf(said) {
  const lines = said.split("\n").map((l) => l.trim()).filter(Boolean);
  const beats = lines.map((l) => BEATS.exec(l)).find(Boolean);
  if (!beats) throw new CleanRefusal("the judge does not say whether the "
    + "work beats the cases");
  const out = {};
  if (beats[1].toLowerCase() === "no") {
    out["beats-cases"] = { yes: false, aspect: "concept", saw: beats[2] };
  }
  for (const l of lines.filter((x) => !BEATS.test(x))) {
    if (/^none\.?$/i.test(l)) continue;
    const m = /^([BC]\d+)\s*:\s*broken\s*-\s*(.{8,})$/i.exec(l);
    if (!m) throw new CleanRefusal(`the judge's line "${l}" names no `
      + "blacklist number");
    out[m[1].toUpperCase()] = { yes: false, aspect: "concept", saw: m[2] };
  }
  return out;
}

function record(dir, step, opened, rows, broken) {
  fs.mkdirSync(dir, { recursive: true });
  fs.appendFileSync(path.join(dir, "clean-record.jsonl"), `${JSON.stringify({
    at: new Date().toISOString(), step, opened, taken: rows, broken })}\n`);
}

const textHolder = (a) => (typeof a?.text === "string" ? a
  : typeof a?.answer?.text === "string" ? a.answer : null);

/** Takes both blocks off an answer, checks them and files the record.
 * Returns the answer. Throws CleanRefusal. */
function takeAnswer({ a, dir, step, opened, judging }) {
  const holder = textHolder(a);
  const agent = a.takenSaid !== undefined;
  let text = agent ? `<taken>\n${a.takenSaid}\n</taken>\n<blacklist>\n${
    a.blacklistSaid ?? ""}\n</blacklist>` : holder?.text ?? "";
  const [t1, taken] = takeBlock(text, TAKEN);
  const [t2, banned] = takeBlock(t1, BANNED);
  const { rows, bad } = takenFaults(taken, opened);
  if (bad.length) throw new CleanRefusal(`the step is not made: ${bad
    .join("; ")}`);
  if (judging && !banned) throw new CleanRefusal("the judge gave no "
    + "<blacklist> block");
  const broken = judging ? brokenOf(banned) : {};
  record(dir, step, opened, rows, Object.keys(broken));
  a.opened = opened.map((x) => x.site);
  if (!agent && holder) holder.text = t2;
  if (judging && Object.keys(broken).length) {
    a.barAnswers = { ...a.barAnswers, ...broken };
  }
  return a;
}

/** What a clean call adds beyond the door's text, held high for an
 * estimate made before the choice: the longest cases and two sheets of
 * each. */
export function caseAllowance(root = rootOfPool()) {
  const texts = caseSites(root).map((s) => caseText(s, root))
    .sort((a, b) => b.length - a.length).slice(0, COUNT[1]);
  return { text: texts.join("\n"), pictures: texts.length * 2 };
}

/** Opens the cases of a clean call: { into(k), take(a) }, or null for
 * the choice call itself. `ask(task)` makes the choice call. */
export async function casesFor({ family, step, dir, task, judging, ask,
  root = rootOfPool(), load }) {
  if (!family || isChoice(step)) return null;
  const sites = caseSites(root);
  if (sites.length < COUNT[0]) {
    throw new CleanRefusal(`only ${sites.length} cases in ${POOL}/cases`);
  }
  const said = await choose({ dir, family, task, ask, sites });
  const phone = PHONE.test(task);
  const opened = [];
  const images = [];
  for (const x of said.cases) {
    const got = await sheetsOf(x.site, phone, { root, dir, load });
    images.push(...got);
    opened.push({ site: x.site, why: x.why, sheets: got.map((s) => s.name) });
  }
  const block = casesBlock(opened, root) + (judging ? JUDGE : "");
  return {
    into: (k) => ({ ...k, guides: block, stepGuides: true, images }),
    take: (a) => takeAnswer({ a, dir, step, opened, judging }),
  };
}

/** A model session's request for a clean call: what was pasted from old
 * pages cut, and the sheets riding with the first message. */
export const cleanRequest = (r, k, system, first) => ({ ...r,
  system: k.cut(system), first: k.cut(first),
  ...(k.images ? { firstImages: [...(r.firstImages ?? []), ...k.images] }
    : {}) });

/** An agent's session with the two blocks taken off its messages and
 * kept in `said`: its run returns no text of its own. */
export function takenless(session) {
  const said = { taken: [], blacklist: [] };
  const run = (r) => session.run({ ...r, emit: (e) => {
    if (e.kind !== "message") return r.emit(e);
    const [t1, taken] = takeBlock(e.text, TAKEN);
    const [t2, banned] = takeBlock(t1, BANNED);
    said.taken.push(taken);
    said.blacklist.push(banned);
    return t2 === "" ? undefined : r.emit({ ...e, text: t2 });
  } });
  /** What the answer of the call carries of the two blocks. */
  const marks = () => ({ takenSaid: said.taken.join("\n"),
    blacklistSaid: said.blacklist.join("\n") });
  return { run, marks };
}
