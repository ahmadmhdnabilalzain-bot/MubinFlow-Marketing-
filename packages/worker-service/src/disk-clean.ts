// The pod's disk (W-CAPACITY round 2). A package 2 month leaves 3.7 GB
// of working files (takes, joins, renders; docs/plan/capacity.md): 60
// GB hold 16 of them. Once the client approves a month its working
// files go to storage, and the newest few months stay on the pod. The
// rule is plain and cautious:
//  - only takes, joins and renders move; a final never, nor anything
//    else;
//  - only a month the client approved;
//  - a file is removed only after storage holds a copy of the same
//    size (or storage already said it did): nothing unstored is lost;
//  - the newest `keepMonths` approved months stay (4 to 5); past the
//    high-water mark, older approved months go first until under it;
//  - a dry run makes no call to storage and removes nothing.
import type { JobResult } from "./types";

export type FileKind = "take" | "join" | "render" | "final" | "other"
  /** A leftover of an interrupted write: removed, never stored. */
  | "temp";
export type WorkFile = { path: string; month: string; kind: FileKind;
  bytes: number; stored: boolean };
export type MonthRow = { month: string; approvedAt: string | null };

export interface DiskPorts {
  files(client: string): Promise<WorkFile[]>;
  months(client: string): Promise<MonthRow[]>;
  /** Bytes used on the pod's disk, all clients. */
  usedBytes(): Promise<number>;
  /** Copies a file to storage; the size storage holds. */
  store(client: string, file: WorkFile):
  Promise<{ ok: true; bytes: number } | { ok: false; message: string }>;
  remove(client: string, path: string): Promise<void>;
}

export type CleanOptions = { dryRun?: boolean; keepMonths?: number;
  highWaterBytes?: number };

const GB = 1024 ** 3;
export const CLEAN_DEFAULTS = { keepMonths: 5, highWaterBytes: 48 * GB };
const MOVABLE: readonly FileKind[] = ["take", "join", "render"];

export type CleanPlan = { move: WorkFile[]; keep: string[];
  bytes: number };

/** What would move: pure, from the files, the months and the use. */
export function planClean(files: WorkFile[], months: MonthRow[],
  used: number, o: CleanOptions = {}): CleanPlan {
  const keep = Number.isInteger(o.keepMonths) && o.keepMonths! >= 0
    ? o.keepMonths! : CLEAN_DEFAULTS.keepMonths;
  const high = Number.isFinite(o.highWaterBytes) && o.highWaterBytes! > 0
    ? o.highWaterBytes! : CLEAN_DEFAULTS.highWaterBytes;
  // one row a month; a month with any open row is not approved
  const open = new Set(months.filter((m) => m.approvedAt === null)
    .map((m) => m.month));
  const seen = new Set<string>();
  const approved = months.filter((m) => m.approvedAt !== null
    && !open.has(m.month) && !seen.has(m.month) && seen.add(m.month))
    .sort((a, b) => Date.parse(b.approvedAt!) - Date.parse(a.approvedAt!)
      || a.month.localeCompare(b.month));
  const kept = approved.slice(0, Math.max(0, keep)).map((m) => m.month);
  const older = approved.slice(Math.max(0, keep)).map((m) => m.month);
  // under pressure the kept months go too, oldest of them last
  const pressure = [...approved].reverse().map((m) => m.month);
  const order = used > high ? pressure : older.reverse();
  // a leftover waits for no approval and no month
  const move: WorkFile[] = files.filter((f) => f.kind === "temp");
  let left = used;
  for (const month of order) {
    if (used > high && left <= high) break;
    const mine = files.filter((f) => f.month === month
      && MOVABLE.includes(f.kind));
    move.push(...mine);
    left -= mine.reduce((a, f) => a + f.bytes, 0);
  }
  return { move, keep: kept, bytes: move.reduce((a, f) => a + f.bytes, 0) };
}

export type CleanResult = { dryRun: boolean; plan: CleanPlan;
  moved: number; freed: number; failed: { path: string; why: string }[] };

/** Moves what the plan names; a dry run only reports it. */
export async function cleanDisk(client: string, p: DiskPorts,
  o: CleanOptions = {}): Promise<CleanResult> {
  const dryRun = o.dryRun ?? true;
  const [files, months, used] = await Promise.all([p.files(client),
    p.months(client), p.usedBytes()]);
  const plan = planClean(files, months, used, o);
  const out: CleanResult = { dryRun, plan, moved: 0, freed: 0,
    failed: [] };
  if (dryRun) return out;
  for (const f of plan.move) {
    if (!MOVABLE.includes(f.kind) && f.kind !== "temp") continue;
    if (f.kind !== "temp" && !f.stored) {
      const s = await p.store(client, f).catch((x) => ({ ok: false as
        const, message: String((x as Error)?.message ?? x) }));
      if (!s.ok || s.bytes !== f.bytes) {
        out.failed.push({ path: f.path, why: s.ok ? "storage holds "
          + `${s.bytes} bytes, not ${f.bytes}` : s.message });
        continue;
      }
    }
    await p.remove(client, f.path);
    out.moved += 1; out.freed += f.bytes;
  }
  return out;
}

/** The clock job: what `JobPorts.cleanDisk` is. A dry run unless the
 * operator switches it on (`dryRun: false`) after reading one. */
export function diskCleanJob(p: DiskPorts, o: CleanOptions = {}):
(client: string, slot: string) => Promise<JobResult> {
  return async (client) => {
    const r = await cleanDisk(client, p, o);
    const mb = (n: number) => Math.round(n / 1024 ** 2);
    if (r.failed.length > 0) return { ok: false, code: "failed",
      message: `${r.failed.length} file(s) not stored: `
        + `${r.failed[0]!.path}: ${r.failed[0]!.why}`.slice(0, 250) };
    const temps = r.plan.move.every((f) => f.kind === "temp");
    return { ok: true, note: r.dryRun ? `dry run: ${r.plan.move.length} `
      + `file(s), ${mb(r.plan.bytes)} MB would ${temps ? "go" : "move"}`
      : `${r.moved} file(s), ${mb(r.freed)} MB `
        + (temps ? "removed" : "moved to storage") };
  };
}
