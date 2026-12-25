// What the front's screens cannot show, asked of the production
// machines (rival-gap unit rv-front-walk; LEDGER 4kg, 4un, 4ro): a post
// is not published without its approval, and the ads order asks for the
// money before it starts anything. The ads plan screen the client is
// mailed to now exists (apps/web ads-preview) with its signed-in door;
// the last test fails when it goes missing or stops asking for the
// money. The screens are walked in front-walk.test.ts.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { adsPreviewLink }
  from "../../packages/worker-service/src/ads-preview";
import { at, ORDER, own, rig, START }
  from "../../packages/worker-service/tests/ads-kit";
import { planPackage, type Beat, type WriteRequest, type Writer }
  from "../../packages/package-plan/src";
import { fingerprint, memoryLog, periodSlots, postPiece, recordedConnector,
  type Approval, type Network, type Piece, type Recorded, type Seams }
  from "../../packages/piece-post/src";
import { appHasRoute, ARABIC } from "./kit";

const WEB = path.resolve(import.meta.dirname, "../../apps/web");
const FINDINGS: string[] = [];

const beat = (t: number, voice = "A cot for every night"): Beat =>
  ({ t, picture: "cot in a sunlit room", voice, text: "Cot" });
const writer: Writer = { async write(r: WriteRequest) {
  const hook = `Stop: ${r.topic}`, cover = "Safe cots, Dubai";
  if (r.kind === "picture") return { hook, cover, beats: [beat(0, "")] };
  if (r.kind === "carousel" || r.kind === "story") {
    return { hook, cover, beats: Array.from({ length: r.slides! },
      (_, i) => beat(i, "")) };
  }
  return { hook, cover, beats: [beat(0, "Sleep safe"), beat(2), beat(10),
    beat(16)] };
} };

describe("a post cannot publish without its approval (production "
  + "seam, recorded network)", () => {
  const net: Record<Network, Recorded> = {
    instagram: recordedConnector("instagram"),
    tiktok: recordedConnector("tiktok"),
    youtube: recordedConnector("youtube") };
  const seams = (paid = true): Seams => ({ periodPaid: async () => paid,
    authorised: async (_c, u) => u === "owner@nook",
    connector: (n) => net[n], log: memoryLog(),
    now: () => new Date("2026-12-20T08:00:00Z") });
  const bytes = (s: string) => new TextEncoder().encode(s);
  it("sends nothing without the approval, for another file, from a "
    + "stranger, or unpaid; sends once approved and paid", async () => {
    const [spec] = await planPackage("twice-a-week", writer, {},
        ["x"], ["en", "ar"]);
    const file = bytes("the picture");
    const cover = spec!.kind === "reel" || spec!.kind === "motion"
      ? bytes("the cover") : null;
    const piece: Piece = { client: "nook", period: "2027-01-01-31d",
      network: "instagram", spec: spec!, file, brandTags: ["Nook"], cover };
    const ok: Approval = { client: "nook", period: piece.period,
      pieceId: spec!.id, fingerprint: fingerprint(file),
      ...(cover ? { coverFingerprint: fingerprint(cover) } : {}),
      by: "owner@nook", at: "2026-12-19T10:00:00Z" };
    const slot = periodSlots(piece.period, 1)[0]!;
    const bad = [undefined, { ...ok, fingerprint: fingerprint(bytes("x")) },
      { ...ok, by: "stranger@elsewhere" }];
    for (const a of bad) {
      expect((await postPiece(piece, a, slot, seams())).ok).toBe(false);
    }
    expect((await postPiece(piece, ok, slot, seams(false))).ok).toBe(false);
    expect(net.instagram.sent).toHaveLength(0);
    expect((await postPiece(piece, ok, slot, seams())).ok).toBe(true);
    expect(net.instagram.sent).toHaveLength(1);
  });
});

describe("the ads order asks for the money before it starts anything",
  () => {
    const starts = (r: ReturnType<typeof rig>) =>
      r.log.filter((l) => l.startsWith("start:"));
    it("builds paused, asks once, starts nothing on silence or a wrong "
      + "approval, starts only on the signed-in approval", async () => {
      const r = rig();
      await r.pay();
      r.st.linked = [own("meta"), own("tiktok")];
      await r.tick(START);
      r.act({ kind: "approve-creative", creative: "cr-meta" });
      r.act({ kind: "approve-creative", creative: "cr-tiktok" });
      await r.tick(at(1));
      const asked = (await r.msgs()).filter((m) =>
        m.en.includes("approve AED"));
      expect(asked).toHaveLength(1);
      expect(asked[0]!.en).toContain("Nothing is spent until you approve");
      expect(ARABIC.test(asked[0]!.ar)).toBe(true);
      for (const h of [24, 100, 24 * 30]) await r.tick(at(h));
      expect(starts(r)).toEqual([]);
      const plan = (await r.records.get<{ plan: { id: string;
        totalAed: number } }>("ads-order", `demo-bakery/${ORDER}`))!.plan;
      r.act({ kind: "approve-money", plan: plan.id,
        totalAed: plan.totalAed + 1, at: at(3) });
      await r.tick(at(4));
      expect(starts(r)).toEqual([]);
      r.act({ kind: "approve-money", plan: plan.id,
        totalAed: plan.totalAed, at: at(5) });
      await r.tick(at(6));
      expect(starts(r)).toEqual(["start:meta", "start:tiktok"]);
    });

    it("the mailed ads plan link leads to a screen that asks for the "
      + "money, and a signed-in door writes the approval", () => {
      const link = adsPreviewLink(ORDER, `${ORDER}-plan1`);
      const app = path.join(WEB, "src/app");
      if (!appHasRoute(app, link)) {
        FINDINGS.push(`the mailed ads plan link ${link} leads to no page`);
      }
      const dir = path.join(app, "ads-preview/[order]/[plan]");
      const read = (f: string) => fs.readFileSync(path.join(dir, f),
        "utf8");
      const page = read("page.tsx"), acts = read("actions.ts");
      if (!/moneyAsked/.test(page) || !/approve-money/.test(page)) {
        FINDINGS.push("the ads plan screen does not ask for the money");
      }
      if (!/kind: "approve-money"/.test(acts)
        || !/requireClientPerson/.test(acts)) {
        FINDINGS.push("no signed-in door writes an ads-act");
      }
      expect(FINDINGS).toEqual([]);
    });
  });
