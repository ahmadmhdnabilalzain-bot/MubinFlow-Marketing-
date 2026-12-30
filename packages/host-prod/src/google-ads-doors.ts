// The Google Ads doors of the ads order, over the host's own parts:
// the client's chosen account among the linked accounts, the campaign
// writer, and the figures and pause read from the same account. Google
// is taken out of Zernio's hands only when the `google-ads` connector is
// on; otherwise every door is as it was.
import { adsRead } from "@payroll/marketing-connect-google";
import { marketingClientLine } from "@payroll/contract";
import {
  ADS_ORDER_STATE, fileMatter, queueClientMessage, relinked, unlinking,
  type AdsAccountsPort,
  type AdsPorts, type AdsRunPort, type AdsState,
} from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { adsFormStore } from "./ads-form";
import { pgRecords } from "./kv";
import { serviceHost } from "./service-host";
import { clientAssets } from "./ads-assets";
import { openGads } from "./google-ads-session";
import { readerOptions, type GadsDeps } from "./google-ads-reader";
import {
  BUILT, googleCampaignPort, gadsStatus, switchGads, type GadsBuiltRecord,
  type GadsPortDeps,
} from "./google-ads-port";

export const gadsOf = (h: ProdHost): GadsDeps | undefined =>
  (h.built.signIn["google-ads"] as { deps?: GadsDeps } | undefined)?.deps;

/** One matter on the team's queue for each thing to say. */
async function tellTeam(d: GadsPortDeps, client: string, mark: string,
  reason: string, at: string) {
  await fileMatter({ records: d.records } as never,
    `${client}/google-ads/${mark}`,
    { seat: "ppc-specialist",
      client, kind: "ads-held", reasons: [reason], at });
}

/** Said when we can no longer stop them. A held line (4wa). */
export const MAY_RUN = marketingClientLine("ads-mend.mayRun").en;

export function gadsPortDeps(h: ProdHost, gads: GadsDeps): GadsPortDeps {
  const rec = pgRecords(h.db, h.time.iso);
  const forms = adsFormStore(h.db, h.time.iso);
  return { gads, records: rec, form: (o) => forms.read(o),
    startDay: async (c, o) => (await rec.get<AdsState>(ADS_ORDER_STATE,
      `${c}/${o}`))?.plan?.startDate,
    today: () => new Date(h.time.ms() + 4 * 36e5).toISOString()
      .slice(0, 10),
    site: async (c) => (await clientAssets(h).business(c)).site };
}

/** A disconnect pauses the campaigns we made, while we still can. One
 * that does not answer paused is counted and put on the owner's list. */
export function wireGoogleAds(h: ProdHost): void {
  const gads = gadsOf(h);
  if (!gads) return;
  const d = gadsPortDeps(h, gads);
  // a campaign past its last day no longer runs
  gads.running = async (client) => (await d.records.list<GadsBuiltRecord>(
    BUILT, `${client}/`)).some((x) => x.value.running
    && x.value.endDate >= d.today());
  gads.orphaned = async (client) => {
    await queueClientMessage({ host: serviceHost(h), records: d.records }, {
      client, key: `google-ads/may-run/${d.today()}`, kind: "stage",
      at: h.time.iso(), en: MAY_RUN, ar: MAY_RUN } as never);
    await tellTeam(d, client, `may-run/${d.today()}`, "Google Ads was "
      + "disconnected with a dead sign-in; a campaign may still run.",
    h.time.iso());
  };
  const env = { records: d.records } as never;
  gads.relinked = (client) => relinked(env, client, "google",
    h.time.iso());
  gads.beforeUnlink = async (client) => {
    let running = 0;
    for (const x of await d.records.list<GadsBuiltRecord>(BUILT,
      `${client}/`)) {
      const id = x.key.split("/").pop()!;
      // only one that is running now is ours to start again later
      if (await gadsStatus(d, client, x.value.order, id) === "live") {
        await unlinking(env, client, x.value.order, id, h.time.iso());
      }
      await switchGads(d, client, x.value.order, id, "PAUSED")
        .catch(async () => {
          running += 1;
          await tellTeam(d, client, `not-paused/${id}`, "A Google Ads "
            + `campaign (${id}) did not answer paused; the client was told `
            + "how to stop it.", h.time.iso());
        });
    }
    return running;
  };
}

