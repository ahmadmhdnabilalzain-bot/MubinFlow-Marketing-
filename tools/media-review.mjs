process.env.MF_USAGE_SERVICE ??= 'website';
// A judgement from the creative director's Claude (Opus, the model of
// org/runtime.json; LEDGER 4na, 4nb), for a role. Pictures go as
// images, a film as a few stills; sound cannot be heard by Claude.
//   node --import tsx tools/media-review.mjs --role creative-director
//     --job C-0001-J001 --step <artifact> --task task.md
//     --maker <agent whose work this is> --piece <name of the piece>
//     --order <the job's order file>
//     [--kit route|picture|render|film|sound|web]
//     [--business read.md] [--frameworks a.md,b.md] [--media f1 f2 ...]
//     [--refs r1 r2 r3 ...] --out review.md
// Kit picture also needs --refs: at least 3 reference hero shots of
// high-end software products. Each picture in --media is judged side
// by side with them and gets "premium" or "not premium"; "not
// premium", or no verdict, returns the work (exit code 3).
// The system text is the role's SKILL.md plus, in this order: the
// business read (--business), the files of a kit (--kit; the lists
// are in skills/<role>/review-kits.md, paths relative to skills/)
// and the named framework files (a bare name is looked up in
// skills/<role>/frameworks/). A kit or file that is missing refuses
// the call. The output file holds the answer verbatim, then the
// files sent, the model, the token counts and the cost (a line over
// 80 characters is broken at a space; no word changes). No key is
// read. The call is paid, so it goes through the usage gateway
// (tools/lib/usage.mjs): --job and --step are required, MF_JOBS_ROOT
// names the jobs folder, the job's order file holds the cap, and the
// call (failed or not) is added to the job's usage.jsonl.
// The judgement is a talk with the maker (lib/media-talk.mjs): a
// returned work holds its step until a new version is passed.
import { isSilence } from './lib/seat-silence.mjs';
import { GENERATED_QUESTION } from './lib/ui-bans.mjs';
import { findingsOf } from './lib/may-lift.mjs';
import { ASK_AGAIN, holdUnsaid, saysNothing, unsaidGone }
  from './lib/media-unsaid.mjs';
import { worded } from './lib/talks.mjs';
import { writeAtomic } from './lib/atomic-write.mjs';
import fs from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { claudeAsk } from "./lib/claude-ask.mjs";
import { meteredSay } from "./lib/judge-talk.mjs";
import { talkRules } from "./lib/talks.mjs";
import { alreadyConfirmed, keepJudgement, keptJudgement, mediaTalk,
  noNewTake, returnedBy, reviewTalkFault, VERDICT_NOTE, sameAsLast,
  SAME_WORK }
  from "./lib/media-talk.mjs";
import { takeOf } from "./lib/media-piece.mjs";
import { orderAsk } from "./lib/order-context.mjs";
import { ensureReferences } from "./lib/ensure-references.mjs";
import { readHeld } from "./lib/references.mjs";
import { lastRefusal, withUsage } from "./lib/usage.mjs";
import { MODEL as REVIEW_MODEL } from "./lib/concept-bench.mjs";
import { seatRecordHolds } from "./lib/past-seats.mjs";

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ["judge:picture-person", "judge:film-shot"];

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

export function parseArgs(argv) {
  const a = { media: [], refs: [], frameworks: [] };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === "--media" || k === "--refs") {
      const to = k === "--media" ? a.media : a.refs;
      while (i + 1 < argv.length && !argv[i + 1].startsWith("--")) {
        to.push(argv[++i]);
      }
    } else if (k === "--frameworks") {
      a.frameworks = (argv[++i] ?? "").split(",").filter(Boolean);
    } else if (["--role", "--task", "--out", "--kit", "--business",
      "--job", "--step", "--order", "--maker", "--piece"]
      .includes(k)) {
      a[k.slice(2)] = argv[++i];
    } else throw new Error(`unknown argument ${k}`);
  }
  for (const k of ["role", "task", "out", "maker", "piece"]) {
    if (!a[k]) throw new Error(`--${k} is required`);
  }
  return a;
}

