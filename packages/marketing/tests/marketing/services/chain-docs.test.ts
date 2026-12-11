// What a document owes to the month's chain record (round 69, C3): a
// calendar's pieces and kinds, a proposal's and a recommendation's
// social price, a dossier's five studied rivals. Each is refused with
// the field named, and the matching document passes.
import { describe, expect, it } from "vitest";
import { marketingCatalogueEntry } from "@payroll/engine/marketing";
import { said, storeDoc, submission } from "./m2a-kit";
import { base, chainRig, type ChainRig } from "./chain-kit";

const SIGNER: Record<string, string> = { social: "account-manager",
  copy: "creative-director", design: "creative-director",
  arabic: "creative-director", search: "performance-lead",
  paid: "performance-lead", conversion: "performance-lead",
  lifecycle: "performance-lead", website: "operations-manager" };
const money = (n: number) => `${n}.00`;
const T = { timeout: 120_000 };

async function rec(r: ChainRig) {
  const am = await r.as("account-manager");
  const a = await r.call(am, "social_chain", { ...base, package: 9 });
  expect(a.ok, a.message).toBe(true);
  const k = await r.store.get("demo-bakery", "chain-record",
    "demo-bakery/2026-12");
  if (!k.ok) throw new Error(k.message);
  return k.record.record as any;
}

async function send(r: ChainRig, artifact: string, edit: (b: any) => void) {
  const agent = marketingCatalogueEntry(artifact)!.producer;
  const h = await r.as(agent, artifact);
  const s = submission(artifact, 1, "draft");
  edit(s.document.body);
  return r.call(h, "artifact_submit", { ...s, as: "draft" });
}

/** The fixture calendar cut or cloned to the rows given, by kind. */
function rows(b: any, types: string[]) {
  for (const key of ["postSlots", "postContent", "postMessage",
    "postAttentionCase", "postAssetsAndApprovals"]) {
    const src = b[key];
    b[key] = types.map((_, i) => ({ ...structuredClone(src[i % src.length]),
      id: `rim_202702_${String(i + 1).padStart(3, "0")}` }));
  }
  types.forEach((t, i) => { b.postContent[i].contentType = t; });
}
const typesOf = (mix: Record<string, number>) => [
  ...Array(mix.reel! + mix.motion!).fill("reel"),
  ...Array(mix.carousel!).fill("carousel"),
  ...Array(mix.picture!).fill("static")];

describe("a content calendar and the chain record", T, () => {
  it("is refused with another number of pieces, passes with the plan's",
    async () => {
      const r = await chainRig();
      const c = await rec(r);
      const types = typesOf(c.plan.mix);
      const few = await send(r, "content-calendar", (b) =>
        rows(b, types.slice(1)));
      expect(said(few)).toMatch(/postContent holds 8 pieces.*9 posts/);
      const ok = await send(r, "content-calendar", (b) => rows(b, types));
      expect(ok.ok, ok.message).toBe(true);
    });
  it("is refused with kinds that differ from the plan's mix",
    async () => {
      const r = await chainRig();
      const c = await rec(r);
      const types = typesOf(c.plan.mix);
      const i = types.indexOf("static") >= 0 ? types.indexOf("static")
        : types.indexOf("carousel");
      const wrong = [...types];
      wrong[i] = wrong[i] === "static" ? "story-set" : "story-set";
      const a = await send(r, "content-calendar", (b) => rows(b, wrong));
      expect(said(a)).toMatch(/postContent\.contentType holds/);
    });
});

describe("a proposal and a recommendation, and the price", T, () => {
  it("refuses a social fee that is not the chain's price", async () => {
    const r = await chainRig();
    const c = await rec(r);
    const price = money(c.price.priceAed);
    const fee = (amount: string) => (b: any) => b.feesAndBilling.fees
      .push({ label: "Social media content", amount, per: "month" });
    const bad = await send(r, "proposal", fee("1.00"));
    expect(said(bad)).toMatch(/feesAndBilling\.fees\.\d+\.amount states 1\.00/);
    const ok = await send(r, "proposal", fee(price));
    expect(ok.ok, ok.message).toBe(true);
  });
  it("refuses a tier of the package's posts at another price",
    async () => {
      const r = await chainRig();
      const c = await rec(r);
      const saw = submission("agency-recommendation", 1, "draft").document
        .body as { whatWeSaw: { discipline: string; version: number }[] };
      for (const w of saw.whatWeSaw) {
        await storeDoc(r, `assessment-${w.discipline}`, w.version,
          "signed-off", { signOff: { by: SIGNER[w.discipline],
            date: "2026-12-06" } });
      }
      const pb = await r.store.get("demo-bakery", "period-budget",
        "2026-12");
      if (pb.ok) await r.store.replace("demo-bakery", "period-budget",
        { ...pb.record, budgets: { ...pb.record.budgets,
          contentCreating: "30000.00" } }, pb.version);
      const tier = (mc: string) => (b: any) => {
        b.tiers[1].plan = [{ ...b.tiers[1].plan[0], perWeek: 2,
          platform: "instagram" }];
        b.tiers[1].monthlyContent = mc;
        b.tiers[2].plan = [{ ...b.tiers[2].plan[0], perWeek: 4,
          platform: "instagram" }];
        b.tiers[2].monthlyContent = money(Number(mc) + 500);
      };
      const bad = await send(r, "agency-recommendation", tier("1.00"));
      expect(said(bad)).toMatch(
        /tiers\.1\.monthlyContent states 1\.00/);
      const ok = await send(r, "agency-recommendation",
        tier(money(c.price.priceAed)));
      expect(ok.ok, ok.message).toBe(true);
    });
});

describe("a research dossier and the five rivals", T, () => {
  it("is refused when the set leaves one out, and passes with all five",
    async () => {
      const r = await chainRig();
      const c = await rec(r);
      const five = c.shortlist.top.slice(0, 5) as { name: string;
        host: string }[];
      const set = (names: string[]) => (b: any) => {
        const one = b.competitors.set[0];
        b.competitors.set = names.map((name) => ({ ...one, name,
          website: undefined }));
      };
      const bad = await send(r, "research-dossier",
        set(five.slice(1).map((x) => x.name)));
      expect(said(bad)).toMatch(new RegExp(
        `competitors\\.set leaves out ${five[0]!.name}`));
      const ok = await send(r, "research-dossier",
        set(five.map((x) => x.name)));
      expect(ok.ok, ok.message).toBe(true);
    });
});

describe("a document with no chain record", T, () => {
  it("is not held to a record that does not exist", async () => {
    const r = await chainRig();
    const ok = await send(r, "proposal", () => undefined);
    expect(ok.ok, ok.message).toBe(true);
  });
});
