// How the physics engine is loaded (review: capc-gl). The engine is a
// WebAssembly build of about four megabytes: it must not load for a
// page that shows the still badge, and a failed load must leave the
// still badge on the page, not an empty box.
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Env } from "../../capabilities";
import { mountLanyard } from "./index";

// The engine's init is wrapped so a test can make it fail or count it.
const engine = vi.hoisted(() => ({ init: vi.fn() }));
vi.mock("@dimforge/rapier3d-compat", async (orig) => {
  const real = await orig<typeof import("@dimforge/rapier3d-compat")>();
  engine.init.mockImplementation(() => real.default.init());
  return { ...real, default: { ...real.default,
    init: () => engine.init() } };
});

const DESK: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1440, dpr: 1 };
const T = { name: "Omar", role: "Chef", org: "Al Ain Kitchen" };
const fakeHost = () => ({ clientWidth: 600, clientHeight: 700, style: {} as
  Record<string, string>, innerHTML: "" });
afterEach(() => engine.init.mockClear());

describe("loading the engine", () => {
  it("is not started for a page that shows the still badge", async () => {
    const init = engine.init;
    for (const over of [{ reducedMotion: true }, { saveData: true },
      { lowMemory: true }]) {
      const h = fakeHost();
      const m = await mountLanyard(h as never, { text: T },
        { ...DESK, ...over });
      expect(m.form).toBe("still");
    }
    expect(init).not.toHaveBeenCalled();
  });
  it("keeps the still badge when the engine fails to start", async () => {
    engine.init.mockRejectedValueOnce(new Error("wasm blocked"));
    const h = fakeHost();
    const m = await mountLanyard(h as never, { text: T }, DESK);
    expect(m.form).toBe("still");
    expect(m.reason).toBe("engine failed");
    expect(h.innerHTML).toContain("Omar");
    m.destroy();
    expect(h.innerHTML).toBe("");
  });
  it("tries again on the next mount after a failed start", async () => {
    const init = engine.init;
    init.mockRejectedValueOnce(new Error("offline"));
    const a = await mountLanyard(fakeHost() as never, { text: T }, DESK);
    expect(a.form).toBe("still");
    expect(init).toHaveBeenCalledTimes(1);
    const { engineReady } = await import("./rig");
    await expect(engineReady()).resolves.toBeUndefined();
  });
});
