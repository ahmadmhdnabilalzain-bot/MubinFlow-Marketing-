// The eight platforms sold, each from the real form's answers to a
// built, paused campaign: the host's own order machine, form store and
// writers; only the outside network and the word model are stood in.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import {
  doorSession, type ModelSession,
} from "@payroll/marketing-runner";
import type { ProdHost } from "../src/build";
import {
  marketingAdsFormFields, parseMarketingAdsForm,
} from "@payroll/contract";
import {
  ADS_ORDER_STATE, openAdsOrder, recordAdsAct, type AdsState,
} from "@payroll/marketing-worker-service";
import { adsDoorsOf, adsFormStore, buildHost, hostServices } from "../src";
import { viewOver } from "../src/ads-doors";
import { adsMaker } from "../src/ads-maker";
import { clientAssets } from "../src/ads-assets";
import { pgRecords } from "../src/kv";
import { adsOrderJobs } from
  "../../worker-service/src/ads-order";
import { giveAdFiles } from "./ads-files-kit";
import { CLIENT, ENV, FULL, config, freshDb, hand } from "./kit";
import { google, intake, of, res, seen, signIn, threads, ORIGIN, SEARCH }
  from "./threads-google-kit";

type Sent = { url: string; body: Record<string, unknown> };
const FILM = "https://youtu.be/dQw4w9WgXcQ";
const ANSWERS: Record<string, Record<string, string>> = {
  meta: { "meta-page": "yes" }, tiktok: { "tiktok-identity": "yes" },
  google: {}, youtube: { "youtube-film": FILM, "youtube-own": "yes",
    "youtube-site": "https://bakery.example/" },
  snapchat: { "snapchat-profile": "0f8fad5b-d9cb-469f-a165-70867728950e" },
  linkedin: { "linkedin-page": "107655573", "linkedin-admin": "yes" },
  x: { "x-payment": "yes" },
  reddit: { "reddit-pixel": "yes", "reddit-profile": "yes" } };
/** What each platform's create must carry beyond the common fields. */
const OWN: Record<string, object> = {
  meta: { goal: expect.any(String) },
  // TikTok takes the film's address in the picture's field
  tiktok: { imageUrl: expect.stringContaining("https://") },
  youtube: { youtubeVideoId: "dQw4w9WgXcQ",
    logoUrl: expect.stringContaining("https://"),
    bidStrategy: "LOWEST_COST_WITH_BID_CAP" },
  snapchat: { identityId: ANSWERS.snapchat!["snapchat-profile"] },
  linkedin: { organizationId: "107655573" },
  x: {}, reddit: {} };

const posted = (x: string) => {
  const f: Record<string, string> = { goal: "visits", budget: "6000",
    ...ANSWERS[x], [`account-${x}`]: x === "google" ? "" : "1001" };
  const all: Record<string, string[]> = { platform: [x],
    language: ["english"] };
  return marketingAdsFormFields({ get: (k) => f[k] ?? all[k]?.[0] ?? null,
    getAll: (k) => all[k] ?? (f[k] ? [f[k]] : []) });
};

/** A square logo, which YouTube asks for before payment. */
async function giveLogo(h: ProdHost) {
  const dir = mkdtempSync(path.join(tmpdir(), "ad-logo-"));
  const out = path.join(dir, "logo.png");
  execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i",
    "color=c=blue:s=256x256", "-frames:v", "1", out]);
  const put = await h.ports.files.put(CLIENT, { purpose: "logo",
    extension: "png", bytes: new Uint8Array(readFileSync(out)) });
  const held = await h.ports.store.get(CLIENT, "intake", CLIENT);
  if (!put.ok || !held.ok) throw new Error("no logo kept");
  const kept = await h.ports.store.replace(CLIENT, "intake", {
    ...held.record, files: [...held.record.files,
      { purpose: "logo", ref: put.ref }] }, held.version);
  if (!kept.ok) throw new Error(kept.message);
}

/** The model the mail reader asks: a stand-in behind the real door. */
const reader: ModelSession = { run: async (r) => {
  await r.dispatch("reading", { ok: true, lost: false, reason: "" });
  return { reason: "end_turn", costMicros: 0, turns: 1, usage: {} } as never;
} };

