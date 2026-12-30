// The real doors of the scheduling order (LEDGER 5di), made over the
// service's own records and the social content order's. Nothing here
// reaches a network: the Zernio key is read from the secret the config
// names, a send that would spend or post is refused while `live` is
// off, and the queue, the spend rule and the social order are doors the
// host hands in. Tests stand in for each door.
import { withOrderLock } from "./order-lock";
import { scheduleLock } from "./schedule-core";
import { createHash } from "node:crypto";
import {
  canonPlatform, contentFingerprint, createZernio, diskFile, fetchHttp,
  mediaFault,
  mediaNeedFault,
  sendsAiLabel, totalOf, zernioPlatform, type MediaFile,
  type CampaignApproval, type CampaignPlan, type Http, type Objective,
} from "@payroll/marketing-connect-zernio";
import { marketingAgreedPlatforms } from "@payroll/marketing/marketing";
import type { NewUnit } from "@payroll/marketing-queue";
import type { ServiceRecords } from "./records";
import type {
  ContentPiece, Money, ScheduleConfig, SchedulePorts,
} from "./schedule-order";
import type { SentPost } from "./schedule-core";
import { rulesOf } from "./silence";
import type { UnitGate } from "./spend-gate";
import type { ServicePorts } from "./types";
import type { SocialRecord } from "./social-order-types";
import { slotOn } from "./social-calendar";

export const ORDERS = "schedule-order-config";

/** The platforms the client ticked, with their handles, as the social
 * content order's form keeps them (host-prod/src/social-form.ts). */
export const FORM = "social-form";
export type FormPlatforms = { platforms: { platform: string;
  handle: string }[] };
const bare = (h: string) => h.trim().replace(/^@/, "").toLowerCase();

/** The platforms a link may be asked for: those of the client's yes to
 * a paid content order (the sign-in gates' own rule). None when the
 * order is not paid or the client's records cannot be read. */
async function agreed(d: ScheduleDoors, client: string, order: string,
  form: FormPlatforms | undefined): Promise<string[]> {
  const store = d.ports?.store;
  const paid = await store?.get(client, "signup-order", order);
  if (!store || !paid?.ok || paid.record.state !== "paid") return [];
  return (await marketingAgreedPlatforms(store, client, "organic-social",
    order, async () => form)).map(canonPlatform);
}
const PLANS = "schedule-campaign";
const APPROVALS = "schedule-campaign-approval";

/** The record of one scheduling order, written when it is paid. */
export type ScheduleOrderRecord = { profileId?: string;
  campaign: boolean; periodStart: string; periodDays: number;
  /** The social content order whose approved pieces are scheduled. */
  contentOrder: string; closed?: boolean;
  campaignBudget?: { dailyAed: number; days: number; sendsTo: string;
    objective: Objective } };

/** What the host's configuration says; names of secrets, never values. */
export type ScheduleSettings = { agencyAccountIds: string[];
  zernio: { keySecret: string; redirectUrl: string;
    /** Off: nothing that posts or spends is sent. */ live: boolean } };

/** The doors the host hands in. */
export interface ScheduleDoors {
  records: ServiceRecords; settings: ScheduleSettings;
  secrets: { get(name: string): Promise<string | undefined> };
  /** The social order's own facts (who must release a piece). */
  socialFacts(client: string, order: string): Promise<{ regulated: boolean }>;
  /** The run budget's own gate: `spendGates(store, now).unit`. The
   * queue worker asks the same one before a unit that spends. */
  maySpend: UnitGate;
  /** The client's settings, where the silence window they chose is. */
  ports?: ServicePorts;
  /** Told of each send that succeeded (the store's `post` record). */
  posted?(x: SentPost): Promise<void>;
  enqueue(u: NewUnit): Promise<unknown>;
  /** The bytes of a file of the content order, by its name; null when
   * it cannot be read. Absent: no piece with files can be sent. */
  /** `theirs`: the SHA-256 of each file the client attached. */
  files?: { theirs?(client: string, order: string): Promise<string[]>;
    read(client: string, order: string, name: string):
    Promise<Uint8Array | null>;
    /** The local path of the file, so a film is sent from disk in
     * pieces and never held whole; when given, it is used for a film. */
    path?(client: string, order: string, name: string):
    Promise<string | null> };
  http?: Http; now(): string;
}

/** The platforms the gate knows by our name. */
const PLATFORMS = new Set(["instagram", "facebook", "threads", "tiktok",
  "youtube", "snapchat", "google-business-profile", "linkedin", "x",
  "pinterest", "whatsapp-channel"]);
const TYPES: Record<string, string> = { jpg: "image/jpeg",
  jpeg: "image/jpeg", png: "image/png", webp: "image/webp",
  gif: "image/gif", mp4: "video/mp4", mov: "video/quicktime",
  webm: "video/webm" };

