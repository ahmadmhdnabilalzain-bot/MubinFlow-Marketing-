import { describe, expect, it } from "vitest";
import type { Env } from "../../capabilities";
import { checkClientImages, hostHash } from "./client-images";
import { makeTrail, mountImageTrail, trailMode } from "./image-trail";
import { makePool } from "./pool";

const env = (o: Partial<Env> = {}): Env => ({
  reducedMotion: false, coarsePointer: false, saveData: false, webgl: true,
  lowMemory: false, width: 1440, dpr: 2, ...o,
});

describe("pool", () => {
  it("never makes more than its cap, however long the trail", () => {
    let made = 0;
    const pool = makePool(8, () => ({ id: made++ }));
    const trail = makeTrail(4, { gap: 10 });
    for (let x = 0; x < 20000; x += 3) {
      if (trail.move(x, x % 97)) pool.take();
    }
    expect(made).toBe(8);
    expect(pool.made()).toBe(8);
    expect(pool.all().length).toBeLessThanOrEqual(pool.cap);
  });
  it("takes over the oldest slot once full, in order", () => {
    const pool = makePool(3, () => ({}));
    const a = pool.take(), b = pool.take(), c = pool.take();
    expect(pool.take()).toBe(a);
    expect(pool.take()).toBe(b);
    expect(pool.take()).toBe(c);
  });
  it("keeps at least one slot for a nonsense cap", () => {
    expect(makePool(0, () => 1).cap).toBe(1);
    expect(makePool(-5, () => 1).cap).toBe(1);
  });
});

describe("trail path", () => {
  it("spawns only after the pointer has travelled the gap", () => {
    const t = makeTrail(4, { gap: 100 });
    expect(t.move(0, 0)).toBeNull();
    expect(t.move(50, 0)).toBeNull();
    const s = t.move(120, 0);
    expect(s).not.toBeNull();
    expect(t.move(150, 0)).toBeNull();
  });
  it("cycles through every picture, none out of range", () => {
    const t = makeTrail(4, { gap: 10 }), seen = new Set<number>();
    t.move(0, 0);
    for (let i = 1; i < 40; i++) {
      const s = t.move(i * 20, 0);
      if (s) { seen.add(s.index); expect(s.index).toBeLessThan(4); }
    }
    expect([...seen].sort()).toEqual([0, 1, 2, 3]);
  });
  it("restarts the path after the pointer leaves", () => {
    const t = makeTrail(2, { gap: 10 });
    t.move(0, 0);
    t.reset();
    expect(t.move(900, 900)).toBeNull(); // no streak across the jump
  });
});

describe("touch and reduced motion", () => {
  it("gives a touch screen a tap trail, not a path", () => {
    expect(trailMode(env({ coarsePointer: true }))).toBe("tap");
    expect(trailMode(env(), "touch")).toBe("tap");
    expect(trailMode(env(), "mouse")).toBe("path");
  });
  it("throws a fan of pictures on a tap", () => {
    const t = makeTrail(6, { tapCount: 4 });
    const fan = t.tap(200, 300);
    expect(fan).toHaveLength(4);
    expect(fan[0]).toMatchObject({ x: 200, y: 300 });
    expect(new Set(fan.map((s) => s.index)).size).toBe(4);
  });
  it("shows no trail under reduced motion", () => {
    expect(trailMode(env({ reducedMotion: true }))).toBe("off");
    expect(mountImageTrail({} as HTMLElement, ["/a.png"],
      env({ reducedMotion: true }))).toBeNull();
  });
});

describe("the pictures are the client's own", () => {
  it("refuses an empty list: nothing is bundled to fall back on", () => {
    expect(checkClientImages([]).ok).toBe(false);
    expect(() => mountImageTrail({} as HTMLElement, [], env())).toThrow();
  });
  it("refuses stock libraries by host and by sub-domain", () => {
    for (const u of ["https://images.unsplash.com/photo-1.jpg",
      "https://www.pexels.com/a.jpg", "https://picsum.photos/200",
      "https://media.istockphoto.com/x.jpg"]) {
      expect(checkClientImages([u]).ok).toBe(false);
    }
  });
  it("refuses every listed free library, bare or in a sub-domain", () => {
    const hosts = ["unsplash.com", "pexels.com", "pixabay.com",
      "gettyimages.com", "depositphotos.com", "picsum.photos",
      "placeholder.com", "placehold.co", "lorempixel.com",
      "placekitten.com"];
    for (const h of hosts) {
      expect(checkClientImages([`https://${h}/a.jpg`]).ok, h).toBe(false);
      expect(checkClientImages([`https://cdn.${h}/a.jpg`]).ok, h)
        .toBe(false);
    }
    expect(hostHash("unsplash.com")).toBe(0xc4c1acb6);
  });
  it("ships no stock host name in its source (4sg)", async () => {
    const fs = await import("node:fs");
    const dir = new URL(".", import.meta.url).pathname;
    const text = fs.readFileSync(`${dir}client-images.ts`, "utf8");
    expect(text).not.toMatch(
      /unsplash|pexels|pixabay|gettyimages|picsum|placehold|lorempixel/);
  });
  it("accepts the client's own addresses", () => {
    const r = checkClientImages(["/media/ring-1.png",
      "https://cdn.client-shop.ae/ring-2.png"]);
    expect(r.ok).toBe(true);
  });
  it("bundles no picture of its own", async () => {
    const fs = await import("node:fs");
    const dir = new URL(".", import.meta.url).pathname;
    for (const f of fs.readdirSync(dir).filter((n) => /\.ts$/.test(n)
      && !n.endsWith(".test.ts"))) {
      const text = fs.readFileSync(dir + f, "utf8");
      expect(text, f).not.toMatch(/data:image|\.(png|jpe?g|webp|avif)\b/i);
      if (f !== "client-images.ts") expect(text, f).not.toMatch(/https?:\/\//);
    }
  });
});
