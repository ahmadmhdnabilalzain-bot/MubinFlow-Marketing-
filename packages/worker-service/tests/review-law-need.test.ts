// Review of the law reading: what waits for a number is still read when
// its words change, is not read again every pass, and ordinary talk in
// the chat is never filed as a number.
import { describe, expect, it } from "vitest";
import { permitSaid, type AdLawPort } from "../src";
import type { AdLawVerdict } from "../src/ad-law";
import { at, C, own, rig, START } from "./ads-kit";
import { act, rig as socialRig, stub } from "./social-order-kit";

const AT = { page: "healthcare-advertising.md", line: 1, quote: "q" };
const NEED: AdLawVerdict = { verdict: "number", need: "medical-ad-permit",
  name: { en: "medical advertisement permit", ar: "تصريح" }, ...AT };
const NO: AdLawVerdict = { verdict: "not-allowed", why: "a result", ...AT };
const lawOf = (read: AdLawPort["read"]): AdLawPort =>
  ({ read, road: async () => "show the opening hours" });
const meta: AdLawPort["read"] = async (q) =>
  q.words.join(" ").includes("changed words") ? NO
    : q.platform === "meta" ? NEED : { verdict: "fine" };

async function waiting(read = meta) {
  const r = rig({ regulated: true });
  r.ports.law = lawOf(read);
  await r.pay();
  r.st.linked = [own("meta"), own("tiktok")];
  await r.tick(START);
  r.act({ kind: "approve-creative", creative: "cr-meta" });
  r.act({ kind: "approve-creative", creative: "cr-tiktok" });
  await r.tick(at(1));
  await r.tick(at(2));
  return r;
}

describe("an ad edited while it waits for its number", () => {
  it("is read again, never passed on the old reading", async () => {
    const r = await waiting();
    r.act({ kind: "edit", creative: "cr-meta", en: "Our changed words",
      ar: "كلماتنا الجديدة", at: at(3) });
    await r.tick(at(3));
    r.act({ kind: "approve-creative", creative: "cr-meta" });
    r.act({ kind: "permit-number", need: "medical-ad-permit",
      number: "MOH-48213", at: at(4) });
    await r.tick(at(4));
    await r.tick(at(5));
    expect(r.log).not.toContain("build:meta");
  });
});

describe("ordinary talk while a number is asked for", () => {
  it.each(["budget is 5000 AED", "call me on 050 123 4567",
    "we open at 9.00 to 18.00"])("never files %s", async (text) => {
    const r = await waiting();
    expect(await permitSaid(r.records, C, text, at(3))).not.toBe("filed");
    expect(await r.records.get("client-permit",
      `${C}/medical-ad-permit`)).toBeUndefined();
  });

  it("files the whole of a number named in a sentence", async () => {
    const r = await waiting();
    await permitSaid(r.records, C, "our permit is DHA-P-0012345", at(3));
    expect(await r.records.get("client-permit",
      `${C}/medical-ad-permit`)).toMatchObject({ number: "DHA-P-0012345" });
  });

  it.each(["MOH-48213", "DHA 12345", "DED/2026/4471", "١٢٣٤٥"])(
    "still files a number sent alone: %s", async (text) => {
      const r = await waiting();
      expect(await permitSaid(r.records, C, text, at(3))).toBe("filed");
    });
});

describe("a post whose number is filed and is still refused", () => {
  it("is read once a day, not on every pass", async () => {
    const s = stub({}, { regulated: true });
    let filed = false, reads = 0;
    s.ports.law = lawOf(async (q) => {
      if (!q.words.join(" ").includes("p1")) return { verdict: "fine" };
      if (filed) reads += 1;
      return filed ? NO : NEED;
    });
    const r = socialRig(s);
    await r.tick();
    filed = true;
    act(s, { piece: "p1", kind: "permit-number", need: "medical-ad-permit",
      text: "MOH-48213" } as never);
    for (let n = 0; n < 6; n += 1) { r.hours(1); await r.tick(); }
    expect(reads).toBeLessThanOrEqual(1);
    expect(await r.rec.list("senior-queue")).toHaveLength(1);
  });
});
