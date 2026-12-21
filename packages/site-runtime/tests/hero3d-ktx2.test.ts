// Follow-ups 3B, item 9: the hero hands its KTX2 options to the scene.
// Before, basisPath and fallbackUrl stopped at the hero and KTX2 was
// never wired on a page.
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Env } from "../src/capabilities";

const buildScene = vi.fn(async () => ({ start() {}, pause() {},
  frames: () => 0, dpr: () => 1, dispose() {} }));
vi.mock("../src/hero-scene", () => ({ buildScene }));

const DESK: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1280, dpr: 1 };

const doc = { hidden: false, addEventListener() {},
  removeEventListener() {},
  createElement: () => ({ setAttribute() {}, className: "" }) };
const box = () => ({ dataset: {} as Record<string, string>,
  ownerDocument: doc, append() {}, querySelector: () => null });

class SeenNow { constructor(private cb: (e: { isIntersecting: boolean }[])
  => void) {}
  observe() { this.cb([{ isIntersecting: true }]); }
  disconnect() {} }

beforeEach(() => {
  buildScene.mockClear();
  vi.stubGlobal("IntersectionObserver", SeenNow);
});

async function mount(o: object) {
  const { mountHero } = await import("../src/hero3d");
  const el = box();
  mountHero(el as unknown as HTMLElement, DESK,
    { glbUrl: "/hero.glb", ...o });
  await vi.waitFor(() => expect(buildScene).toHaveBeenCalled());
  return buildScene.mock.calls[0] as unknown as unknown[];
}

describe("the hero's KTX2 options", () => {
  it("reach the scene: basisPath and fallbackUrl", async () => {
    const call = await mount({ basisPath: "/basis/",
      fallbackUrl: "/hero-webp.glb" });
    expect(call[4]).toEqual({ basisPath: "/basis/",
      fallbackUrl: "/hero-webp.glb" });
  });
  it("leave the scene as before when they are not given", async () => {
    const call = await mount({});
    expect(call[4]).toEqual({});
  });
});
