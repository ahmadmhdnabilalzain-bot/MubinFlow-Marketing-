// Putting a client's address records back as they were (LEDGER 4mb),
// in one step: the change log holds what each record said before we
// wrote over it. Only a record that still says what we wrote is put
// back; one changed since is left and named. It needs the client's
// token again: our copy is destroyed once a connection is finished.
import type { MarketingDnsChange, MarketingHostGrant }
  from "@payroll/contract";
import {
  marketingCfZone, type Cf,
} from "./cloudflare";
import { loadGrant, loadLog, saveGrant } from "./connect-book";
import {
  grantOf, opened, restoreRecord, sealed,
  type CloudflareDeps, type CloudflareInput,
} from "./connect-cloudflare";
import { marketingRevoke } from "./grant";

export type PutBackAnswer =
  | { ok: false; code: string; message: string }
  | { ok: true; restored: string[]; kept: string[]; problems: string[] };

const refuse = (code: string, message: string) =>
  ({ ok: false as const, code, message });

/** The last real change made to each record, oldest name first. */
function made(log: readonly MarketingDnsChange[]): MarketingDnsChange[] {
  const last = new Map<string, MarketingDnsChange>();
  for (const l of [...log].sort((a, b) => a.seq - b.seq)) {
    if (!l.accepted || l.before === undefined) continue;
    if (l.before?.content === l.value) continue;
    last.set(`${l.recordType} ${l.name}`, l);
  }
  return [...last.values()];
}

async function all(d: CloudflareDeps, cf: Cf, zone: string,
  g: MarketingHostGrant, lines: readonly MarketingDnsChange[]) {
  const out = { ok: true as const, restored: [] as string[],
    kept: [] as string[], problems: [] as string[] };
  for (const l of lines) {
    const done = await restoreRecord(d, cf, zone, g, l);
    if (done === "restored") out.restored.push(l.name);
    else if (done === "kept") out.kept.push(l.name);
    else if (done !== "already") out.problems.push(done.problem);
  }
  return out;
}

/** Puts back what connecting the domain changed. */
export async function marketingPutBackCloudflare(d: CloudflareDeps,
  i: CloudflareInput): Promise<PutBackAnswer> {
  const id = `${i.job}-cloudflare`;
  const lines = made(await loadLog(d.env, i.client, id));
  if (lines.length === 0) {
    return refuse("nothing-changed", "No record was changed for this job.");
  }
  const had = await loadGrant(d.env, i.client, id);
  const s = await sealed(d, i, had);
  const token = s && await opened(d, i, s.ref);
  if (!s || !token) return refuse("no-token", "Paste the token into the "
    + "secret field on the job page, not into the chat.");
  const cf: Cf = { http: d.api, token };
  const zone = await marketingCfZone(cf, i.domain.toLowerCase());
  if (!zone.ok) return refuse("token-refused", zone.reason);
  const g = await grantOf(d, i, had, s.ref);
  if (!g) return refuse("not-saved", "The grant could not be recorded.");
  const out = await all(d, cf, zone.value.id, g, lines);
  if (out.problems.length === 0) {
    const { secretRef: _gone, ...ended } = marketingRevoke(g, d.now);
    await saveGrant(d.env, ended as MarketingHostGrant);
    await d.secrets.forget(i.client, s.ref, d.adapter);
  }
  return out;
}
