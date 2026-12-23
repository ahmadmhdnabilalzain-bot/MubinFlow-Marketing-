// Reading what platforms say they spent, and keeping it as the
// contract's spend entries: one per platform, campaign and day, a
// later read superseding an earlier one and nothing else replaced.
import {
  MarketingSpendEntry, type MarketingAdPlatformId,
} from "@payroll/contract";
import { marketingFils, marketingMoneyFrom } from "@payroll/engine/marketing";
import { marketingOk } from "../ports";
import { marketingKeyedId } from "./common";
import { syncKey, syncNow, syncTellOperator } from "./sync-common";
import type { MarketingSyncGate } from "./sync-quota";
import {
  syncSpendTargets, type MarketingSpendTargets,
} from "./sync-spend-targets";
import type { MarketingSyncPorts } from "./sync-types";

/** What reading a period's spend found. */
export type MarketingSpendRead = {
  read: string[]; deferred: string[]; unread: string[];
  unconverted: number; kept: number;
};

type Row = { platform: string; campaign: string; day: string;
  reported: { value: string; currency: string } };

/** A decimal string as a whole number and its places; null if not one. */
function scaled(v: string): { n: bigint; places: number } | null {
  const m = /^(\d{1,12})(?:\.(\d{1,8}))?$/.exec(v);
  if (!m) return null;
  const frac = m[2] ?? "";
  return { n: BigInt(`${m[1]}${frac}`), places: frac.length };
}

/** The fils in an amount at a rate, rounded half up, in whole numbers. */
function filsAt(value: string, rate: string): number | null {
  const a = scaled(value), b = scaled(rate);
  if (!a || !b) return null;
  const product = a.n * b.n, places = a.places + b.places;
  if (places <= 2) return Number(product * 10n ** BigInt(2 - places));
  const div = 10n ** BigInt(places - 2);
  return Number((product * 2n + div) / (2n * div));
}

/** The entry for a row at a rate, or null when it cannot be made. */
async function entryOf(
  p: MarketingSyncPorts, client: string, period: string, row: Row,
  at: string,
): Promise<MarketingSpendEntry | null> {
  const cur = row.reported.currency;
  if (cur !== "AED" && cur !== "USD") return null;
  const rate = await p.rates.rateOn(row.day);
  if (!rate.ok) return null;
  const aed = filsAt(row.reported.value,
    cur === "AED" ? "1" : rate.rate.aedPerUsd);
  if (aed === null) return null;
  const made = MarketingSpendEntry.safeParse({ client, period,
    platform: row.platform, campaign: row.campaign, day: row.day,
    reported: row.reported, aed: marketingMoneyFrom(aed),
    rate: rate.rate, readAt: at });
  return made.success && marketingFils(made.data.aed) !== null
    ? made.data : null;
}

/** Keeps entries: a new one is created, a changed one superseded by
 * a read that is not older, an unchanged one left alone. */
async function keep(
  p: MarketingSyncPorts, client: string, entries: MarketingSpendEntry[],
): Promise<number> {
  const done = await p.store.transaction(client, async (tx) => {
    let n = 0;
    for (const e of entries) {
      const key = `${e.platform}/${e.campaign}/${e.day}`;
      const old = await tx.get(client, "spend-entry", key);
      if (!old.ok) {
        if ((await tx.create(client, "spend-entry", e)).ok) n++;
      } else if (old.record.readAt <= e.readAt
        && (old.record.aed !== e.aed
          || old.record.reported.value !== e.reported.value)) {
        if ((await tx.replace(client, "spend-entry", e,
          old.version)).ok) n++;
      }
    }
    return marketingOk({ n });
  });
  return done.ok ? done.n : 0;
}

/** Reads one ad account's spend, within the platform's quota; true
 * when it was read. */
async function readAccount(
  p: MarketingSyncPorts, quota: MarketingSyncGate,
  client: string, period: string, span: [string, string],
  of: { platform: MarketingAdPlatformId; account: string | undefined },
  to: MarketingSpendTargets, out: MarketingSpendRead,
): Promise<boolean> {
  const { platform, account } = of;
  if (!await quota(client, platform, 1).catch(() => false)) {
    out.deferred.push(platform);
    return false;
  }
  const r = await p.connector.readSpend(client, { platform,
    from: span[0], to: span[1], ...(account ? { account } : {}) });
  const failed = !r.ok || (r.notRead?.length ?? 0) > 0;
  if (failed) {
    const key = syncKey("unread", client, platform, span[1]);
    await syncTellOperator(p, client, [platform, "spend-unread"], key);
  }
  if (!r.ok) { out.unread.push(platform); return false; }
  const at = await syncNow(p);
  const made: MarketingSpendEntry[] = [];
  out.unconverted += r.unmapped?.length ?? 0;
  for (const row of r.spend as Row[]) {
    // A campaign that is none of ours keeps the id it came with: if it
    // is not in our shape the row is not kept, and is counted.
    const campaign = to.ours(platform, row.campaign) ?? row.campaign;
    const e = at
      ? await entryOf(p, client, period, { ...row, campaign }, at) : null;
    if (e) made.push(e); else out.unconverted++;
  }
  out.kept += await keep(p, client, made);
  return true;
}

/** Reads every advertising platform's spend for a period. */
export async function syncReadSpend(
  p: MarketingSyncPorts, quota: MarketingSyncGate,
  client: string, period: string, span: [string, string],
): Promise<MarketingSpendRead> {
  const out: MarketingSpendRead = { read: [], deferred: [], unread: [],
    unconverted: 0, kept: 0 };
  const to = await syncSpendTargets(p, client);
  for (const [platform, accounts] of to.accounts) {
    let read = false;
    for (const account of accounts) {
      if (await readAccount(p, quota, client, period, span,
        { platform, account }, to, out)) read = true;
    }
    if (read) out.read.push(platform);
  }
  if (out.unconverted > 0) {
    await syncTellOperator(p, client, [period, "spend-unconverted"],
      syncKey("unconverted", client, period, marketingKeyedId(period)));
  }
  return out;
}