async function world(x: string) {
  seen.length = 0;
  vi.stubEnv("MF_JOBS_ROOT", mkdtempSync(path.join(tmpdir(), "ad-jobs-")));
  const sent: Sent[] = [];
  const zernio = async (r: { method: string; url: string;
    body?: string }) => {
    if (r.url.includes("oembed")) {
      return { status: 200, body: { title: "Our bakery" } };
    }
    if (r.method === "GET") {
      return { status: 200, body: { data: [{ id: "1001",
        currency: "AED" }], pagination: { hasMore: false } } };
    }
    sent.push({ url: r.url, body: JSON.parse(r.body!) });
    return { status: 202, body: { id: "j1", status: "succeeded",
      result: { platformCampaignId: "camp-9", platformAdSetId: "set-1" },
      errors: [] } };
  };
  const app = { idSecret: "g-id", secretSecret: "g-secret" };
  const cfg = config({ app: { origin: ORIGIN },
    secrets: { ...FULL.secrets, "g-id": "G_ID", "g-secret": "G_SECRET" },
    connectors: { "google-ads": { on: true, app } } } as never);
  const r = await buildHost(cfg, { db: await freshDb(),
    env: { ...ENV, G_ID: "app-id-000001", G_SECRET: "app-secret-0001" },
    now: hand(), migrate: true,
    session: doorSession(reader, { estimateUsd: 0.12 }),
    http: { threads, "google-ads": google } } as never);
  if (!r.ok) throw new Error(r.message);
  const h = r.host;
  Object.assign(h.config.vendors.zernio, { on: true, live: true,
    keySecret: "k" });
  const open = h.vault.open.bind(h.vault);
  vi.spyOn(h.vault, "open").mockImplementation(async (n) =>
    n === "k" ? "test-key" as never : open(n!));
  const at = h.time.iso();
  await h.ports.store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0012", strict: false, createdAt: at });
  await h.ports.store.create(CLIENT, "signup-account", { client: CLIENT,
    business: "Demo Bakery", email: "o@demo.example",
    mobile: "+971500000000", createdAt: at });
  await hostServices(h).signup();
  await giveAdFiles(h, CLIENT);
  if (x === "youtube") await giveLogo(h);
  const held = await h.ports.store.get(CLIENT, "intake", CLIENT);
  if (!held.ok) await intake(h);
  const rec = pgRecords(h.db, h.time.iso);
  await rec.put("ads-profile", CLIENT, "profile-1");
  if (x === "google") {
    await (await signIn(h, "google-ads")).done();
    await of(h, "google-ads").choose!(h.capabilities.link, CLIENT,
      "2222222222");
  }
  return { h, rec, sent, http: zernio };
}

describe("the eight platforms sold", () => {
  it.each(Object.keys(ANSWERS))("%s: form to a paused campaign",
    async (x) => {
      const { h, rec, sent, http } = await world(x);
      const forms = adsFormStore(h.db, h.time.iso);
      const form = posted(x);
      expect(parseMarketingAdsForm(form)).toMatchObject({ ok: true });
      expect(await forms.save(CLIENT, "o1", form)).toMatchObject({
        ok: true });
      const ask = async () => JSON.stringify({ ads: [{ platform: x,
        en: "Fresh bread daily", ar: "",
        ...(x === "google" ? SEARCH : {}) }] });
      const ads = await adsDoorsOf(h, { http: http as never,
        maySpend: async () => ({ ok: true }),
        ask: async () => '{"cpcAed": 1, "reason": "small budget"}',
        read: async () => '{"verdict":"clear","why":"plain"}',
        run: { spend: async () => ({ spentAed: 0, results: 0 }),
          pause: async () => {}, totals: async () => ({ spendAed: 0,
            reach: 0, clicks: 0, results: 0 }) },
        accounts: { connectUrl: async () => "https://link.example",
          linked: async () => x === "google" ? [] : [{ platform: x as never,
            accountId: "conn-1", adAccountId: "1001", username: "bakery",
            owned: true }] },
        creatives: adsMaker({ ask, form: (o) => forms.read(o),
          brief: async () => ({ business: "Demo Bakery", sector: "bakery",
            goals: "visits", tone: "warm" }),
          media: clientAssets(h).media }) });
      const env = ads.env();
      await openAdsOrder(env, { client: CLIENT, order: "o1",
        at: h.time.iso(), event: { id: "evt-1" } });
      const tick = () => adsOrderJobs(env, ads.ports, CLIENT, h.time.iso());
      const first = await tick();
      const state = async () => (await rec.get<AdsState>(ADS_ORDER_STATE,
        `${CLIENT}/o1`))!;
      const s1 = await state();
      expect(s1?.plan, JSON.stringify([first, s1?.held])).toBeDefined();
      const plan = s1.plan!;
      const view = (await viewOver(rec as never, CLIENT, "o1", plan.id))!;
      expect(view.creatives, JSON.stringify([first, (await state()).held]))
        .toHaveLength(1);
      await recordAdsAct(rec as never, CLIENT, "o1", { id: "a1",
        at: h.time.iso(), by: "Noor", signedInAs: CLIENT,
        kind: "approve-creative", creative: view.creatives[0]!.id,
        shown: view.creatives[0]!.mark });
      let ran = await tick();
      // a regulated business (none is known to be otherwise): a person
      // of the team releases the words before anything is sent
      for (const m of await rec.list<{ kind: string; at: string }>(
        "senior-queue", `${CLIENT}/o1/ads-release/`)) {
        await rec.put("senior-queue-work", m.key, { of: m.value.at,
          done: { at: h.time.iso(), by: "Team" } });
        ran = await tick();
      }
      expect((await state()).built[x as "meta"],
        JSON.stringify([ran, (await state()).held]))
        .toMatchObject({ status: "paused" });
      if (x === "google") {
        const made = seen.find((c) => c.url.endsWith(":mutate"))!;
        expect(made.url).toContain("/customers/2222222222/");
        expect(made.body).toContain('"status":"PAUSED"');
        return;
      }
      const made = sent[0]!;
      expect(made.url).toContain(x === "youtube" ? "/youtube-ads" : "/ads");
      expect(made.body).toMatchObject({ budgetAmount: expect.any(Number),
        countries: ["AE"], ...OWN[x] });
      if (x !== "youtube") {
        expect(made.body.campaignStatus).toBe("PAUSED");
      }
      // nothing is switched on: the money is not approved
      expect(sent.filter((s) => s.url.endsWith("/status-changes")))
        .toEqual([]);
    });
  it.each(["pinterest", "microsoft"])("refuses %s at the form", (x) => {
    expect(parseMarketingAdsForm(posted(x))).toMatchObject({ ok: false,
      why: expect.stringContaining("platforms.0.platform") });
  });
});
