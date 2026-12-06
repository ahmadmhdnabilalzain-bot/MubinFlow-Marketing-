// The library and retention: what leaves the library, and what is
// removed, when, and why. Removal is through the Files port only, is
// recorded with its reason, and never touches a file that is still
// scheduled, in review or needed by a stored action.
import type { MarketingCapability } from "@payroll/contract";
import { marketingKeyedId } from "./common";
import { syncAudit, syncKey, syncToday } from "./sync-common";
import { syncAssetStep, type MarketingAssetFacts } from "./sync-asset";
import {
  syncLibraryFacts, syncNeededBy, type MarketingLibraryFacts,
} from "./sync-needed";
import { syncAddDays } from "./sync-time";
import type { MarketingSyncOptions, MarketingSyncPorts } from "./sync-types";

/** What a sweep did. */
export type MarketingSweepReport = {
  published: number; removed: number; held: string[]; failed: number;
};

type Why = string;

async function drop(
  p: MarketingSyncPorts, client: string, ref: string, owner: string,
  why: Why,
): Promise<boolean> {
  const r = await p.files.remove(client, ref);
  if (!r.ok && r.code !== "not-found") return false;
  await syncAudit(p, client, "move", [owner],
    syncKey(`remove-${why}`, client, ref));
  return true;
}

function retentionOf(caps: MarketingCapability[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const c of caps) {
    if (!c.offered || c.retentionDays === undefined) continue;
    out.set(c.platform, Math.min(c.retentionDays,
      out.get(c.platform) ?? Infinity));
  }
  return out;
}

async function sweepAssets(
  p: MarketingSyncPorts, client: string, f: MarketingLibraryFacts,
  facts: MarketingAssetFacts, out: MarketingSweepReport,
): Promise<void> {
  for (const { record, version } of f.assets) {
    const step = syncAssetStep(record, facts);
    if (!step.changed && step.removeRefs.length === 0) continue;
    const needed = syncNeededBy(f, record.id);
    if (step.removeRefs.some((r) => needed.has(r))) {
      out.held.push(record.id);
      continue;
    }
    const why = step.asset.removeBy && step.asset.removeBy.date
      <= facts.today ? step.asset.removeBy.reason
      : step.asset.state === "published" && step.removeRefs.length === 1
        && record.preview ? "published" : "retention-period-ended";
    // The intent is written first, so that a removal that stops half
    // way is known; the next sweep finds the record unchanged and
    // finishes it. contract: missing: no field marks an asset as being
    // removed for the reasons "published" and "retention period ended".
    const intent = step.removeRefs.length === 0 || await syncAudit(p,
      client, "move", [record.id],
      syncKey("removing", client, record.id, String(version)));
    if (!intent) { out.failed++; continue; }
    let ok = true;
    for (const ref of step.removeRefs) {
      ok = await drop(p, client, ref, record.id, why) && ok;
    }
    if (!ok) { out.failed++; continue; }
    const w = await p.store.replace(client, "media-asset", step.asset,
      version);
    if (!w.ok) { out.failed++; continue; }
    if (record.state !== "published" && step.asset.state === "published") {
      out.published++;
    }
    out.removed += step.removeRefs.length;
  }
}

async function sweepLeft(
  p: MarketingSyncPorts, client: string, f: MarketingLibraryFacts,
  out: MarketingSweepReport,
): Promise<void> {
  const needed = syncNeededBy(f);
  for (const ref of new Set([...f.intake, ...f.all])) {
    if (needed.has(ref)) continue;
    const ok = await drop(p, client, ref,
      marketingKeyedId("file", client, ref), "client-left");
    if (ok) out.removed++; else out.failed++;
  }
}

/** Sweeps one client's library and applies retention. */
export async function syncSweep(
  p: MarketingSyncPorts, o: MarketingSyncOptions, client: string,
  leftOn: string | undefined,
): Promise<MarketingSweepReport | null> {
  const today = await syncToday(p);
  const f = await syncLibraryFacts(p, client);
  const caps = await p.store.list(client, "capability");
  if (!today || !f || !caps.ok) return null;
  const s = await o.settings().catch(() => null);
  if (!s) return null;
  const leftRemoveOn = leftOn ? syncAddDays(leftOn, o.clientLeftDays)
    : undefined;
  const facts: MarketingAssetFacts = { today, posts: f.posts,
    masterKeptDays: s.masterKeptDays, leftRemoveOn,
    retention: retentionOf(caps.records.map((r) => r.record)) };
  const out: MarketingSweepReport = { published: 0, removed: 0, held: [],
    failed: 0 };
  await sweepAssets(p, client, f, facts, out);
  if (leftRemoveOn && leftRemoveOn <= today) await sweepLeft(p, client, f, out);
  return out;
}