/** The files of a piece, read by the door, and why they cannot go. */
async function mediaOf(d: ScheduleDoors, client: string, order: string,
  platform: string, names: readonly string[]):
  Promise<{ media: MediaFile[]; fault?: string }> {
  const media: MediaFile[] = [];
  for (const name of names) {
    const type = TYPES[name.split(".").pop()?.toLowerCase() ?? ""];
    const at = type?.startsWith("video/")
      ? await d.files?.path?.(client, order, name) : null;
    const bytes = type && !at ? await d.files?.read(client, order, name)
      : null;
    if (!type || !(bytes || at)) return { media, fault: `${name}: the file `
      + "is not there or its type is not known" };
    media.push(at ? await diskFile(at, name, type)
      : { name, contentType: type, bytes: bytes! });
  }
  const f = media.map((m) => mediaFault(platform, m)).find(Boolean)
    ?? mediaNeedFault(platform, media);
  return { media, ...(f ? { fault: f } : {}) };
}

const sha = (v: unknown) => createHash("sha256").update(JSON.stringify(v))
  .digest("hex").slice(0, 32);
const keyOf = (c: string, o: string) => `${c}/${o}`;
const recOf = (d: ScheduleDoors, c: string, o: string) =>
  d.records.get<ScheduleOrderRecord>(ORDERS, keyOf(c, o));

/** Refuses what posts or spends while the config's `live` is off. */
export function guarded(http: Http, live: boolean): Http {
  return async (r) => {
    if (!live && r.method !== "GET") {
      throw new Error("live posting is off: nothing was sent");
    }
    return http(r);
  };
}

/** The campaign the agency proposed, kept so it stays the same one. */
async function plan(d: ScheduleDoors, client: string, order: string,
  rec: ScheduleOrderRecord, ad: string, post: string):
  Promise<CampaignPlan | undefined> {
  const b = rec.campaignBudget;
  if (!b) return undefined;
  const id = `${order}-c1`;
  const key = `${keyOf(client, order)}/${id}`;
  const was = await d.records.get<CampaignPlan>(PLANS, key);
  if (was) return was;
  const next = new Date(Date.parse(d.now()) + 864e5).toISOString()
    .slice(0, 10);
  const p: CampaignPlan = { id, adAccountId: ad, objective: b.objective,
    postId: post, dailyAed: b.dailyAed, days: b.days, startDate: next,
    sendsTo: b.sendsTo };
  await d.records.put(PLANS, key, p);
  return p;
}

/** The client signs in and approves the proposed campaign: the one way
 * a budget is approved. The app calls it with the signed-in client. */
export async function approveCampaign(records: ServiceRecords, a: {
  client: string; order: string; campaign: string; by: string;
  signedInAs: string; at: string }):
  Promise<{ ok: true } | { ok: false; why: string }> {
  return withOrderLock(records, scheduleLock(a.client, a.order),
    () => approve(records, a));
}

async function approve(records: ServiceRecords,
  a: Parameters<typeof approveCampaign>[1]):
  Promise<{ ok: true } | { ok: false; why: string }> {
  if (a.signedInAs !== a.client) return { ok: false,
    why: "another client is signed in" };
  if (!a.by.trim()) return { ok: false, why: "no name given" };
  const key = `${keyOf(a.client, a.order)}/${a.campaign}`;
  const p = await records.get<CampaignPlan>(PLANS, key);
  if (!p) return { ok: false, why: "no such campaign was proposed" };
  if (await records.get(APPROVALS, key)) return { ok: false,
    why: "it is approved already" };
  const v: CampaignApproval = { campaignId: p.id, adAccountId: p.adAccountId,
    dailyAed: p.dailyAed, totalAed: totalOf(p), by: a.by.trim(), at: a.at,
    how: "client-signed-in" };
  await records.put(APPROVALS, key, v);
  return { ok: true };
}

/** What of a piece is posted: a video is its film alone; its cover
 * and other files are part of the delivery, not of the post. */
const posted = (p: SocialRecord["pieces"][number]): string[] =>
  p.film?.file && p.files.includes(p.film.file) ? [p.film.file] : p.files;

/** The pieces of the content order, as the gate and the calendar read
 * them. Approval is the social order's own record of it (never made
 * here); only a piece the client has been shown is offered. */
