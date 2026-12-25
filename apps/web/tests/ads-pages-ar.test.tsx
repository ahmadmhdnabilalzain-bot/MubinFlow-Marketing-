// The ads pages in English and in Arabic (LEDGER 4rh, 4wa): the plan
// page, the Google Ads connect pages and the figures page are rendered
// with the real records code and each of their held lines. A missing
// key fails, and so does English on the Arabic page that is not a
// pinned held line.
import { prerender } from "react-dom/static";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { marketingClientLine } from "@payroll/contract";
import {
  adsPreviewOver, ADS_ORDER_STATE, type AdsState,
} from "@payroll/marketing-worker-service";
import held from "../../../org/client-arabic/held.json";
import list from "../../../org/client-arabic/held-list.json";
import { causeViewOver }
  from "../../../packages/host-prod/src/ads-cause";
import { viewOver } from "../../../packages/host-prod/src/ads-doors";
import { at, C, ORDER, own, rig } from
  "../../../packages/worker-service/tests/ads-kit";
import { monthFigures } from "../src/server/ads-figures-node";

const now = vi.hoisted(() => ({ lang: "en" as "en" | "ar",
  unread: false, months: [] as unknown[] }));
// the platforms' group has its Arabic and no gate record yet: read as
// gated, as the other client screens' Arabic test does
vi.mock("../../../org/client-arabic/gated.json", async (orig) => {
  const o = (await orig()) as { default: { gated: string[] } };
  return { default: { ...o.default,
    gated: [...o.default.gated, "platforms"] } };
});
vi.mock("next-intl/server", async () => {
  const msgs = { en: (await import("../src/messages/en.json")).default,
    ar: (await import("../src/messages/ar.json")).default };
  const dig = (o: unknown, p: string): unknown => p.split(".").reduce<
    unknown>((a, k) => (a as Record<string, unknown> | undefined)?.[k], o);
  return { getLocale: async () => now.lang,
    getTranslations: async (ns: string) => {
      const t = (k: string, v: Record<string, unknown> = {}) => {
        const s = dig(msgs[now.lang], `${ns}.${k}`);
        return typeof s === "string" ? s.replace(/\{(\w+)[^}]*\}/g,
          (_m, n: string) => String(v[n] ?? "")) : `missing:${ns}.${k}`;
      };
      t.has = (k: string) =>
        typeof dig(msgs[now.lang], `${ns}.${k}`) === "string";
      return t;
    } };
});
vi.mock("../src/server/seat", () => ({ requireClientPerson: async () =>
  ({ client: "demo-bakery", signer: { name: "Noor",
    role: "client-owner" } }) }));
vi.mock("../src/components/client/word-guard", () => ({
  WordGuard: ({ children }: { children: unknown }) => children }));
const world = vi.hoisted(() => ({ view: undefined as unknown,
  causes: undefined as unknown }));
vi.mock("../src/app/ads-preview/[order]/[plan]/door", () => ({
  adsDoor: async () => ({ view: async () => world.view,
    causes: async () => world.causes }) }));
vi.mock("../src/server/host", () => ({ kit: async () => ({ connect: {
  why: () => null, unnamed: () => false, gads: { view: async () => ({
    ok: true, unread: now.unread, customer: "1", accounts: [{ id: "1",
      name: "Demo Bakery", currency: "AED" }] }) } } }) }));
vi.mock("../src/server/data/mine-setup", () => ({ setupOf: async () =>
  ({ ok: true, value: { links: [], connections: [] } }) }));
vi.mock("../src/app/client/actions", () => ({
  disconnectPlatform: async () => undefined }));
vi.mock("../src/server/ads-figures", () => ({
  adsFiguresFor: async () => ({ ok: true, value: now.months }) }));

const PLAN = `${ORDER}-plan1`;
const FILM = "https://youtu.be/dQw4w9WgXcQ";
const q = <T,>(v: T) => Promise.resolve(v);

