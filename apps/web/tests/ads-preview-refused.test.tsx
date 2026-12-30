// A client's own words for an ad, filed and then not taken, are said on
// the plan page at that ad, in the lines the door's refusal uses. From
// the act filed, through the real order job and view, to the page.
import { prerender } from "react-dom/static";
import { describe, expect, it, vi } from "vitest";
import { marketingClientLine } from "@payroll/contract";
import { adsPreviewOver, adSignKey, ADS_SIGNED, type CreativeMaker }
  from "@payroll/marketing-worker-service";
import { actOver, viewOver }
  from "../../../packages/host-prod/src/ads-doors";
import { at, C, ORDER, own, rig } from
  "../../../packages/worker-service/tests/ads-kit";
import { signingMaker } from
  "../../../packages/worker-service/tests/ads-sign-kit";

const now = vi.hoisted(() => ({ lang: "en" as "en" | "ar",
  view: undefined as unknown }));
vi.mock("next-intl/server", () => ({ getLocale: async () => now.lang,
  getTranslations: async () => (k: string) => k }));
vi.mock("../src/server/seat", () => ({ requireClientPerson: async () =>
  ({ client: "demo-bakery", signer: { name: "Noor",
    role: "client-owner" } }) }));
vi.mock("../src/components/client/word-guard", () => ({
  WordGuard: ({ children }: { children: unknown }) => children }));
vi.mock("../src/app/ads-preview/[order]/[plan]/door", () => ({
  adsDoor: async () => ({ view: async () => now.view,
    causes: async () => ({ closed: true, paused: [], filed: [],
      lines: {} }) }) }));

const PLAN = `${ORDER}-plan1`;
const words: CreativeMaker = async (_c, _o, plan) => plan.platforms.map(
  (p) => ({ id: `cr-${p.platform}`, platform: p.platform,
    text: { en: "Fresh bread", ar: "خبز طازج" } }));

async function world() {
  const r = rig();
  let clock = at(0);
  r.ports.preview = adsPreviewOver(r.e as never,
    signingMaker(r.records, words), () => clock);
  r.st.linked = [own("meta"), own("tiktok")];
  const tick = async (h: number) => { clock = at(h); await r.tick(clock); };
  await r.pay();
  await tick(0);
  const act = (a: object, h: number) => actOver(r.records as never, at(h),
    { client: C, name: "Noor" }, ORDER, a as never);
  const edit = async (en: string, h: number) => {
    await act({ kind: "edit", creative: "cr-meta", en, ar: "خبز طازج" }, h);
    await tick(h);
  };
  const page = async (lang: "en" | "ar") => {
    now.lang = lang;
    now.view = await viewOver(r.records as never, C, ORDER, PLAN);
    const { default: P } = await import(
      "../src/app/ads-preview/[order]/[plan]/page");
    const { prelude } = await prerender(await P({
      params: Promise.resolve({ order: ORDER, plan: PLAN }),
      searchParams: Promise.resolve({}) }));
    return new Response(prelude).text();
  };
  const ad = async () => (await viewOver(r.records as never, C, ORDER,
    PLAN))!.creatives.find((c) => c.id === "cr-meta")!;
  return { r, act, ad, tick, edit, page };
}
const note = (html: string, ad = "cr-meta") => new RegExp(
  `data-testid="refused-${ad}"[^>]*>(.*?)</p>`, "s").exec(html)?.[1]
  ?.replace(/<!-- -->/g, "");
const line = (id: string, lang: "en" | "ar") =>
  marketingClientLine(`ads-app.${id}` as never)[lang];

describe("words filed and not taken", () => {
  it("are said at that ad, in the page's language, until good words",
    async () => {
      const w = await world();
      await w.edit("Guaranteed bread", 1);
      for (const lang of ["en", "ar"] as const) {
        const said = note(await w.page(lang));
        expect(said).toContain(line("editNotUsed", lang).split("{")[0]);
        expect(said).toContain(line("editClaim", lang));
      }
      expect(note(await w.page("en"), "cr-tiktok")).toBeUndefined();
      await w.edit("Warm bread", 2);
      expect(note(await w.page("en"))).toBeUndefined();
    });

  it("are sent to the client too, once, with why", async () => {
    const w = await world();
    await w.edit("Guaranteed bread", 1);
    await w.tick(1);
    const sent = (await w.r.records.list<{ en: string }>("client-message"))
      .map((x) => x.value.en).filter((t) => t.includes("could not be used"));
    expect(sent).toEqual([line("editNotUsed", "en")
      .replace("{why}", line("editClaim", "en"))]);
  });

  it("stop being said when the ad is approved", async () => {
    const w = await world();
    await w.edit("Guaranteed bread", 1);
    expect(note(await w.page("en"))).toBeDefined();
    // no signature, no approval (org/artifacts.json, copy-deliverable)
    const signed = adSignKey("demo-bakery", ORDER, await w.ad() as never);
    await w.r.records.put(ADS_SIGNED, signed, await w.ad());
    expect(await w.act({ kind: "approve-creative", creative: "cr-meta",
      shown: (await w.ad()).mark }, 2)).toEqual({ ok: true });
    await w.tick(2);
    expect(note(await w.page("en"))).toBeUndefined();
  });
});
