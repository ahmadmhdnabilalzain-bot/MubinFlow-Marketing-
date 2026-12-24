// The real records in jobs/: the usage lines of the door and the run
// files of the agents' loops. Each gives, per agent, which pool files
// reached it (whole or in part), what it wrote and what it was told.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { WRITES } from "./worked-from.mjs";
import { ANSWERS } from "./answer-keep.mjs";
import { carriedOf } from "./door-carried.mjs";
import { degradation } from "./search-gate.mjs";

export function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

const jsonLines = (f) => fs.readFileSync(f, "utf8").split("\n")
  .flatMap((l) => {
    try { return l ? [JSON.parse(l)] : []; } catch { return []; }
  });

/** An order's internal calls (jobs/internal/INT-<job>) are its own. */
export const jobOf = (file, root) => {
  const [top, next] = path.relative(path.join(root, "jobs"), file)
    .split(path.sep);
  return top === "internal" ? next.replace(/^INT-/, "") : top;
};

/** The answered calls that carried the pool, one row a call. */
export function usageCalls(files, root) {
  const calls = new Map();
  for (const f of files.filter((x) => x.endsWith("usage.jsonl"))) {
    for (const l of jsonLines(f)) {
      if (!l.delivered || !l.agent || l.outcome === "pending"
        || l.outcome === "error") continue;
      const answer = path.join(path.dirname(f), ANSWERS,
        `${l.callId}.txt`);
      calls.set(l.callId, { ...l, job: jobOf(f, root),
        answer: fs.existsSync(answer)
          ? fs.readFileSync(answer, "utf8") : "" });
    }
  }
  return [...calls.values()];
}

/** The files whose guides the agent's own answer says it followed:
 * its word, not proof. */
export function saidOfCall(call) {
  const g = call.pool?.guides ?? {};
  const said = [...String(g.followed ?? "").matchAll(/followed (G\d+)/g)]
    .map((m) => m[1]);
  return (g.opened ?? []).filter((x) => said.includes(x.g))
    .map((x) => x.file);
}

/** The files the seat named as worked from, as the door checked them. */
export function namedOfCall(call) {
  const w = call.pool?.worked ?? [];
  const of = (keep) => w.filter(keep).map((c) => c.file);
  return { shown: of((c) => c.shown),
    unshown: of((c) => c.is === "checked" && !c.shown),
    false: of((c) => c.is !== "checked") };
}

/** The files of a call: as recorded, or rebuilt from an older line.
 * `lost` counts segments that changed since, so their files are not
 * known. */
export function filesOfCall(call, segments) {
  if (call.pool?.carried) return { ...call.pool.carried, lost: 0 };
  const g = call.pool?.guides ?? {};
  const got = carriedOf({ root: ".", files: [], mods: [], lean: g.lean,
    opened: g.opened, passages: call.pool?.passages?.map((p) => ({
      id: p.id, path: p.id.split("#")[0] })) });
  let lost = 0;
  for (const s of call.pool?.segments ?? []) {
    const now = segments(s.id);
    if (now.sha !== s.sha) { lost += 1; continue; }
    if (g.lean) continue;
    got.whole.push(...now.whole);
    for (const f of now.cut) got.part[f] = "cut to this service";
  }
  return { ...got, lost };
}

const TOLD = new Set(["artifact_read", "web_fetch", "web_search"]);
const asText = (v) => typeof v === "string" ? v : JSON.stringify(v ?? "");

function readOf(input, pool) {
  const p = String(input?.path ?? "");
  const file = [p, `skills/${p}`].find((x) => pool.has(x));
  if (!file) return null;
  return [file, input.offset || input.limit ? "read in part" : null];
}

/** One run file: the files its agent opened itself, and its writes. */
export function runOf(file, root, pool) {
  const ev = jsonLines(file);
  const start = ev.find((e) => e.kind === "start");
  const agent = /- Title: [^\n]*\(`([\w-]+)`\)/.exec(start?.system)?.[1];
  if (!agent) return null;
  const run = { agent, job: jobOf(file, root), whole: [], part: {},
    work: [], told: [asText(start.task)] };
  // a search that ran weaker is on the run's end line: never silent
  const end = ev.find((e) => e.kind === "end");
  run.weak = degradation(end?.knowledgeDense, end?.knowledgeRerank);
  for (const e of ev.filter((x) => x.kind === "tool")) {
    if (WRITES.has(e.name)) run.work.push(asText(e.input));
    if (TOLD.has(e.name)) run.told.push(asText(e.answer));
    const read = e.name === "read" && readOf(e.input, pool);
    if (read) {
      if (read[1]) run.part[read[0]] = read[1];
      else run.whole.push(read[0]);
    }
    if (e.name === "knowledge_search") {
      for (const m of asText(e.answer).matchAll(/skills\/[\w./-]+\.md/g)) {
        if (pool.has(m[0])) run.part[m[0]] ??= "search result";
      }
    }
  }
  return run;
}

const strings = (v, out = []) => {
  if (typeof v === "string") out.push(v);
  else if (v && typeof v === "object") {
    for (const x of Object.values(v)) strings(x, out);
  }
  return out;
};

/** The stored documents of the jobs, by who wrote them. The client's
 * brief is what every agent is told. */
export function storedWork(files, root) {
  const work = [];
  const told = new Map();
  for (const f of files.filter((x) => /[/\\]docs[/\\][^/\\]+\.json$/
    .test(x))) {
    let d;
    try { d = JSON.parse(fs.readFileSync(f, "utf8")); } catch { continue; }
    const job = jobOf(f, root);
    const text = strings(d.body).join("\n");
    if (/client-brief/.test(path.basename(f))) {
      told.set(job, `${told.get(job) ?? ""}\n${text}`);
    } else if (d.envelope?.author) {
      work.push({ agent: d.envelope.author, job, text });
    }
  }
  return { work, told };
}

export const sha16 = (s) => crypto.createHash("sha256").update(s)
  .digest("hex").slice(0, 16);