function accounts(h: ProdHost, gads: GadsDeps,
  base: AdsAccountsPort): AdsAccountsPort {
  const agency = h.config.vendors.zernio.agencyAccountIds;
  return {
    async linked(client, order) {
      const rest = (await base.linked(client, order))
        .filter((a) => a.platform !== "google");
      const o = await openGads(gads, client);
      const id = o.ok ? o.session.customer : undefined;
      if (!o.ok || !id) return rest;
      return [...rest, { platform: "google", accountId: id,
        adAccountId: id, username: o.record.accountLabelData ?? id,
        owned: !agency.includes(id) }];
    },
    async connectUrl(client, order, platform) {
      if (platform !== "google") {
        return base.connectUrl(client, order, platform);
      }
      return `${new URL(h.config.app!.origin).origin}`
        + "/client/connect/google-ads";
    },
  };
}

/** Figures and the pause are read from the account each campaign was
 * built in, never from the account chosen today. An account the sign-in
 * no longer reaches cannot be read: that is an error, never a zero. */
function run(h: ProdHost, d: GadsPortDeps, base: AdsRunPort): AdsRunPort {
  const days = async (client: string, customer: string | undefined,
    from: string, to: string) => {
    const o = await openGads(d.gads, client);
    if (!o.ok) throw new Error(`google: ${o.message}`);
    const id = customer ?? o.session.customer;
    if (!id) throw new Error("google: no ad account is chosen");
    const unread = async (why: string) => {
      await tellTeam(d, client, `unread/${id}/${d.today()}`, "A running "
        + `Google Ads account (${id}) cannot be read: ${why}`, h.time.iso());
      throw new Error(`google: the account ${id} cannot be read: ${why}`);
    };
    const account = o.session.accounts.find((a) => a.id === id);
    if (!account) return unread("the sign-in no longer reaches it");
    if (account.currency !== "AED") return unread("it is not in dirhams");
    const r = await adsRead(readerOptions(d.gads, o.ref, client, true))
      .daily(client, { customer: id, startDate: from, endDate: to,
        pages: 10 });
    if (!r.ok) return unread(r.message);
    return r.items as { campaignId: string; costMicros: number;
      conversions: number; clicks: number; impressions: number }[];
  };
  const mine = async (client: string, order: string, id: string,
    day: string) => {
    const made = await d.records.get<GadsBuiltRecord>(BUILT,
      `${client}/${id}`);
    if (made?.order !== order) throw new Error("google: not a campaign "
      + "of this order");
    return (await days(client, made.customer, day, day))
      .filter((x) => x.campaignId === id);
  };
  const sum = <T>(xs: T[], f: (x: T) => number) =>
    xs.reduce((a, x) => a + f(x), 0);
  return {
    spend: async (c, o, x, id, day) => {
      if (x !== "google") return base.spend(c, o, x, id, day);
      const rows = await mine(c, o, id, day);
      return { spentAed: sum(rows, (r) => r.costMicros) / 1e6,
        results: sum(rows, (r) => r.conversions) };
    },
    insights: async (c, o, x, id, day) => {
      if (x !== "google") return base.insights!(c, o, x, id, day);
      const rows = await mine(c, o, id, day);
      return { clicks: sum(rows, (r) => r.clicks),
        impressions: sum(rows, (r) => r.impressions) };
    },
    pause: async (c, o, x, id, intent) => x !== "google"
      ? base.pause(c, o, x, id, intent)
      : switchGads(d, c, o, id, "PAUSED"),
    status: async (c, o, x, id) => x !== "google"
      ? base.status?.(c, o, x, id) ?? "unknown"
      : gadsStatus(d, c, o, id),
    totals: async (c, o, x, from, to) => {
      if (x !== "google") return base.totals(c, o, x, from, to);
      const built = (await d.records.list<GadsBuiltRecord>(BUILT, `${c}/`))
        .filter((r) => r.value.order === o && r.value.startDate <= to);
      // before our first campaign's day: the whole account (baseline);
      // from then on only the campaigns of this order
      const mineOnly = built.length > 0;
      const ids = new Set(built.map((r) => r.key.split("/").pop()!));
      const accounts = [...new Set(built.map((r) => r.value.customer))];
      const rows = (await Promise.all((mineOnly ? accounts : [undefined])
        .map((id) => days(c, id, from, to)))).flat()
        .filter((r) => !mineOnly || ids.has(r.campaignId));
      // Google gives no reach for search ads: none is reported
      return { spendAed: sum(rows, (r) => r.costMicros) / 1e6,
        clicks: sum(rows, (r) => r.clicks),
        results: sum(rows, (r) => r.conversions) };
    },
  };
}

/** The order's doors with Google's own where the connector is on. */
export function withGoogleAds(h: ProdHost, ports: Pick<AdsPorts,
  "accounts" | "run" | "writers">) {
  const gads = gadsOf(h);
  if (!gads) return ports;
  const d = gadsPortDeps(h, gads);
  return { accounts: accounts(h, gads, ports.accounts),
    run: run(h, d, ports.run),
    writers: { google: googleCampaignPort(d), ...ports.writers } };
}
