// What was made, on file (the owner, 24 December: never bought twice).
// `job.shelf`: { dir, refs?, take? }. With `take`, the job names one thing:
// a re-run reads the count and takes what is filed for it. Without it
// (casting candidates ask the same words on purpose) only a refused thing
// is filed. One run at a time: nothing here locks.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { writeAtomic } from "./atomic-write.mjs";
import { jobDir, usageContext } from "./usage.mjs";

const sha = (v) => crypto.createHash("sha256").update(v).digest("hex");

function folder(job) {
  if (job.shelf?.dir) return job.shelf.dir;
  const c = usageContext();
  return c.dir ?? (c.root && c.job ? jobDir(c.root, c.job) : null);
}

/** One thing: its id, its place (with none, the task its sheet is written
 * from), the model and the reference files. */
const keyOf = (job) => sha(JSON.stringify([job.id, job.place ?? job.task,
  job.model ?? null, job.shelf?.refs ?? null,
  (job.files ?? []).map((f) => sha(f.bytes ?? String(f)))])).slice(0, 24);

/** Writes one made thing into `at` as `<n>.json` and its bytes. */
function file(at, n, { plan, made, faults, status, was }) {
  fs.mkdirSync(at, { recursive: true });
  const to = (end) => path.join(at, `${n}.${end}`);
  writeAtomic(to("content"), made.content);
  const files = (made.files ?? []).map((f, i) => {
    writeAtomic(to(`file${i}`), f.bytes);
    return f.name;
  });
  const { content, files: _, ...rest } = made;
  // the one write that files it: a reader meets the old entry or this one
  writeAtomic(to("json"), JSON.stringify({ n, plan, status, faults, was,
    text: typeof content === "string", files, made: rest }, null, 1));
}

function read(at, n) {
  const from = (end) => path.join(at, `${n}.${end}`);
  if (!fs.existsSync(from("json"))) return null;
  const e = JSON.parse(fs.readFileSync(from("json"), "utf8"));
  const content = fs.readFileSync(from("content"), e.text ? "utf8" : null);
  const files = e.files.map((name, i) => ({ name,
    bytes: fs.readFileSync(from(`file${i}`)) }));
  return { ...e, made: { ...e.made, content, files } };
}

/** The count's lines for `key`. */
function lines(dir, key) {
  const log = path.join(dir, "makes.jsonl");
  if (!fs.existsSync(log)) return [];
  return fs.readFileSync(log, "utf8").split("\n").filter(Boolean)
    .map((l) => JSON.parse(l)).filter((l) => l.key === key);
}

/** Makes counted for `key`: each number once, as its last word on it
 * says (a try takes it back once, however often it is asked and tried). */
const counted = (dir, key) => [...new Map(lines(dir, key)
  .filter((l) => !l.spent).map((l) => [l.n, !l.tried])).values()]
  .filter(Boolean).length;

/** The shelf of one job: { take, count(entry), last(), put(n, entry) }. */
export function shelfOf(job) {
  const dir = folder(job);
  const take = Boolean(dir && job.shelf?.take);
  const key = keyOf(job);
  const at = dir && path.join(dir, "made", key);
  const refused = dir && path.join(dir, "refused", crypto.randomUUID());
  const log = (entry) => {
    if (!dir) return;
    fs.mkdirSync(dir, { recursive: true });
    fs.appendFileSync(path.join(dir, "makes.jsonl"),
      `${JSON.stringify({ ...entry, key })}\n`);
  };
  return {
    take,
    dir,
    /** The one piece: what the thing is and all it is made from. */
    key,
    /** Where one run at a time is held; null where each run buys. */
    lock: take ? path.join(dir, "locks", `${key}.lock`) : null,
    count: log,
    /** The counted make failed for good: nothing of it is collected. */
    spent: (entry) => log({ ...entry, spent: true }),
    /** The counted call was never accepted: it is taken back. */
    tried: (entry) => log({ ...entry, tried: true }),
    /** { n bought over every run, filed: the newest filed thing }. */
    last() {
      const n = take ? counted(dir, key) : 0;
      let filed = null;
      for (let i = n; i > 0 && !filed; i -= 1) filed = read(at, i);
      // a make counted and never filed: paid, perhaps, and still owed
      const last = n > (filed?.n ?? 0)
        ? lines(dir, key).findLast((l) => l.n === n) : undefined;
      const owed = last && !last.tried && !last.spent && last.plan
        ? last : undefined;
      return { n, filed, owed };
    },
    put(n, entry) {
      if (take) file(at, n, entry);
      else if (dir && entry.status === "refused") file(refused, n, entry);
    },
  };
}
