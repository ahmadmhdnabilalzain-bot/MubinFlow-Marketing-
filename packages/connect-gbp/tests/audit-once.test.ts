// A post or gallery item whose answer was lost is not sent a second
// time, and figures still come when post figures are refused.
import { describe, expect, it } from "vitest";
import { at, CLIENT, json, linked, LOC, mkPost, V4 } from "./kit";

function lostOnce(path: string, name: string) {
  const n = { sent: 0 };
  const h = at("POST", V4, `${LOC}/${path}`, () => {
    n.sent += 1;
    if (n.sent === 1) throw new Error("socket hang up");
    return json(200, { name: `${LOC}/${path}/${name}`, state: "LIVE" });
  });
  return { n, h };
}

describe("a lost answer", () => {
  it("does not send a post again on a repeat", async () => {
    const s = lostOnce("localPosts", "abc");
    const x = await linked([s.h]);
    const post = mkPost("text", [], "Open late tonight.");
    expect((await x.publish(post)).ok).toBe(false);
    const again = await x.publish(post);
    expect(again.ok).toBe(false);
    expect(again.message).toContain("was not seen");
    expect(s.n.sent).toBe(1);
  });
  it("does not add a gallery item again on a repeat", async () => {
    const s = lostOnce("media", "AF1Qip");
    const x = await linked([s.h]);
    const item = mkPost("image", ["a.jpg"], undefined,
      { target: "gallery" });
    expect((await x.publish(item)).ok).toBe(false);
    expect((await x.publish(item)).ok).toBe(false);
    expect(s.n.sent).toBe(1);
  });
});

describe("results", () => {
  it("still come when Google refuses the post figures", async () => {
    const x = await linked([
      at("GET", "businessprofileperformance.googleapis.com",
        /fetchMultiDailyMetricsTimeSeries$/, () => json(200, {})),
      at("GET", V4, `${LOC}/reviews`, () => json(200, {})),
      at("GET", V4, `${LOC}/localPosts`, () => json(200, {
        localPosts: [{ name: `${LOC}/localPosts/abc` }] })),
      at("POST", V4, `${LOC}/localPosts:reportInsights`, () => json(404, {
        error: { status: "NOT_FOUND", message: "gone" } }))]);
    const out: any = await x.r.connector.readResults(CLIENT, {
      platform: "google-business-profile", from: "2026-12-01",
      to: "2026-12-03" });
    expect(out.ok).toBe(true);
    expect(out.answer.data.posts).toHaveLength(1);
    expect(JSON.stringify(out.answer.data.notRead)).toContain("post");
  });
});