/** The plan page's records as the real code keeps them. */
beforeAll(async () => {
  const r = rig();
  r.ports.preview = adsPreviewOver(r.e as never, undefined, () => at(0));
  r.st.linked = [own("meta"), own("tiktok")];
  await r.pay();
  await r.tick(at(0));
  const key = `${C}/${ORDER}`;
  const s = (await r.records.get<AdsState>(ADS_ORDER_STATE, key))!;
  const [first, second] = Object.values(s.creatives);
  first!.creative.search = { keywords: ["خبز"], headlines: ["خبز"],
    descriptions: ["خبز"] };
  first!.creative.media = { kind: "image", file: "a.png" };
  first!.creative.film = FILM;
  first!.creative.filmTitle = "Our bakery at dawn";
  first!.creative.site = "https://bakery.example/menu";
  second!.status = "rewriting";
  await r.records.put(ADS_ORDER_STATE, key, s);
  await r.records.put("ads-crisis", key, { alarms: [{ key: "a/meta",
    subject: "meta", level: 1, raisedAt: at(0), answerBy: at(1),
    figures: "", routeToAccountManager: false }], paused: { meta: {
    at: at(0), alarm: "a/meta" } }, pending: [], lifted: {},
  seenLifts: [], log: [], held: [] });
  world.view = await viewOver(r.records as never, C, ORDER, PLAN);
  // a joined door, so the cause card is on the page and checked too
  world.causes = await causeViewOver(r.records as never, at(1), C, ORDER,
    { meta: {} as never });
});

const report = (order: string, missing: string[]) => monthFigures({
  client: C, order, from: "2027-01-02", to: "2027-01-31", spentAed: 1500,
  approvedAed: 3000, pausedAt: [], madeAt: at(0),
  before: { from: "", to: "" }, rows: ["meta", "tiktok"].map((x) => ({
    platform: x as never, before: null, change: {} as never,
    now: { spendAed: 1500, clicks: 1, results: 1 },
    ...(missing.includes(x) ? { missing: true as const } : {}) })) },
undefined);

const preview = async (query: Record<string, string>) => {
  const { default: P } = await import(
    "../src/app/ads-preview/[order]/[plan]/page");
  return P({ params: q({ order: ORDER, plan: PLAN }),
    searchParams: q(query) });
};
const connect = async (e: string) => {
  const { default: P } = await import(
    "../src/app/client/connect/[id]/page");
  return P({ params: q({ id: "google-ads" }), searchParams: q({ e }) });
};
const account = async (query: Record<string, string>, unread = false) => {
  now.unread = unread;
  const { default: P } = await import(
    "../src/app/client/connect/google-ads-account/page");
  return P({ searchParams: q(query) });
};
const figures = async () => {
  now.months = [report("o1", []), report("o2", ["meta"]),
    report("o3", ["meta", "tiktok"])];
  const { default: P } = await import(
    "../src/app/client/ads-figures/page");
  return P();
};

const SCREENS: [string, () => Promise<unknown>][] = [
  ["plan", () => preview({})], ["plan ad", () => preview({ r: "ad" })],
  ["plan edited", () => preview({ r: "edited" })],
  ...["claim", "length", "made", "busy", "other"].map((why) =>
    [`plan edit ${why}`, () => preview({ e: "edit", why })] as
      [string, () => Promise<unknown>]),
  ...["changing", "changed", "made", "other"].map((e) =>
    [`plan ${e}`, () => preview({ e })] as
      [string, () => Promise<unknown>]),
  ["connect pause", () => connect("pause")],
  ["connect unlink", () => connect("unlink")],
  ...["running", "zone", "currency", "account", "x"].map((e) =>
    [`account ${e}`, () => account({ e })] as
      [string, () => Promise<unknown>]),
  ["account unread", () => account({ r: "1" }, true)],
  ["figures", figures],
];

