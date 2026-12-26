#!/usr/bin/env node
// Runs the Arabic gate (LEDGER 4me) on one fixed text and files its
// record beside the text. The checkers run on this machine first
// (LanguageTool as a local server, CAMeL Tools through
// ARABIC_TOOLS_PYTHON); then the arabic-editor seat (Claude), then the
// second check (Claude Opus); every seat is metered by
// tools/claude-seat.mjs through tools/lib/usage.mjs.
//   node tools/arabic-gate.mjs list
//   node tools/arabic-gate.mjs lines <subject>
//   node tools/arabic-gate.mjs verify   (do the filed records pass?)
//   node tools/arabic-gate.mjs index    (write src/guide-records.ts)
//   node tools/arabic-gate.mjs run <subject> --job INT-w-arabic
//        --jobs-root <dir> [--out dir] [--log file] [--apply yes]
//        [--brand name]   (the brand kept in Latin letters, LEDGER 4pu)
//   node tools/arabic-gate.mjs run client:<group> --tier tools   (4vq:
//        the open-source checkers alone, no seat, no spend; files the
//        record and writes gated.json)
//   node tools/arabic-gate.mjs gated   (gated.json from passing records)
//   node tools/arabic-gate.mjs hold <group>   (lines not judged as they
//        read now go to held.json, English; records are not touched)
// Subjects: a guide id, `common`, `plain`, `messages:<file>:<prefix>`
// (the strings of an apps/web messages file under a key prefix), or
// `client:<group>` (a group of org/client-arabic/, the client-facing
// Arabic that code reads; its record is filed in org/client-arabic/
// records/ and the group is then added to org/client-arabic/gated.json).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { applyToFiles } from "./lib/arabic-apply.mjs";
import { holdUnjudged } from "./lib/arabic-hold.mjs";
import { runToolsTier, writeGated } from "./lib/arabic-tools-gate.mjs";
import { closeArabic, tellArabic } from "./lib/arabic-row.mjs";
import { withScope } from "./lib/judging-hold.mjs";
import { talkShelf } from "./lib/talk-shelf.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = (p) => pathToFileURL(path.join(ROOT, p)).href;

export function parse(argv) {
  const [cmd, subject, ...rest] = argv;
  const flags = {};
  for (let i = 0; i < rest.length; i += 2) {
    if (!rest[i]?.startsWith("--") || rest[i + 1] === undefined) {
      throw new Error(`bad argument ${rest[i]}`);
    }
    flags[rest[i].slice(2)] = rest[i + 1];
  }
  return { cmd, subject, flags };
}

/** Every string under a key prefix of a messages file, with the
 * English of the same key, as lines named by their key path. */
export function messageLines(arFile, enFile, prefix) {
  const at = (o, p) => p.split(".").filter(Boolean)
    .reduce((x, k) => x?.[k], o);
  const ar = at(JSON.parse(fs.readFileSync(arFile, "utf8")), prefix);
  const en = at(JSON.parse(fs.readFileSync(enFile, "utf8")), prefix);
  const out = [];
  const walk = (a, e, id) => {
    if (typeof a === "string") {
      out.push({ id, ar: a, ...(typeof e === "string" ? { en: e } : {}) });
    } else if (a && typeof a === "object") {
      for (const k of Object.keys(a)) walk(a[k], e?.[k], `${id}.${k}`);
    }
  };
  if (ar === undefined) throw new Error(`no key ${prefix} in ${arFile}`);
  walk(ar, en, prefix);
  return out;
}

export async function linesOf(subject) {
  const dc = await import(SRC("packages/domain-connect/src/index.ts"));
  if (subject === "common") return dc.marketingCommonArabicLines();
  if (subject === "plain") return dc.marketingPlainArabicLines();
  const g = dc.MARKETING_GUIDES.find((x) => x.id === subject);
  if (g) return dc.marketingGuideArabicLines(g);
  const cg = /^client:([a-z-]+)$/.exec(subject ?? "");
  if (cg) {
    const st = await import(SRC(
      "packages/contract/src/marketing-client-arabic.ts"));
    const l = st.marketingClientArabicLines(cg[1]);
    if (l.length === 0) throw new Error(`no group ${cg[1]}`);
    return l;
  }
  const m = /^messages:([^:]+):(.+)$/.exec(subject ?? "");
  if (m) {
    const dir = path.join(ROOT, "apps/web/src/messages");
    return messageLines(path.join(dir, "ar.json"),
      path.join(dir, "en.json"), m[2]);
  }
  throw new Error(`unknown subject ${subject}`);
}

/** The Arabic spelling of a provider's name, which the dictionaries do
 * not know: the words of the guide's provider name before its Latin. */
