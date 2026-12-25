// The measure (owner's step 4): per agent and service, the pool files
// its seat serves, which reached real calls whole or in part, which the
// work shows were used, and which no agent is ever given.
import fs from "node:fs";
import path from "node:path";
import { open, sourcesOf, sha16 } from "./knowledge-pool.mjs";
import { loadMap } from "./pool-map.mjs";
import { packIds } from "./model-door.mjs";
import { packOf, SHARED } from "./pool-retrieve.mjs";
import { filesOfCall, namedOfCall, runOf, saidOfCall, storedWork,
  usageCalls, walk }
  from "./pool-proof-records.mjs";
import { uniqueShingles, usedInJobs, verdictOf }
  from "./pool-proof-used.mjs";

function segmentsOf(root) {
  const seen = new Map();
  return (id) => {
    if (!seen.has(id)) {
      const [service, seg] = id.split("/");
      const { files } = open(service, seg, { root, text: true });
      const inline = files.filter((f) => f.inline);
      const whole = (f) => f.text.includes(fs.readFileSync(
        path.join(root, f.path), "utf8"));
      seen.set(id, { sha: sha16(files.map((f) => f.sha).join("")),
        whole: inline.filter(whole).map((f) => f.path),
        cut: inline.filter((f) => !whole(f)).map((f) => f.path) });
    }
    return seen.get(id);
  };
}

const row = () => ({ calls: 0, lost: 0, weak: new Set(), whole: new Set(),
  part: new Map(),
  jobs: new Map(), said: new Set(), named: { shown: new Set(),
    unshown: new Set(), false: new Set() }, services: new Map() });

function jobRow(a, job) {
  return a.jobs.get(job) ?? a.jobs.set(job, { reached: new Set(),
    work: [], told: [] }).get(job);
}

function note(rows, agent, services, got) {
  const a = rows.get(agent) ?? rows.set(agent, row()).get(agent);
  a.calls += 1;
  a.lost += got.lost ?? 0;
  for (const f of got.whole) a.whole.add(f);
  for (const [f, why] of Object.entries(got.part)) a.part.set(f, why);
  for (const s of services) {
    const v = a.services.get(s) ?? a.services.set(s, { calls: 0,
      files: new Set() }).get(s);
    v.calls += 1;
    for (const f of [...got.whole, ...Object.keys(got.part)]) v.files.add(f);
  }
  const j = jobRow(a, got.job);
  for (const f of [...got.whole, ...Object.keys(got.part)]) j.reached.add(f);
  return a;
}

/** Every agent's row from the records under jobs/. */
export function recordsByAgent(root, pool) {
  const files = walk(path.join(root, "jobs"));
  const segments = segmentsOf(root);
  const rows = new Map();
  const stored = storedWork(files, root);
  const tell = (a, job) => jobRow(a, job).told
    .push(stored.told.get(job) ?? "");
  for (const c of usageCalls(files, root)) {
    const a = note(rows, c.agent, c.pool?.services ?? [c.service ?? "none"],
      { ...filesOfCall(c, segments), job: c.job });
    jobRow(a, c.job).work.push(c.answer);
    for (const f of saidOfCall(c)) a.said.add(f);
    for (const [k, list] of Object.entries(namedOfCall(c))) {
      for (const f of list) a.named[k].add(f);
    }
    tell(a, c.job);
  }
  const runs = files.filter((f) => /[/\\]runs[/\\][^/\\]+\.jsonl$/.test(f));
  for (const f of runs) {
    const r = runOf(f, root, pool);
    if (!r) continue;
    const a = note(rows, r.agent, [], r);
    if (r.weak) a.weak.add(`${r.job}: ${r.weak}`);
    jobRow(a, r.job).work.push(...r.work);
    jobRow(a, r.job).told.push(...r.told);
    tell(a, r.job);
  }
  for (const w of stored.work) {
    const a = rows.get(w.agent);
    if (a) jobRow(a, w.job).work.push(w.text);
  }
  return rows;
}

/** The pool's files, each with its text. */
export function poolTexts(root) {
  return new Map(sourcesOf(root, loadMap(root)).flatMap((s) => {
    const p = path.join(root, s.path);
    return fs.existsSync(p) ? [[s.path, fs.readFileSync(p, "utf8")]] : [];
  }));
}

/** Files the door can give any seat: carried inline, or in a segment
 * that retrieval reads (another craft's pack only through its guides). */
export function openTo(root) {
  const map = loadMap(root);
  const read = new Set(Object.values(map.retrieve).flat());
  const rows = sourcesOf(root, map).filter((s) => s.inline
    || (read.has(s.segment) && s.services.length));
  return { inline: rows.filter((s) => s.inline).map((s) => s.path),
    all: new Set([...rows.map((s) => s.path), ...guideFiles(root)]) };
}

/** Files an action or a document step opens as a guide. */
function guideFiles(root) {
  return ["actions.json", "artifact-actions.json"].flatMap((f) => {
    const p = path.join(root, "org", f);
    return fs.existsSync(p) ? fs.readFileSync(p, "utf8")
      .match(/skills\/[\w./-]+\.(?:md|txt)/g) ?? [] : [];
  });
}

/** A row's verdict: only words seen in the work prove. What the seat
 * names is listed beside it and never counts. */
export function judgeRow(r, only) {
  const reached = new Set([...r.whole, ...r.part.keys()]).size;
  const used = usedInJobs(r.jobs, only);
  return { used, named: [...r.named.shown].sort(),
    verdict: verdictOf({ reached, used: used.length }) };
}

/** The pool files a seat can be served. */
function servedTo(root, agent, pool, open_) {
  const own = new Set(packIds(root, agent));
  const mine = [...pool.keys()].filter((f) => {
    const pack = packOf(f);
    return open_.all.has(f)
      && (own.has(pack) || !pack || SHARED.includes(pack));
  });
  return new Set([...open_.inline.filter((f) => pool.has(f)), ...mine]);
}

export function measure(root) {
  const pool = poolTexts(root);
  const only = uniqueShingles(pool);
  const records = recordsByAgent(root, pool);
  const roster = JSON.parse(fs.readFileSync(path.join(root, "org",
    "org.json"), "utf8")).agents.map((a) => a.id);
  const reach = openTo(root);
  const everServed = new Set();
  const agents = roster.map((id) => {
    const r = records.get(id) ?? row();
    const served = servedTo(root, id, pool, reach);
    for (const f of served) everServed.add(f);
    return { id, served: served.size, calls: r.calls, lost: r.lost,
      said: [...r.said].sort(), unshown: [...r.named.unshown].sort(),
      false: [...r.named.false].sort(), whole: [...r.whole].sort(),
      part: [...r.part].filter(
        ([f]) => !r.whole.has(f)).sort(), ...judgeRow(r, only),
      services: r.services };
  });
  const got = new Set(agents.flatMap((a) => [...a.whole,
    ...a.part.map(([f]) => f)]));
  const weaker = roster.flatMap((id) => [...records.get(id)?.weak ?? []]
    .map((w) => `${id}, ${w}`));
  return { agents, weaker, pool: pool.size, reached: got.size,
    noSeat: [...pool.keys()].filter((f) => !everServed.has(f)
      && !reach.all.has(f)).sort(),
    never: [...pool.keys()].filter((f) => !got.has(f)).sort() };
}
