import { describe, expect, it } from "vitest";
import {
  detectWall, instagramSource, liveTransport, recordedTransport,
  WalledError,
} from "../src";
import {
  carousel, node, profilePage, reel, timeline, tooMany,
} from "./fixture";

function clock() {
  const c = { t: 0, waits: [] as number[] };
  return { c, now: () => c.t,
    sleep: async (ms: number) => { c.waits.push(ms); c.t += ms; } };
}

describe("instagramSource", () => {
  it("pages to the end over two pages", async () => {
    const tr = recordedTransport([profilePage,
      timeline([node("a"), node("b")], "cur1"),
      timeline([node("c")], null)]);
    const { now, sleep } = clock();
    const src = instagramSource({ transport: tr, now, sleep });
    const p1 = await src.page("Nook", null);
    expect(p1.posts.map((p) => p.id)).toEqual(["id_a", "id_b"]);
    expect(p1.next).toBe("cur1");
    const p2 = await src.page("Nook", p1.next);
    expect(p2.next).toBeNull();
    expect(tr.calls[2]?.body).toContain("cur1");
    expect(tr.calls[0]?.url).toBe("https://www.instagram.com/nook/");
  });

  it("reads a carousel of three, with its children", async () => {
    const tr = recordedTransport([profilePage,
      timeline([carousel("car")], null)]);
    const src = instagramSource({ transport: tr, ...clock() });
    const [p] = (await src.page("nook", null)).posts;
    expect(p?.kind).toBe("carousel");
    expect(p?.media.map((m) => m.type))
      .toEqual(["image", "video", "image"]);
    expect(p?.media[0]?.url).toContain("_1080.jpg"); // widest
    expect(p?.pinned).toBe(true);
    expect(p?.url).toBe("https://www.instagram.com/p/car/");
    expect(p?.hashtags).toEqual(["nursery", "oak_cot"]);
  });

  it("reads music attribution and original audio", async () => {
    const tr = recordedTransport([profilePage, timeline([
      reel("m1", { music_info: { music_asset_info: {
        title: "Soft Sand", display_artist: "Ayla" } } }),
      reel("m2", { original_sound_info: { audio_asset_id: "1" } }),
      reel("m3")], null)]);
    const src = instagramSource({ transport: tr, ...clock() });
    const [a, b, c] = (await src.page("nook", null)).posts;
    expect(a?.music).toEqual({ title: "Soft Sand", artist: "Ayla" });
    expect(b?.music).toBe("original audio");
    expect(c?.music).toBeNull();
    expect(a?.media[0]?.url).toBe("https://cdn.test/m1.mp4"); // best
    expect(a?.durationS).toBe(12.5);
    expect(a?.views).toBe(900);
    expect(a?.location).toBe("Dubai Marina");
    expect(a?.coverUrl).toContain("_1080.jpg");
    expect([a?.width, a?.height]).toEqual([1080, 1350]);
  });

  it("backs off on a 429 with doubling waits, then succeeds", async () => {
    const tr = recordedTransport([profilePage, tooMany, tooMany,
      timeline([node("a")], null)]);
    const { c, now, sleep } = clock();
    const src = instagramSource({ transport: tr, now, sleep });
    const r = await src.pageResult("nook", null);
    expect(r.status).toBe("ok");
    const backoffs = c.waits.filter((w) => w >= 6000);
    expect(backoffs).toEqual([6000, 12000]);
  });

  it("gives up with a reason after the set tries", async () => {
    const tr = recordedTransport([profilePage, tooMany, tooMany, tooMany]);
    const src = instagramSource({ transport: tr, maxTries: 2, ...clock() });
    const r = await src.pageResult("nook", null);
    expect(r.status).toBe("gave-up");
    expect(r.status === "gave-up" && r.reason).toContain("3 tries");
  });

  it("caps the back-off at ten minutes", async () => {
    const { c, now, sleep } = clock();
    const tr = recordedTransport([profilePage, ...Array(9).fill(tooMany)]);
    const src = instagramSource({ transport: tr, maxTries: 8, now, sleep });
    await src.pageResult("nook", null);
    expect(Math.max(...c.waits)).toBe(600_000);
  });

  it("waits 3 s between requests to one host", async () => {
    const { c, now, sleep } = clock();
    const tr = recordedTransport([profilePage,
      timeline([node("a")], null)]);
    await instagramSource({ transport: tr, now, sleep })
      .pageResult("nook", null);
    expect(c.waits).toEqual([3000]);
  });

  it("returns a wall as a typed result and never retries it", async () => {
    const tr = recordedTransport([{ status: 302,
      headers: { location: "https://www.instagram.com/accounts/login/" },
      text: "" }]);
    const src = instagramSource({ transport: tr, ...clock() });
    const r = await src.pageResult("nook", null);
    expect(r).toMatchObject({ status: "walled", httpStatus: 302 });
    expect(tr.calls).toHaveLength(1);
    const again = recordedTransport([{ status: 302, headers: {
      location: "https://www.instagram.com/accounts/login/" }, text: "" }]);
    await expect(instagramSource({ transport: again, ...clock() })
      .page("nook", null)).rejects.toBeInstanceOf(WalledError);
  });

  it("recognises a check page and a sign-in form", () => {
    const j = (text: string, status = 400) =>
      detectWall({ status, headers: {}, text });
    expect(j('{"message":"checkpoint_required"}')?.seen)
      .toBe("checkpoint_required");
    expect(j("<form id=\"loginForm\">", 200)?.seen).toBe("sign-in form");
    expect(j('{"message":"login_required"}', 401)).not.toBeNull();
    expect(j("{}", 200)).toBeNull();
  });

  it("is off unless switched on", async () => {
    await expect(liveTransport(false).request({ method: "GET",
      url: "https://www.instagram.com/x/" })).rejects.toThrow("off");
  });
});
