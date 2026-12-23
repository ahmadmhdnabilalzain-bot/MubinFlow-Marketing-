import { describe, expect, it, vi } from "vitest";
import { createCameraGate, CAMERA_CONSTRAINTS } from "./consent";
import { decide, undecided, type ConsentState, type Store } from
  "../../consent";

const click = { isTrusted: true, type: "click" };
function track() { return { stop: vi.fn() }; }
function stream(n = 1) {
  const tracks = Array.from({ length: n }, track);
  return { tracks, s: { getTracks: () => tracks } as unknown as MediaStream };
}
function media(impl: () => Promise<MediaStream>) {
  return { getUserMedia: vi.fn(impl) };
}
function fakeStore(): Store & { push: (s: ConsentState) => void } {
  const subs = new Set<(s: ConsentState) => void>();
  return {
    get: () => undecided(), set: () => {}, allows: () => false,
    subscribe(fn) { subs.add(fn); return () => { subs.delete(fn); }; },
    push(s) { for (const f of subs) f(s); },
  };
}

describe("camera gate: no call before a clear press", () => {
  it("makes no camera call on creation, subscribe, stop or dispose", () => {
    const m = media(async () => stream().s);
    const g = createCameraGate({ media: m });
    g.subscribe(() => {}); g.stop(); g.dispose();
    expect(m.getUserMedia).not.toHaveBeenCalled();
    expect(g.state()).toBe("idle");
  });
  it("ignores a script-made click and a key event", async () => {
    const m = media(async () => stream().s);
    const g = createCameraGate({ media: m });
    expect(await g.request({ isTrusted: false, type: "click" })).toBeNull();
    expect(await g.request({ isTrusted: true, type: "keydown" })).toBeNull();
    expect(m.getUserMedia).not.toHaveBeenCalled();
    expect(g.state()).toBe("idle");
  });
  it("asks once, for video only, on a trusted click", async () => {
    const m = media(async () => stream().s);
    const g = createCameraGate({ media: m });
    const seen: string[] = [];
    g.subscribe((s) => seen.push(s));
    const a = g.request(click), b = g.request(click);
    await Promise.all([a, b]);
    expect(m.getUserMedia).toHaveBeenCalledTimes(1);
    expect(m.getUserMedia).toHaveBeenCalledWith(CAMERA_CONSTRAINTS);
    expect(CAMERA_CONSTRAINTS.audio).toBe(false);
    expect(seen).toEqual(["asking", "live"]);
  });
});

describe("camera gate: denial and stopping", () => {
  it("a refusal is denied; a missing camera is unavailable", async () => {
    const no = media(() => Promise.reject(
      Object.assign(new Error("x"), { name: "NotAllowedError" })));
    const g1 = createCameraGate({ media: no });
    expect(await g1.request(click)).toBeNull();
    expect(g1.state()).toBe("denied");
    const none = media(() => Promise.reject(
      Object.assign(new Error("x"), { name: "NotFoundError" })));
    const g2 = createCameraGate({ media: none });
    await g2.request(click);
    expect(g2.state()).toBe("unavailable");
    const g3 = createCameraGate({ media: null });
    await g3.request(click);
    expect(g3.state()).toBe("unavailable");
  });
  it("stop ends every track and goes back to idle", async () => {
    const { tracks, s } = stream(2);
    const g = createCameraGate({ media: media(async () => s) });
    await g.request(click);
    expect(g.state()).toBe("live");
    g.stop();
    for (const t of tracks) expect(t.stop).toHaveBeenCalledTimes(1);
    expect(g.state()).toBe("idle");
  });
  it("a stream that arrives after leaving is ended at once", async () => {
    const { tracks, s } = stream();
    let release: (v: MediaStream) => void = () => {};
    const m = media(() => new Promise((r) => { release = r; }));
    const g = createCameraGate({ media: m });
    const p = g.request(click);
    expect(g.state()).toBe("asking");
    g.stop();
    release(s);
    expect(await p).toBeNull();
    expect(tracks[0]!.stop).toHaveBeenCalled();
    expect(g.state()).toBe("idle");
  });
  it("withdrawing the cookie choice stops a running camera", async () => {
    const store = fakeStore();
    const { tracks, s } = stream();
    const g = createCameraGate({ media: media(async () => s), store });
    await g.request(click);
    store.push(decide({ analytics: true }));
    expect(g.state()).toBe("live");
    store.push(undecided());
    expect(g.state()).toBe("idle");
    expect(tracks[0]!.stop).toHaveBeenCalled();
  });
});