// the client's own words and the platforms' own names
const DATA = ["Fresh bread every morning.", "Demo Bakery", "Google Ads",
  "Facebook", "Instagram", "TikTok", "Meta", "Google", "MubinFlow", "AED",
  FILM, "Our bakery at dawn", "https://bakery.example/menu"];
// only pinned held lines are let through; the page's own must all show
const PINNED = list.keys.filter((k) => k.startsWith("ads-"));
const OWN = PINNED.filter((k) => k.startsWith("ads-app."));
const words = (k: string) => (held.lines as unknown as Record<string,
  Record<string, string[]>>)[k.split(".")[0]!]![k.split(".")[1]!]!.join("");
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** A held line as it shows, whatever fills its slots. */
const shape = (k: string) => new RegExp(words(k).split(/\{\w+\}/)
  .map(esc).join("[^<>]*?"), "g");
const plain = (html: string) => html
  .replace(/<(script|style)[\s\S]*?<\/\1>/g, " ")
  // the ad's own English words are shown as English
  .replace(/<(p|textarea)[^>]*(lang="en"|name="en")[^>]*>[^<]*<\/\1>/g, " ")
  .replace(/<[^>]*>/g, " ").replace(/&#x27;|&#39;/g, "'")
  .replace(/&amp;/g, "&").replace(/&quot;/g, '"');
const seen = { en: new Set<string>(), ar: new Set<string>() };

async function text(lang: "en" | "ar", screen: () => Promise<unknown>) {
  now.lang = lang;
  const { prelude } = await prerender(await screen() as never);
  return plain(await new Response(prelude).text());
}

describe("the ads pages in English and Arabic", () => {
  it.each(SCREENS)("%s", async (_name, screen) => {
    for (const lang of ["en", "ar"] as const) {
      let t = await text(lang, screen);
      expect(t).not.toMatch(/missing:|\{\w+\}|ads-app\./);
      for (const k of [...PINNED].sort((a, b) =>
        words(b).length - words(a).length)) {
        if (shape(k).test(t)) seen[lang].add(k);
        t = t.replace(shape(k), " ");
      }
      if (lang === "en") continue;
      for (const d of DATA) t = t.split(d).join(" ");
      expect(t.match(/[A-Za-z]{2,}[^\u0600-\u06FF]{0,40}/g) ?? [])
        .toEqual([]);
    }
  });
  it("showed every held ads line, in both languages", () => {
    for (const lang of ["en", "ar"] as const) {
      expect([...seen[lang]].filter((k) => k.startsWith("ads-app."))
        .sort()).toEqual([...OWN].sort());
      expect(seen[lang]).toContain("ads-crisis.liftTitle");
    }
  });
  it("says nothing of watched comments with no door joined", async () => {
    const joined = world.causes as { watched: string[] };
    now.lang = "en";
    expect(await text("en", () => preview({})))
      .toContain("Something people may be commenting about");
    world.causes = { ...joined, watched: [] };
    const bare = await text("en", () => preview({}));
    world.causes = joined;
    expect(bare).not.toContain("Something people may be commenting about");
  });
  it("shows the film's title and the address the ad leads to",
    async () => {
      now.lang = "en";
      const { prelude } = await prerender(await preview({}) as never);
      const html = await new Response(prelude).text();
      expect(html).toContain("Our bakery at dawn");
      expect(html).toContain('href="https://bakery.example/menu"');
    });
  it("names the film it does not show, with its link", async () => {
    now.lang = "en";
    const { prelude } = await prerender(await preview({}) as never);
    const html = await new Response(prelude).text();
    expect(html).toContain(`href="${FILM}"`);
    expect(plain(html)).toContain("are not shown here");
  });
  it("exempts only lines that still have no gated Arabic", () => {
    for (const k of PINNED) {
      const l = marketingClientLine(k, {});
      expect(l.ar, k).toBe(l.en);
    }
  });
});
