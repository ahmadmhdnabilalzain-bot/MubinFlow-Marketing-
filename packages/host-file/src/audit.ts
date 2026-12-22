// Audit over a folder: a journal of entries for each client, whole
// entries as the in-memory trail made them, and a small head file that
// says how far the trail had got. Opening checks the hash chain and the
// head, then plays the entries back through the in-memory trail, which
// must make the same entries again.
import { mkdir, readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import {
  MARKETING_AUDIT_ROOT, type MarketingAuditEntry,
} from "@payroll/contract";
import {
  marketingAuditCheck, marketingMemoryAudit, marketingOk, marketingRefuse,
  type MarketingAnswer, type MarketingAudit, type MarketingAuditHands,
} from "@payroll/marketing/marketing";
import { canon } from "./canon";
import { writeWhole } from "./disk";
import { EMPTY, openJournal, type Journal } from "./journal";
import { PART_BYTES, journalFiles, loadJournal, partPath } from "./parts";

/** An open file Audit. */
export type FileAudit = {
  port: MarketingAudit; test: MarketingAuditHands; close(): Promise<void>;
  torn: string[];
};

type Head = { seq: number; hash: string };
type Line = { entry: MarketingAuditEntry; key?: string };

async function headOf(path: string): Promise<Head | null> {
  const t = await readFile(path, "utf8").catch(() => null);
  if (t === null) return null;
  try { return JSON.parse(t) as Head; } catch { return { seq: -1, hash: "" }; }
}

function brokenAt(path: string, entries: MarketingAuditEntry[],
  head: Head | null): string | null {
  const v = marketingAuditCheck(entries, MARKETING_AUDIT_ROOT);
  if (!v.intact) return `${path}: the chain breaks at entry ${v.firstBroken}`;
  if (head && (head.seq < 0 || head.seq > entries.length
    || (head.seq > 0 && entries[head.seq - 1]?.hash !== head.hash))) {
    return `${path}: the head says entry ${head.seq}, which is not there`;
  }
  return null;
}

/** Opens (or makes) the Audit in a folder and checks every chain. */
export async function openFileAudit(dir: string, limit = PART_BYTES):
Promise<MarketingAnswer<{ audit: FileAudit }, "damaged">> {
  await mkdir(dir, { recursive: true });
  const mem = marketingMemoryAudit();
  const journals = new Map<string, Journal>(), torn: string[] = [];
  const names = await readdir(dir);
  const heads = names.filter((f) => f.endsWith(".head"))
    .map((f) => f.slice(0, -5));
  const owned = journalFiles(names);
  const missing = heads.find((c) => !owned.has(c));
  if (missing) return marketingRefuse("damaged",
    `${join(dir, `${missing}.jsonl`)}: the trail is gone`);
  for (const [client, parts] of owned) {
    const path = join(dir, `${client}.jsonl`);
    const r = await loadJournal(dir, client, parts, limit);
    if (!r.ok) return marketingRefuse("damaged", r.message);
    const lines = r.lines.map((l) => l.body) as unknown as Line[];
    const entries = lines.map((l) => l.entry);
    const bad = brokenAt(path, entries, await headOf(
      join(dir, `${client}.head`)));
    if (bad) return marketingRefuse("damaged", bad);
    for (const l of lines) {
      const { who, at, kind, refersTo } = l.entry;
      const a = await mem.port.append(client, { who, at, kind, refersTo,
        ...(l.key === undefined ? {} : { idempotencyKey: l.key }) });
      if (!a.ok || canon(a.entry) !== canon(l.entry)) {
        return marketingRefuse("damaged", `${path}: entry `
          + `${l.entry.seq} does not make the same entry again`);
      }
    }
    if (r.torn) torn.push(r.torn);
    journals.set(client, await openJournal(partPath(dir, client), r.end,
      limit));
  }
  return marketingOk({ audit: wrap(dir, mem, journals, torn, limit) });
}

function wrap(dir: string, mem: ReturnType<typeof marketingMemoryAudit>,
  journals: Map<string, Journal>, torn: string[], limit: number): FileAudit {
  const tails = new Map<string, Promise<unknown>>();
  let dead: string | null = null;
  const serial = <T>(key: unknown, fn: () => Promise<T>): Promise<T> => {
    const k = typeof key === "string" ? key : "";
    const run = (tails.get(k) ?? Promise.resolve()).then(fn, fn);
    tails.set(k, run.catch(() => undefined));
    return run;
  };
  const keep = async (client: string, line: Line) => {
    let j = journals.get(client);
    if (!j) {
      j = await openJournal(partPath(dir, client), EMPTY, limit);
      journals.set(client, j);
    }
    await j.append(line as never);
    await writeWhole(join(dir, `${client}.head`), `${canon({
      seq: line.entry.seq, hash: line.entry.hash })}\n`);
  };
  const stopped = () => marketingRefuse("invalid-entry",
    `the trail stopped: ${dead}`);
  const port: MarketingAudit = {
    ...mem.port,
    append: (client, input) => serial(client, async () => {
      if (dead) return stopped();
      const r = await mem.port.append(client, input);
      if (!r.ok || r.duplicate) return r;
      const key = (input as { idempotencyKey?: string }).idempotencyKey;
      try {
        await keep(client, { entry: r.entry,
          ...(key === undefined ? {} : { key }) });
      } catch (e) {
        dead = `the disk refused a write: ${(e as Error).message}`;
        return stopped();
      }
      return r;
    }),
    list: (c) => dead ? Promise.resolve(stopped()) : mem.port.list(c),
    verify: (c) => dead ? Promise.resolve(stopped()) : mem.port.verify(c),
  };
  return { port, test: mem.test, torn, close: async () => {
    await Promise.all([...tails.values()]);
    for (const j of journals.values()) await j.close();
  } };
}
