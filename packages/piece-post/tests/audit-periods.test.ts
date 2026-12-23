import { describe, expect, it } from "vitest";
import { fingerprint, memoryLog, postPiece, recordedConnector,
  type Approval, type Network, type Piece, type Recorded,
  type Seams } from "../src";

const file = new TextEncoder().encode("file");
const piece = (period: string, network: Network): Piece => ({
  client: "nook", period, network, brandTags: ["Nook"], file, cover: null,
  spec: { id: "twice-a-week-01-picture", kind: "picture",
    topic: "cots", hook: "Safe cots", cover: "Safe cots",
    beats: [{ t: 0, picture: "a cot", voice: "", text: "Cot" }] } as
    unknown as Piece["spec"] });
const approve = (p: Piece): Approval => ({ client: p.client,
  period: p.period, pieceId: p.spec.id, fingerprint: fingerprint(p.file),
  by: "owner", at: "2026-12-19T10:00:00Z" });
const rig = () => {
  const c: Record<Network, Recorded> = {
    instagram: recordedConnector("instagram"),
    tiktok: recordedConnector("tiktok"),
    youtube: recordedConnector("youtube") };
  const seams: Seams = { periodPaid: async () => true,
    authorised: async () => true, connector: (n) => c[n],
    log: memoryLog(), now: () => new Date("2026-12-20T08:00:00Z") };
  return { c, seams };
};
const post = (s: Seams, p: Piece, date: string) =>
  postPiece(p, approve(p), { id: "s", date, time: "19:30" }, s);

describe("the same piece id in another period or network", () => {
  it("is scheduled, with its own connector key and log id", async () => {
    const { c, seams } = rig();
    const jan = piece("2027-01-01-31d", "instagram");
    const feb = piece("2027-02-01-28d", "instagram");
    const tok = piece("2027-01-01-31d", "tiktok");
    const all = [await post(seams, jan, "2027-01-05"),
      await post(seams, feb, "2027-02-05"),
      await post(seams, tok, "2027-01-06")];
    expect(all.map((r) => r.ok)).toEqual([true, true, true]);
    const ids = all.map((r) => r.ok ? r.entry.logId : "");
    expect(new Set(ids).size).toBe(3);
    const keys = [...c.instagram.sent, ...c.tiktok.sent].map((r) => r.key);
    expect(new Set(keys).size).toBe(3);
  });
  it("is still refused twice for one period and network", async () => {
    const { seams } = rig();
    const jan = piece("2027-01-01-31d", "instagram");
    const feb = piece("2027-02-01-28d", "instagram");
    await post(seams, jan, "2027-01-05");
    await post(seams, feb, "2027-02-05");
    expect(await post(seams, jan, "2027-01-07"))
      .toMatchObject({ ok: false, code: "already-scheduled" });
  });
});
