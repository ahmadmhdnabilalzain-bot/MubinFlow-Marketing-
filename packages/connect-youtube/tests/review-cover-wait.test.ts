// A cover met by a rate limit is set by a repeat after the wait, and
// the film is not sent again.
import { describe, expect, it } from "vitest";
import { at, json, mkPost, publish, ready, ytServer } from "./wkit";

describe("a cover YouTube asked us to wait for", () => {
  it("is set after the wait, the film once", async () => {
    const y = ytServer();
    let n = 0;
    const busy = at("POST", "youtube.googleapis.com",
      "/upload/youtube/v3/thumbnails/set", () => n++ === 0
        ? json(429, { error: { code: 429, message: "slow down" } },
          { "retry-after": "120" }) : undefined);
    const r = await ready([busy, ...y.handlers], ["film.mp4", "cover.jpg"]);
    const post = mkPost("long-video", ["film.mp4"], "T",
      { coverFile: "cover.jpg" });
    const first: any = await publish(r, post);
    expect(first).toMatchObject({ ok: false, code: "rate-limited" });
    expect(first.message).toContain("the film is up (vidDemo0001)");
    expect(first.message).toContain("Come back after");
    r.host.test.clock.advance(121_000);
    expect(await publish(r, post)).toMatchObject({ ok: true,
      coverSet: true });
    expect(y.seen.covers).toHaveLength(1);
    expect(y.seen.puts).toHaveLength(1);
    expect(y.seen.starts).toHaveLength(1);
  });
});
