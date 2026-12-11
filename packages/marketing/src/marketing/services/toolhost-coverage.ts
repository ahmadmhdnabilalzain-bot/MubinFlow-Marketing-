// What the survey makes the host hold true (LEDGER 4bl). An assessment
// states "read N of M pages" for each kind, and the numbers must be the
// host's own; an assessment or a brief never says no account is known
// while the client's own site links one; the social assessment covers
// every profile the site links.
import {
  marketingAddressKey, marketingSaysNoAccount,
  type MarketingArtifactSubmitInput, type MarketingLinkedAccount,
} from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import { marketingPageAddress } from "./survey-map";
import { marketingToolNo, type MarketingToolEnv } from "./toolhost-types";

type Row = { kind: string; read: number; of: number };

/** Pages of each kind the task itself looked at with `site_look` and the
 * host's cheap read did not hold: they add to the reads a run counts. */
async function looked(env: MarketingToolEnv, tx: MarketingStoreOps) {
  const { client } = env.run;
  const l = await tx.list(client, "site-look", (x) =>
    x.task === env.run.task.id && x.whose === "client");
  const pages = await tx.list(client, "site-page");
  const reads = await tx.list(client, "site-reading");
  const held = new Set((reads.ok ? reads.records : []).map((r) =>
    marketingAddressKey(r.record.address)));
  const kind = new Map((pages.ok ? pages.records : []).map((p) =>
    [marketingAddressKey(p.record.address), p.record.kind]));
  const seen = new Set<string>();
  const out = new Map<string, number>();
  for (const x of l.ok ? l.records : []) {
    const k = marketingAddressKey(marketingPageAddress(x.record.address));
    const kd = kind.get(k);
    if (kd === undefined || held.has(k) || seen.has(k)) continue;
    seen.add(k);
    out.set(kd, (out.get(kd) ?? 0) + 1);
  }
  return out;
}

/** The refusal for an assessment whose `coverage` is not the host's. */
export async function marketingCoverageCheck(env: MarketingToolEnv,
  tx: MarketingStoreOps, i: MarketingArtifactSubmitInput) {
  if (!i.document.envelope.artifact.startsWith("assessment-")) return null;
  const sv = await tx.get(env.run.client, "site-survey", env.run.client);
  const rows = (i.document.body as { coverage?: Row[] }).coverage;
  if (!sv.ok) {
    return rows === undefined || rows.length === 0 ? null
      : marketingToolNo("not-ready", "no survey of the client's site is "
        + "held, so no coverage is the host's: leave `coverage` out and "
        + "write what is not seen under `notAssessed`");
  }
  if (rows === undefined) {
    return marketingToolNo("not-ready", "state `coverage`: read N of M "
      + "pages for each kind, as `site_survey` (coverage) gives them");
  }
  const extra = await looked(env, tx);
  for (const k of sv.record.byKind) {
    const got = rows.find((r) => r.kind === k.kind);
    const most = k.read + (extra.get(k.kind) ?? 0);
    if (got === undefined || got.of !== k.of || got.read < k.read
      || got.read > most) {
      return marketingToolNo("not-ready", `coverage of ${k.kind} pages `
        + `is "read ${k.read} of ${k.of}" by the host`
        + (most > k.read ? ` (up to ${most} with your own looks)` : "")
        + `, not "${got ? `read ${got.read} of ${got.of}` : "absent"}"`);
    }
  }
  const stray = rows.find((r) => !sv.record.byKind.some((k) =>
    k.kind === r.kind));
  return stray === undefined ? null : marketingToolNo("not-ready",
    `coverage names ${stray.kind} pages, and the site has none`);
}

const bare = (a: string) => a.toLowerCase().replace(/^https?:\/\/(www\.)?/,
  "").replace(/\/+$/, "");

/** Whether a text names a linked profile: by address, or by platform
 * and handle. */
function names(text: string, a: MarketingLinkedAccount): boolean {
  const t = text.toLowerCase();
  return t.includes(bare(a.address)) || (a.handle !== null
    && t.includes(a.handle) && t.includes(a.platform));
}

/** The refusal for an assessment or a brief that says no account is
 * known while the site links one, and for a social assessment that
 * leaves a linked profile out. */
export async function marketingAccountsCheck(env: MarketingToolEnv,
  tx: MarketingStoreOps, i: MarketingArtifactSubmitInput) {
  const art = i.document.envelope.artifact;
  if (!art.startsWith("assessment-") && art !== "client-brief") return null;
  const l = await tx.list(env.run.client, "linked-account", (a) =>
    a.kind === "social" && a.standing !== "set-aside");
  const accounts = l.ok ? l.records.map((r) => r.record) : [];
  if (accounts.length === 0) return null;
  const text = JSON.stringify(i.document.body);
  if (marketingSaysNoAccount(text)) {
    return marketingToolNo("not-ready", `the client's own site links `
      + `${accounts.length} profile(s), such as ${accounts[0]!.address}`
      + ` (found on ${accounts[0]!.foundOn}): do not write that no `
      + "account is known; read them with `site_survey` (accounts, "
      + "profile)");
  }
  const out = art === "assessment-social"
    ? accounts.find((a) => !names(text, a)) : undefined;
  if (out !== undefined) {
    return marketingToolNo("not-ready", `the social assessment leaves `
      + `out the profile ${out.address} that the site links: cover `
      + "every linked profile");
  }
  return unlookedNotAssessed(art, i, accounts);
}

type Rows = { what?: string; area?: string; why?: string;
  wouldLetItBe?: string }[];

/** "Not assessed" comes last (LEDGER 4ec): a linked profile written
 * under `notAssessed` with no look at it in `looked` is refused. The
 * order is public figures (`public_read`), then one glance at the
 * profile (`web_capture` glance), then what neither gives. */
function unlookedNotAssessed(art: string, i: MarketingArtifactSubmitInput,
  accounts: MarketingLinkedAccount[]) {
  if (!art.startsWith("assessment-")) return null;
  const b = i.document.body as { notAssessed?: Rows;
    looked?: { where?: string }[] };
  const seen = (a: MarketingLinkedAccount) => (b.looked ?? []).some((l) =>
    bare(l.where ?? "").startsWith(bare(a.address)));
  for (const n of b.notAssessed ?? []) {
    const row = JSON.stringify(n);
    const a = accounts.find((x) => !seen(x)
      && (names(row, x) || n.area?.toLowerCase() === x.platform));
    if (a !== undefined) {
      return marketingToolNo("not-ready", `${a.address} is linked by the `
        + "site and was not looked at: before \"not assessed\" read its "
        + "public figures with `public_read` where a key is set, then "
        + "take one glance at it with `web_capture` (glance) and add a "
        + "`looked` row (how: glance) of what it showed, a sign-in wall "
        + "included; write \"not assessed\" only for what neither gave");
    }
  }
  return null;
}