function frameworkPath(role, name) {
  if (fs.existsSync(name)) return name;
  const p = path.join(ROOT, "skills", role, "frameworks", name);
  if (fs.existsSync(p)) return p;
  throw new Error(`framework not found: ${name}`);
}

/** The files of a kit, from skills/<role>/review-kits.md: the `- path`
 * lines under the `## <name>` heading. Paths are relative to skills/. */
export function kitFiles(role, name, root = ROOT) {
  const list = path.join(root, "skills", role, "review-kits.md");
  if (!fs.existsSync(list)) throw new Error(`no review kits for ${role}`);
  const kits = {};
  let cur = null;
  for (const line of fs.readFileSync(list, "utf8").split("\n")) {
    const h = /^## (\S+)\s*$/.exec(line);
    if (h) { cur = kits[h[1]] = []; continue; }
    const f = /^- (\S+\.md)\s*$/.exec(line);
    if (f && cur) cur.push(f[1]);
  }
  if (!kits[name]?.length) {
    const known = Object.keys(kits).filter((k) => kits[k].length);
    throw new Error(`unknown kit ${name} (known: ${known.join(", ")})`);
  }
  return kits[name];
}

export const MADE_LOOK = "\n\n---\nWhen you judge a picture or a page, "
  + `ask: ${GENERATED_QUESTION}`;

/** The system text and the list of files in it. The role's SKILL.md
 * comes first, then the business read, the kit and the frameworks;
 * a file named twice is sent once. */
export function buildSystem(role,
  { frameworks = [], kit, business, root = ROOT } = {}) {
  const skill = path.join(root, "skills", role, "SKILL.md");
  if (!fs.existsSync(skill)) throw new Error(`no pack for role ${role}`);
  const items = [{ head: "", file: skill }];
  if (business) {
    if (!fs.existsSync(business)) {
      throw new Error(`business read not found: ${business}`);
    }
    items.push({ head: "Business read", file: business });
  }
  for (const rel of kit ? kitFiles(role, kit, root) : []) {
    const p = path.join(root, "skills", rel);
    if (!fs.existsSync(p)) throw new Error(`kit file missing: ${rel}`);
    items.push({ head: "File", file: p });
  }
  for (const f of frameworks) {
    const file = frameworkPath(role, f);
    items.push({ head: `Framework: ${path.basename(file)}`, file });
  }
  const seen = new Set();
  const parts = [];
  const sent = [];
  for (const { head, file } of items) {
    const abs = path.resolve(file);
    if (seen.has(abs)) continue;
    seen.add(abs);
    const shown = path.relative(root, abs);
    sent.push(shown);
    const text = fs.readFileSync(abs, "utf8");
    const title = head.startsWith("Framework") ? head
      : `${head}: ${shown}`;
    parts.push(head ? `\n\n# ${title}\n\n${text}` : text);
  }
  // the creative director judges pictures and pages: each one faces the
  // owner's question, whatever the task asks besides (LEDGER 4se D)
  if (role === "creative-director") parts.push(MADE_LOOK);
  return { text: parts.join(""), sent };
}

/** The role's SKILL.md and the frameworks, as one system text. */
export function systemText(role, frameworks, extra = {}) {
  return buildSystem(role, { frameworks, ...extra }).text;
}

export const PREMIUM_MIN = 3;

/** Kit picture needs reference hero shots, three at least to compare
 * with; no number above breaks anything (4za). Others need none. */
export function checkPremium(kit, refs = []) {
  if (kit !== "picture") {
    if (refs.length) throw new Error("--refs belongs to kit picture");
    return false;
  }
  if (refs.length < PREMIUM_MIN) {
    throw new Error(`kit picture needs at least ${PREMIUM_MIN} reference `
      + `hero shots (--refs), got ${refs.length}`);
  }
  return true;
}

/** The premium-bar text added to the task: which files are the work,
 * which are the references, and the answer lines that are required. */
