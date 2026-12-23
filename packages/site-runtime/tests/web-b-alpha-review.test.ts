// Review of cm-b-alpha: the video rung driven by a made-up DOM, so the
// scroll-in and scroll-out order of events can be set exactly.
import { describe, expect, it } from "vitest";
import { mountAlpha, sourcesFromManifest, WEBM_TYPE }
  from "../src/web-b/alpha";
import type { Env } from "../src/capabilities";

const env: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1280, dpr: 1 };

type Entry = { isIntersecting: boolean };
function dom() {
  const seen: { cb: (e: Entry[]) => void; observed: unknown[] }[] = [];
  const videos: any[] = [];
  class IO {
    rec: { cb: (e: Entry[]) => void; observed: unknown[] };
    constructor(cb: (e: Entry[]) => void) {
      this.rec = { cb, observed: [] }; seen.push(this.rec);
    }
    observe(t: unknown) { this.rec.observed.push(t); }
    disconnect() { this.rec.observed = []; }
  }
  const el = (tag: string): any => {
    const e: any = { tag, style: {}, attrs: {}, played: 0, paused: 0,
      listeners: {} as Record<string, () => void>,
      addEventListener(n: string, f: () => void) { e.listeners[n] = f; },
      setAttribute(k: string, v: string) { e.attrs[k] = v; },
      removeAttribute(k: string) { delete e[k]; },
      play() { e.played++; return Promise.resolve(); },
      pause() { e.paused++; }, load() {}, remove() {}, append() {} };
    if (tag === "video") videos.push(e);
    return e;
  };
  const doc: any = { createElement: el, defaultView: { IntersectionObserver:
    IO } };
  const host: any = { ownerDocument: doc, dataset: {},
    replaceChildren() {}, append() {} };
  return { host, seen, videos };
}
const webm = { canPlayType: (t: string) => (t === WEBM_TYPE ? "probably"
  : "") };
const sources = { webm: "/a.webm", poster: "/p.webp" };

/** The one observer the page made; a test that finds none fails. */
function observer(d: ReturnType<typeof dom>) {
  const o = d.seen[0];
  if (!o) throw new Error("the page made no observer");
  return o;
}

describe("the video loop follows the screen", () => {
  it("is paused when the last report says off screen", () => {
    const d = dom();
    mountAlpha(d.host, env, { sources, alt: "ring", support: webm });
    const v = d.videos[0];
    const before = v.paused;
    // two reports reach the page together: it came into view, then left
    observer(d).cb([{ isIntersecting: true }, { isIntersecting: false }]);
    expect(v.paused).toBeGreaterThan(before);
  });
  it("plays when the last report says on screen", () => {
    const d = dom();
    mountAlpha(d.host, env, { sources, alt: "ring", support: webm });
    const v = d.videos[0];
    observer(d).cb([{ isIntersecting: false }, { isIntersecting: true }]);
    const played = v.played;
    expect(played).toBeGreaterThanOrEqual(2);
    expect(v.paused).toBe(0);
  });
});

describe("a manifest base that is empty", () => {
  it("keeps names relative rather than sending them to the root", () => {
    const s = sourcesFromManifest({ webm: "r.webm", mov: null,
      poster: "r-seq/0001.webp",
      sequence: { pattern: "r-seq/%04d.webp", count: 8 } }, "");
    expect(s.webm).toBe("r.webm");
    expect(s.sequence?.src(1)).toBe("r-seq/0002.webp");
  });
});
