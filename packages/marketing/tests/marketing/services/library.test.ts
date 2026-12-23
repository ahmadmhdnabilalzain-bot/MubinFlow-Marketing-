import { describe, expect, it } from "vitest";
import { MarketingMediaAsset, MarketingPost } from "@payroll/contract";
import { marketingLibrary } from "../../../src/marketing/services/library";
import { fx, uid } from "./kit";

const C = "demo-bakery";
const asset = (n: number, over: object = {}, file = `files/${C}/m${n}.mp4`) => {
  const a: any = fx("media-asset", C, { id: uid(n), piece: uid(n + 100),
    job: uid(n + 200), state: "approved", inLibrary: true, ...over });
  a.destinations = a.destinations.map((d: any, i: number) => ({ ...d,
    file: i === 0 ? file : d.file }));
  return MarketingMediaAsset.parse(a) as MarketingMediaAsset;
};
const post = (n: number, file: string, over: object = {}) =>
  MarketingPost.parse(fx("post", C, { id: uid(n), media: [file],
    kind: "short-video", platform: "instagram", state: "scheduled",
    dueAt: "2026-12-20T06:00:00Z", ...over }));

describe("4v: the library shows approved media with a preview", () => {
  const first = asset(1);
  const file = first.destinations[0]!.file;
  it("4v: lists an approved asset with its preview, piece and due time",
    () => {
      const [e] = marketingLibrary([first], [post(50, file)]);
      expect(e).toMatchObject({ asset: first.id, piece: first.piece,
        preview: first.preview!.file, due: "2026-12-20T06:00:00Z" });
      expect(e!.destinations.length).toBeGreaterThan(0);
    });
  it("4v: a piece posted everywhere, or one never signed off, is not shown",
    () => {
      // A published asset has left the library (the contract's rule).
      const posted = { ...asset(2), state: "published", inLibrary: false,
        preview: undefined } as never;
      const unsigned = { ...asset(3), signOff: undefined };
      expect(marketingLibrary([posted, unsigned as never], [])).toEqual([]);
    });
  it("4v: it can be looked through by month, platform and kind", () => {
    const a = asset(4);
    const f = a.destinations[0]!.file;
    const posts = [post(51, f, { dueAt: "2026-12-20T06:00:00Z" })];
    const all = marketingLibrary([a], posts);
    expect(all).toHaveLength(1);
    expect(marketingLibrary([a], posts, { dueMonth: "2026-12" }))
      .toHaveLength(1);
    expect(marketingLibrary([a], posts, { dueMonth: "2027-01" })).toEqual([]);
    expect(marketingLibrary([a], posts, { kind: "carousel" })).toEqual([]);
    expect(marketingLibrary([a], posts, { kind: "short-video" }))
      .toHaveLength(1);
    const p = a.destinations[0]!.platform;
    expect(marketingLibrary([a], posts, { platform: p })).toHaveLength(1);
    expect(marketingLibrary([a], posts, {
      platform: p === "pinterest" ? "x" : "pinterest" })).toEqual([]);
  });
});