async function knownOf(subject) {
  const dc = await import(SRC("packages/domain-connect/src/index.ts"));
  const g = dc.MARKETING_GUIDES.find((x) => x.id === subject);
  return g ? g.provider.ar.replace(/\(.*$/u, "").trim().split(/\s+/)
    .filter(Boolean) : [];
}

/** Sets each corrected string in apps/web/src/messages/ar.json. */
function applyMessages(changed) {
  const f = path.join(ROOT, "apps/web/src/messages/ar.json");
  const d = JSON.parse(fs.readFileSync(f, "utf8"));
  for (const l of changed) {
    const keys = l.id.split(".");
    const last = keys.pop();
    const at = keys.reduce((o, k) => o[k], d);
    at[last] = l.ar;
    console.log(`  applied ${l.id} in ar.json`);
  }
  fs.writeFileSync(f, `${JSON.stringify(d, null, 2)}\n`);
}

/** Writes the corrected lines into the source files that hold them. */
function applyAll(lines, changed) {
  const dir = path.join(ROOT, "packages/domain-connect/src");
  const files = fs.readdirSync(dir).filter((n) => /^(guide-.*|plain)\.ts$/
    .test(n)).map((n) => path.join(dir, n));
  for (const l of changed) {
    const was = lines.find((x) => x.id === l.id).ar;
    console.log(`  applied ${l.id} in ${path.basename(
      applyToFiles(files, was, l.ar))}`);
  }
}

/** The brand every platform text keeps in Latin letters (LEDGER 4pu). */
export const PLATFORM_BRAND = "MubinFlow";

/** `deps`: a test's stand-ins for the gate and the subject's lines. */
export async function run(subject, f, deps = {}) {
  try {
    return await judged(subject, f, deps);
  } catch (e) {
    tellArabic(subject, f, e.message);
    throw e;
  }
}

async function judged(subject, f, deps) {
  const gate = deps.gate
    ?? await import(SRC("packages/arabic-gate/src/index.ts"));
  const lines = deps.lines ?? await linesOf(subject);
  const log = f.log ?? path.join(ROOT, "lab/w-arabic/live/spend.jsonl");
  const o = { repo: ROOT, role: "arabic-editor", step: `gate-${subject
    .replace(/[^a-z0-9]+/gi, "-")}`, job: f.job, jobsRoot: f["jobs-root"],
  onCall: (c) => fs.appendFileSync(log, `${JSON.stringify({ at:
    new Date().toISOString(), subject, ...c })}\n`) };
  fs.mkdirSync(path.dirname(log), { recursive: true });
  const known = await knownOf(subject);
  const runtime = JSON.parse(fs.readFileSync(
    path.join(ROOT, "org/runtime.json"), "utf8"));
  const rt = gate.marketingRuntimeSeats(runtime);
  const seat = (name, role, model) => gate.marketingClaudeSeat(name,
    { ...o, role }, model);
  const keptBrand = { name: f.brand ?? PLATFORM_BRAND };
  const r = await gate.marketingArabicApproved({ subject, lines, known,
    keptBrand }, {
    editor: seat("arabic-editor", "arabic-editor", rt.editor),
    second: seat("arabic-second", "arabic-editor", rt.second),
    writer: seat("writer", "copywriter", rt.editor),
    ruler: seat("ruler", "creative-director",
      gate.marketingRulerModel(runtime)),
    // beside the spend log: a stopped run takes its talk up again
    talks: talkShelf(path.join(path.dirname(log), "talks")),
  });
  const out = f.out ?? (subject.startsWith("messages:")
    ? path.join(ROOT, "apps/web/src/messages/arabic-records")
    : subject.startsWith("client:") ? CLIENT_RECORDS : RECORDS);
  fs.mkdirSync(out, { recursive: true });
  const file = path.join(out, `${subject.replace(/[^a-z0-9.-]+/gi, "_")}.json`);
  fs.writeFileSync(file, gate.marketingArabicRecordJson(r.record));
  const changed = r.lines.filter((l, i) => l.ar !== lines[i].ar);
  console.log(`${subject}: ${r.approved ? "APPROVED" : "HELD"}, `
    + `${r.record.rounds.length} round(s), ${changed.length} line(s) `
    + `changed by the writer; record ${path.relative(ROOT, file)}`);
  for (const l of changed) {
    console.log(`  ${l.id}\n    was: ${lines.find((x) => x.id === l.id).ar}`
      + `\n    now: ${l.ar}`);
  }
  if (r.approved) closeArabic(subject, f);
  else {
    console.log(`  held: ${r.record.heldBecause}`);
    tellArabic(subject, f, r.record.heldBecause);
  }
  // The writer's fixes are kept even when the text is held: the next
  // run starts from them, and the held record is never served.
  if (f.apply === "yes" && changed.length > 0) {
    if (subject.startsWith("messages:")) applyMessages(changed);
    else if (subject.startsWith("client:")) {
      console.log("  client lines: set the changed lines in "
        + "org/client-arabic/ar.json by hand (they wrap at 80)");
    } else applyAll(lines, changed);
  }
  return r.approved ? 0 : 3;
}

const CLIENT_RECORDS = path.join(ROOT, "org/client-arabic/records");
const RECORDS = path.join(ROOT,
  "packages/domain-connect/guides/arabic-records");
const recordFile = (s) => path.join(RECORDS,
  `${s.replace(/[^a-z0-9.-]+/gi, "_")}.json`);

/** A served line holding the brand in Arabic letters (LEDGER 4pu). */
export async function keptProblems(gate, lines) {
  return gate.marketingKeptBrandFaults(lines.map((l) => ({ id: l.id,
    ar: l.ar })), { name: PLATFORM_BRAND }).map((x) => `${x.line}: ${
    x.message}`);
}

/** Whether each filed record passes for the text now in the source. */
async function verify() {
  const gate = await import(SRC("packages/arabic-gate/src/index.ts"));
  const dc = await import(SRC("packages/domain-connect/src/index.ts"));
  let bad = 0;
  for (const s of ["common", "plain", ...dc.MARKETING_GUIDES.map((g) =>
    g.id)]) {
    const f = recordFile(s);
    const rec = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8"))
      : null;
    const why = rec === null ? ["no record"]
      : [...gate.marketingArabicRecordProblems(rec, await linesOf(s)),
        ...await keptProblems(gate, await linesOf(s))];
    console.log(`${s}: ${why.length === 0 ? "PASS" : `NOT SERVED (${
      why.join("; ")})`}`);
    bad += why.length > 0;
  }
  return bad === 0 ? 0 : 4;
}

/** The registry the guides read: one static import for each record. */
function writeIndex() {
  const names = fs.existsSync(RECORDS) ? fs.readdirSync(RECORDS)
    .filter((n) => n.endsWith(".json")).sort() : [];
  const key = (n) => n.replace(/\.json$/, "");
  const id = (n) => key(n).replace(/[^a-z0-9]+/gi, "_");
  const body = `// The review records of the Arabic texts, filed beside the
// guides (guides/arabic-records/, written by `
    + `tools/arabic-gate.mjs index).
// A text with no record here is not served in Arabic (guide-arabic.ts).
import type { ArabicRecords } from "./guide-arabic";
${names.map((n) => `import r_${id(n)} from "../guides/arabic-records/${n}";`)
    .join("\n")}

export const MARKETING_ARABIC_RECORDS: ArabicRecords = {${names.length ? "\n"
    + names.map((n) => `  "${key(n)}": r_${id(n)},`).join("\n") + "\n" : ""}};
`;
  fs.writeFileSync(path.join(ROOT,
    "packages/domain-connect/src/guide-records.ts"), body);
  console.log(`index: ${names.length} record(s)`);
  return 0;
}

function hold(group) {
  const out = holdUnjudged(group,
    path.join(ROOT, "org/client-arabic"));
  console.log(`${group}: ${out.length} held: ${out.join(", ")}`);
  return 0;
}

export async function main(argv) {
  const { cmd, subject, flags } = parse(argv);
  if (cmd === "list") {
    const dc = await import(SRC("packages/domain-connect/src/index.ts"));
    console.log(["common", "plain", ...dc.MARKETING_GUIDES.map((g) =>
      g.id)].join("\n"));
    return 0;
  }
  if (cmd === "verify") return verify();
  if (cmd === "gated") return writeGated();
  if (cmd === "hold") return hold(subject);
  if (cmd === "index") return writeIndex();
  if (cmd === "lines") {
    for (const l of await linesOf(subject)) console.log(JSON.stringify(l));
    return 0;
  }
  if (cmd === "run") {
    if (flags.tier === "tools") return runToolsTier(subject);
    if (!flags.job) throw new Error("--job is required (INT-<name>)");
    // 4vr: the owner lifted the judging hold for this scope only.
    return withScope("arabic-gate", () => run(subject, flags));
  }
  throw new Error("usage: list | lines <subject> | run <subject> --job ...");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { register } = await import("tsx/esm/api");
  register();
  main(process.argv.slice(2)).then((c) => process.exit(c), (e) => {
    console.error(e.message);
    process.exit(1);
  });
}