async function content(d: ScheduleDoors, rec: ScheduleOrderRecord,
  client: string): Promise<ContentPiece[]> {
  const sr = await d.records.get<SocialRecord>("social-order",
    keyOf(client, rec.contentOrder));
  if (!sr) return [];
  const { regulated } = await d.socialFacts(client, rec.contentOrder);
  const out: ContentPiece[] = [];
  const theirs = await d.files?.theirs?.(client, rec.contentOrder) ?? [];
  for (const [i, p] of sr.pieces.entries()) {
    if (!(p.status === "waiting" || p.status === "approved")
      || p.shownAt === undefined || !PLATFORMS.has(p.platform)) continue;
    const names = posted(p);
    const { media, fault } = await mediaOf(d, client, rec.contentOrder,
      p.platform, names);
    const tags = p.hashtags?.length ? `\n\n${p.hashtags.join(" ")}` : "";
    const words = [p.caption.en, p.caption.ar].filter(Boolean);
    const caption = `${words.join("\n\n")}${tags}`;
    const fingerprint = fault && media.length < names.length
      ? sha([p.caption, p.files]) : contentFingerprint(caption, media);
    const page = `/client/month/${rec.contentOrder}`;
    out.push({ page, theirs, contentOrder: rec.contentOrder,
      id: p.id, platform: p.platform as ContentPiece["platform"],
      caption, fingerprint, shownAt: p.shownAt, regulated, aiMade: true,
      // one on file with a day and no time is read by that day
      ...(p.publishAt ? { publishAt: p.publishAt } : p.day
        ? { publishAt: slotOn(p, i, sr.best).publishAt } : {}),
      aiLabelSet: sendsAiLabel(p.platform), media,
      ...(fault ? { mediaFault: fault } : {}),
      approval: p.approvedBy === "client"
        ? { how: "client-signed-in", at: p.shownAt, fingerprint }
        : p.approvedBy === "silence" ? { how: "silence",
          at: p.approvedAt ?? d.now(), fingerprint } : undefined });
  }
  return out;
}

/** The ports of the order over the doors. Fails at once when the key's
 * secret is not stored; the host then leaves `scheduleOrders` unset. */
export async function schedulePorts(d: ScheduleDoors): Promise<SchedulePorts> {
  const key = await d.secrets.get(d.settings.zernio.keySecret);
  if (!key) throw new Error(`the secret ${d.settings.zernio.keySecret} `
    + "is not stored: the scheduling order does not start");
  const zernio = createZernio({ apiKey: key, now: d.now, http: guarded(d.http
    ?? fetchHttp, d.settings.zernio.live) });
  const need = async (c: string, o: string) => {
    const r = await recOf(d, c, o);
    if (!r) throw new Error(`no scheduling order ${o} for ${c}`);
    return r;
  };
  /** The client's profile at Zernio, made once and kept on the order. */
  const profile = async (c: string, o: string) => {
    const r = await need(c, o);
    if (r.profileId) return r.profileId;
    const id = await zernio.createProfile({ name: c, externalId: `${c}/${o}` });
    await d.records.put(ORDERS, keyOf(c, o), { ...r, profileId: id });
    return id;
  };
  return { zernio,
    orders: async (client) => (await d.records.list<ScheduleOrderRecord>(
      ORDERS)).filter((x) => x.key.startsWith(`${client}/`)
      && !x.value.closed).map((x) => x.key.slice(client.length + 1)),
    config: async (client, order): Promise<ScheduleConfig> => {
      const r = await need(client, order);
      const rules = await rulesOf(d.records, client, d.ports);
      const sr = await d.records.get<SocialRecord>("social-order",
        keyOf(client, r.contentOrder));
      const shut = r.closed === true || sr?.closed === true;
      const form = await d.records.get<FormPlatforms>(FORM,
        keyOf(client, r.contentOrder));
      const platforms = await agreed(d, client, r.contentOrder, form);
      const chosen = (form?.platforms ?? []).map((x) => ({
        platform: canonPlatform(x.platform), handle: bare(x.handle) }))
        .filter((x) => platforms.includes(x.platform));
      return { profileId: await profile(client, order),
        platforms,
        handles: Object.fromEntries(chosen.map((x) => [x.platform,
          x.handle])),
        campaign: r.campaign, periodStart: r.periodStart,
        periodDays: r.periodDays, silenceHours: rules.silenceHours,
        agencyAccountIds: d.settings.agencyAccountIds,
        ...(shut ? { closed: true } : {}),
        ...(form ? {} : { noForm: true }) };
    },
    content: async (client, order) => content(d, await need(client, order),
      client),
    connectUrl: async (client, order, platform) => zernio.connect({
      platform: zernioPlatform(platform),
      profileId: await profile(client, order),
      redirectUrl: d.settings.zernio.redirectUrl }),
    enqueue: async (u) => { await d.enqueue(u); },
    proposeCampaign: async (client, order, linked, posted) => {
      const ad = linked.find((a) => a.ads);
      return ad && posted[0] ? plan(d, client, order,
        await need(client, order), ad.accountId, posted[0]) : undefined;
    },
    campaignApproval: (client, order, campaign) => d.records.get<
      CampaignApproval>(APPROVALS, `${keyOf(client, order)}/${campaign}`),
    maySpend: async (client) => d.maySpend({ client }),
    ...(d.posted ? { posted: d.posted } : {}) };
}