export function premiumNote(work, refs) {
  const list = (a) => a.map((f) => `- ${path.basename(f)}`).join("\n");
  return "\n\n---\nPremium bar (required, decides the verdict). The "
    + "first files are the work:\n" + list(work) + "\nThe last files "
    + "are reference hero shots of high-end software products:\n"
    + list(refs) + "\nFor each work picture, put it side by side with "
    + "every reference and judge, in this order: how the product "
    + "screens read (real interface, crisp, not blank blocks); finish "
    + "of frames and glass; light and reflections; depth and shadow; "
    + "colour restraint; whether it looks like a render of a toy or a "
    + "premium software product shot. Say plainly where it falls short "
    + "of the references. Then, as the last lines of the answer, one "
    + "line for each work picture, exactly: Premium verdict "
    + "<file name>: premium  or  Premium verdict <file name>: not "
    + "premium. A picture that is not premium is returned whatever else "
    + "passes.\n";
}

/** The verdict lines of an answer. `returned` is true when any is
 * "not premium", when a work picture has none, or when none is found. */
export function premiumVerdict(text, work) {
  const found = {};
  const re = new RegExp("^\\W*Premium verdict\\s+(.+?)\\s*:\\s*"
    + "(premium|not premium)\\W*$", "gim");
  for (const m of text.matchAll(re)) {
    found[path.basename(m[1].trim().replace(/[*`_]/g, ""))] = m[2]
      .toLowerCase();
  }
  const names = work.map((f) => path.basename(f));
  const verdicts = names.map((n) => [n, found[n] ?? "missing"]);
  const returned = verdicts.length === 0
    || verdicts.some(([, v]) => v !== "premium");
  return { verdicts, returned };
}

// Appended to every task: the repository keeps lines to 80 characters.
export const FORMAT_NOTE = "\n\n---\nFormat of your answer: plain "
  + "Markdown, no tables, every line at most 80 characters (break long "
  + "lines at a space; indent a list item's next line by two spaces).\n";

/** Breaks a line over 80 characters at spaces. The words, and their
 * order, are untouched; only a safety for a line the model ran long. */
export function wrapLong(text) {
  return text.split("\n").map((line) => {
    if (line.length <= 80) return line;
    const lead = /^(\s*(?:[-*]|\d+\.)?\s*)/.exec(line)[1];
    const pad = " ".repeat(lead.length);
    const out = [];
    let cur = "";
    for (const w of line.slice(lead.length).trim().split(/\s+/)) {
      const next = cur ? `${cur} ${w}` : w;
      const full = (out.length ? pad : lead) + next;
      if (cur && full.length > 80) { out.push(cur); cur = w; }
      else cur = next;
    }
    out.push(cur);
    return out.map((c, i) => (i ? pad : lead) + c).join("\n");
  }).join("\n");
}

/** Where the record of the review at `out` lies, beside it. */
export const recordPath = (out) => `${out.replace(/\.md$/, '')}.record.json`;

/** The record of the review at `out`, or undefined where there is none. */
export const readRecord = (out) => (fs.existsSync(recordPath(out))
  ? JSON.parse(fs.readFileSync(recordPath(out), 'utf8')) : undefined);

// what `findingsOf` gives where a review declares none
const UNDECLARED = findingsOf('')[0].finding;

/** The findings the reviewer itself declared, each with words. */
export const declared = (findings) => (findings ?? []).filter((f) =>
  worded(f?.finding) && f.finding !== UNDECLARED);

/** A filed review's text without the footer the code writes. */
export const bodyOf = (text) => String(text).split('\n\n---\n\n')[0];

/** Writes the record beside the review at `out`. */
export const writeRecord = (out, record) => writeAtomic(recordPath(out),
  `${JSON.stringify(record, null, 2)}\n`);

/** Writes the review at `out` and, beside it, its raw answer whole and
 * what it declares, as data: never read back out of the wrapped text.
 * `tail` follows the
 * review; gives back the review's text. */
export function writeReview(out, r, model, usd, sent = [], tail = '') {
  const record = { verdict: /^VERDICT:\s*([\w-]+)/im.exec(r.text)?.[1]
    ?.toLowerCase() ?? null, answer: r.text,
    findings: findingsOf(r.text) };
  writeRecord(out, record);
  const text = reviewFile(r, model, usd, sent) + tail;
  fs.writeFileSync(out, text);
  return text;
}

export function reviewFile(r, model, usd, sent = []) {
  const files = sent.length
    ? `Files sent (${sent.length}):\n${sent.map((f) => `- ${f}`)
      .join("\n")}\n` : "";
  return `${wrapLong(r.text.trimEnd())}\n\n---\n\n${files}`
    + `Model: ${model}\n`
    + `Tokens: ${r.inputTokens} in, ${r.outputTokens} out, `
    + `${r.thoughtTokens} thinking\nCost: USD ${usd}\n`;
}

/** The model of a review file: the footer's line is the last, the body
 * may say "Model:" itself. */
export const modelOf = (text) => [...String(text)
  .matchAll(/^Model: (\S+)\s*$/gm)].at(-1)?.[1];

const JUDGED = ["creative-director"];

/** 4kc: a creative judgement needs a media-review file in its step
 * record, made by the creative director's model, with its cost.
 * `read(path)` gives the file's text or null. [] when it holds. */
export function judgementProblems(rec, read) {
  const judged = rec?.judgement ||
    (JUDGED.includes(rec?.role) && rec?.kind !== "make");
  if (!judged) return [];
  const at = `${rec.artifact}: the judgement`;
  if (!rec.reviewFile) return [`${at} has no media-review file`];
  const text = read(rec.reviewFile);
  if (text === null) return [`${at}: ${rec.reviewFile} does not exist`];
  const by = modelOf(text) ?? '';
  const holds = by !== '' && seatRecordHolds(by, 'creative-director',
    REVIEW_MODEL);
  if (!holds || !/^Cost: USD /m.test(text)) {
    return [`${at}: ${rec.reviewFile} is not a ${REVIEW_MODEL} review `
      + 'with its cost'];
  }
  const open = reviewTalkFault(text);
  return open ? [`${at}: ${open}`] : [];
}

/** What the judge is sent, as repository pictures and outside files. */
export function sentNeeds(names, cwd = process.cwd()) {
  const inside = (f) => path.relative(ROOT, path.resolve(cwd, f));
  const rel = names.map((f) => [f, inside(f)]);
  return { pictures: rel.filter(([, r]) => !r.startsWith(".."))
    .map(([, r]) => r.split(path.sep).join("/")),
  files: rel.filter(([, r]) => r.startsWith("..")).map(([f]) =>
    path.resolve(cwd, f)) };
}

/** One paid judgement: its text, its verdict and its file's head. */
async function bought(a, bar, ask) {
  const { text: system, sent } = buildSystem(a.role, {
    frameworks: a.frameworks, kit: a.kit, business: a.business });
  console.log(`system text: ${sent.length} files, about `
    + `${Math.round(system.length / 4)} tokens (characters / 4)`);
  const task = fs.readFileSync(a.task, "utf8")
    + (bar ? premiumNote(a.media, a.refs) : "") + FORMAT_NOTE
    + (bar ? "" : VERDICT_NOTE);
  const sendNames = [...a.media, ...(bar ? a.refs : [])];
  const files = sendNames.map((f) => ({ name: path.basename(f),
    bytes: new Uint8Array(readHeld(ROOT,
      path.resolve(process.cwd(), f))) }));
  // the print of what the judge is shown: a later change is not it
  const shown = files.slice(0, a.media.length).reduce((h, f) => h
    .update(f.bytes), createHash('sha256')).digest('hex');
  const take = takeOf([a.task, ...a.media]);
  const judge = async (again) => {
    try {
      return await withUsage({ actions: ACTIONS,
        job: a.job, step: a.step, role: a.role },
        () => ask({ channel: 'media-review',
          model: REVIEW_MODEL, system,
          task: task + again, files }));
    } catch (e) {
      if (isSilence(e)) throw e;
      const why = lastRefusal();
      console.error(why ? `refused: usage refused: ${why} (not sent)`
        : `refused: ${e.message}`);
      process.exit(1);
    }
  };
  const unsaid = (got) => !bar && returnedBy(got.text)
    && saysNothing(got.text);
  let c = await judge('');
  if (unsaid(c)) c = await judge(ASK_AGAIN);
  if (unsaid(c)) return { unsaid: true };
  const r = { text: c.text, costUsd: c.costUsd, model: c.model,
    inputTokens: c.units.tokensIn, outputTokens: c.units.tokensOut,
    thoughtTokens: 0 };
  const usd = r.costUsd.toFixed(4);
  fs.mkdirSync(path.dirname(path.resolve(a.out)), { recursive: true });
  const pv = bar ? premiumVerdict(r.text, a.media) : null;
  const tail = pv ? `\nPremium bar: ${pv.returned ? "RETURNED" : "passed"} `
    + `(${pv.verdicts.map(([n, v]) => `${n} ${v}`).join("; ")})\n` : "";
  const returned = pv ? pv.returned : returnedBy(r.text);
  return { text: r.text, returned, premium: pv?.returned,
    review: r, sent, tail: wrapLong(tail), shown, take,
    paid: `cost USD ${usd} (${r.inputTokens} in, `
      + `${r.outputTokens + r.thoughtTokens} out)` };
}

export async function main(argv = process.argv.slice(2), d = {}) {
  // the talk's rules are TypeScript: without the loader, stop before the
  // judgement is paid for (this file is imported by the app, so no tsx here)
  await talkRules().catch((e) => {
    throw new Error(`run it with node --import tsx: ${e.message}`);
  });
  const a = parseArgs(argv);
  // no order, no home for a held row: refused before anything is bought
  if (!a.order) {
    console.error('media-review: name the order with --order <the job\'s '
      + 'order file>; a review with no order can hold nothing, so nothing '
      + 'was asked');
    process.exitCode = 1;
    return;
  }
  const met = alreadyConfirmed(a);
  if (met) {
    console.log(`already confirmed (${met}): nothing was asked`);
    return;
  }
  const waits = noNewTake(a);
  if (waits) {
    console.error(`RETURNED: ${waits}; nothing was asked`);
    process.exitCode = 3;
    return;
  }
  const bar = checkPremium(a.kit, a.refs);
  await ensureReferences({ pack: [a.role],
    ...sentNeeds([...a.media, ...(bar ? a.refs : [])]) });
  // the order context goes with every call; `d.ask` stands in for tests
  const ask = d.ask ? orderAsk(d.ask, a.order)
    : orderAsk(claudeAsk, a.order);
  const kept = keptJudgement(a);
  if (sameAsLast(a, kept)) {
    console.log(SAME_WORK);
    process.exitCode = 3;
    return;
  }
  const judged = kept ?? await bought(a, bar, ask);
  if (judged.unsaid) {
    holdUnsaid(a);
    console.error('the reviewer named nothing to change: asked again later');
    process.exitCode = 1;
    return;
  }
  unsaidGone(a);
  // filed before the talk: a death inside it buys no second judgement
  if (!kept) keepJudgement(a, { ...judged, talked: false });
  a.shown = judged.shown;
  const { talk, line, unlifted } = await mediaTalk({ a, text: judged.text,
    returned: judged.returned,
    say: meteredSay({ job: a.job, step: a.step,
      door: ask }) });
  keepJudgement(a, { ...judged, talked: true });
  const { review: r } = judged;
  writeAtomic(a.out, reviewFile(r, r.model, r.costUsd.toFixed(4),
    judged.sent) + judged.tail + line);
  console.log(`wrote ${a.out}; ${judged.paid}; ${line.trim()}`);
  if (unlifted) console.log(unlifted);
  if (talk.state !== "confirmed" || unlifted || line.includes(" stopped")) {
    console.error(judged.premium
      ? "premium bar: RETURNED (not premium or no verdict)"
      : "RETURNED: the talk with the maker is not closed");
    process.exitCode = 3;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error(e.message); process.exit(1); });
}
