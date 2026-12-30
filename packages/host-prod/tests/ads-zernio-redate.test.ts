// A paused campaign's days are moved on the same campaign and read back.
// The stand-in answers in the shapes of @zernio/node 0.4.526
// (dist/index.d.ts): `ListAdAccountLiveAdSetsResponses` (line 89313),
// `LiveAdSet.schedule` (line 13098) and the body of `UpdateAdSetData$1`
// (line 117447; `startDate`, `endDate`, lines 117631-2). Nothing is sent.
import { describe, expect, it } from "vitest";
import type { Req } from "@payroll/marketing-connect-zernio";
import { redate } from "../src/ads-zernio-redate";
import { zernioCampaignPort } from "../src/ads-zernio-port";

const TO = { startDate: "2026-12-22", endDate: "2027-01-20" };
type Mode = "takes" | "refuses" | "ignores" | "down";

function platform(mode: Mode) {
  const sent: Req[] = [];
  const sets = ["s1", "s2"].map((id) => ({ platformAdSetId: id,
    platformCampaignId: "camp-9", schedule: {
      startDate: "2026-12-02T00:00:00+0400",
      endDate: "2026-12-31T23:59:59+0400" } }));
  const theirs = { platformAdSetId: "x", platformCampaignId: "other",
    schedule: null };
  const http = async (r: Req) => {
    sent.push(r);
    if (r.method === "GET") {
      return mode === "down" ? { status: 503, body: {} } : { status: 200,
        body: { data: [...sets, theirs], pagination: { nextCursor: null,
          hasMore: false } } };
    }
    if (mode === "refuses") return { status: 400, body: {} };
    if (mode === "takes") {
      const id = r.url.split("/").pop();
      sets.find((s) => s.platformAdSetId === id)!.schedule =
        JSON.parse(r.body!);
    }
    return { status: 200, body: {} };
  };
  const edits = () => sent.filter((r) => r.method === "PATCH");
  return { door: { key: "test-key", http }, edits };
}

describe("a campaign's days moved", () => {
  it("edits each of its ad sets and reads them back", async () => {
    const p = platform("takes");
    expect(await redate(p.door, "zad-1", "camp-9", TO))
      .toEqual({ ok: true, read: TO });
    expect(p.edits().map((r) => r.url.split("/v2")[1]))
      .toEqual(["/ad-sets/s1", "/ad-sets/s2"]);
    expect(JSON.parse(p.edits()[0]!.body!)).toEqual({
      startDate: "2026-12-22T00:00:00+04:00",
      endDate: "2027-01-20T23:59:59+04:00" });
  });
  it("says the other days it reads where they were ignored", async () => {
    const p = platform("ignores");
    expect(await redate(p.door, "zad-1", "camp-9", TO)).toEqual({ ok: true,
      read: { startDate: "2026-12-02", endDate: "2026-12-31" } });
  });
  it.each(["refuses", "down"] as const)("%s: not moved", async (mode) => {
    const p = platform(mode);
    expect(await redate(p.door, "zad-1", "camp-9", TO))
      .toMatchObject({ ok: false });
  });
  // the guard on pages is no silent stop: this word is the team's row
  it("says so where the list of ad sets never ends", async () => {
    let n = 0;
    const http = async () => ({ status: 200, body: { data: [],
      pagination: { nextCursor: `c${n += 1}`, hasMore: true } } });
    expect(await redate({ key: "test-key", http }, "zad-1", "camp-9", TO))
      .toEqual({ ok: false,
        why: "The campaign's ad sets cannot be read." });
  });
  it("is a door of Meta and TikTok only", () => {
    const has = (x: "meta" | "tiktok" | "snapchat" | "youtube" | "x") =>
      !!zernioCampaignPort({} as never, x).redate;
    expect([has("meta"), has("tiktok"), has("snapchat"), has("youtube"),
      has("x")]).toEqual([true, true, false, false, false]);
  });
});
