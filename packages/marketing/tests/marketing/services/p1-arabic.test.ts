// Arabic content only on one of two grounds (`LEDGER.md` 4bm): the
// client's own accounts carry Arabic posts, or the box is ticked. With
// neither, every document is English only and the host names the rule.
import { describe, expect, it } from "vitest";
import { marketingSetup } from "../../../src/marketing";
import { CLIENT, said } from "./m2a-kit";
import { ask, recommendation, rig, signAll } from "./as1-kit";
import { peopleRig } from "./people-kit";

const RULE = /no ground for Arabic content/;

async function noGround(more: object = {}) {
  const r = await rig("50000.00");
  await signAll(r);
  const p: any = await r.ports.store.get(CLIENT, "profile", CLIENT);
  const put: any = await r.ports.store.replace(CLIENT, "profile",
    { ...p.record, considerArabic: false, ...more }, p.version);
  expect(put.ok, put.message).toBe(true);
  return r;
}
const submitRec = async (r: Awaited<ReturnType<typeof rig>>,
  edit?: (b: any) => void) => {
  const host = await r.run("account-manager", "agency-recommendation");
  return ask(await host.call("artifact_submit", recommendation(edit)));
};

describe("a proposal where Arabic has no ground", () => {
  it("is refused when it names Arabic content", async () => {
    const r = await noGround();
    expect(said(await submitRec(r))).toMatch(RULE);
  });
  it("is accepted in English only", async () => {
    const r = await noGround();
    const a = await submitRec(r, (b) => {
      b.programme = b.programme.filter((x: any) => x.discipline
        !== "arabic");
      for (const t of b.tiers) {
        t.holds = t.holds.filter((id: string) => id !== "a3");
      }
      const plain = (v: any): any => typeof v === "string"
        ? v.replace(/arabic/gi, "English") : Array.isArray(v)
          ? v.map(plain) : v && typeof v === "object" ? Object.fromEntries(
            Object.entries(v).map(([k, x]) => [k, plain(x)])) : v;
      for (const k of ["proposal", "summary", "threeThings", "diagnosis",
        "tiers", "ask"]) b[k] = plain(b[k]);
    });
    expect(a.message ?? "").not.toMatch(RULE);
  });
  it("is refused where its text is in Arabic script", async () => {
    const r = await noGround();
    const a = await submitRec(r, (b) => {
      b.tiers[1].plan[0].reason = "منشور بالعربية";
    });
    expect(said(a)).toMatch(RULE);
  });
  it("is allowed where the box is ticked", async () => {
    const r = await noGround({ considerArabic: true });
    expect((await submitRec(r)).ok).toBe(true);
  });
  it("is allowed where the client's own posts are in Arabic", async () => {
    const r = await noGround({ observedArabic: { posts: 5, ofPosts: 20,
      accounts: ["instagram"], at: "2026-12-01" } });
    expect((await submitRec(r)).ok).toBe(true);
  });
  it("takes no ground from the site's Arabic pages or the languages",
    async () => {
      const r = await noGround({ languages: ["en", "ar"] });
      expect(said(await submitRec(r))).toMatch(RULE);
    });
});

describe("the box on the set-up", () => {
  it("is kept as the client sets it, and takes only a yes or no", async () => {
    const r = await peopleRig();
    const setup = marketingSetup(r.ports as any);
    const get = async () => ((await r.host.ports.store.get(r.client,
      "profile", r.client)) as any).record;
    await setup.saveArabicChoice({ session: r.owner, client: r.client,
      considerArabic: false });
    expect((await get()).considerArabic).toBe(false);
    expect(await setup.saveArabicChoice({ session: r.owner,
      client: r.client, considerArabic: true })).toMatchObject({
      ok: true });
    expect((await get()).considerArabic).toBe(true);
    expect(await setup.saveArabicChoice({ session: r.owner,
      client: r.client, considerArabic: "yes" as never }))
      .toMatchObject({ ok: false, code: "bad-input" });
  });
});
