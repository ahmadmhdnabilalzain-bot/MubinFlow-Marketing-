// Review of cm-b-hls: the block's life when it is taken down, or the
// stream fails, while the engine is still loading. A made-up DOM; no
// browser, no network.
import { describe, expect, it } from "vitest";
import type Hls from "hls.js";
import type { Env } from "../src/capabilities";
import { mountHls, type HlsFilm } from "../src/web-b/hls";

const ENV: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1440, dpr: 1 };
const FILM: HlsFilm = { master: "master.m3u8", poster: "poster.jpg",
  rungs: [{ name: "r360", width: 640, height: 360, bandwidth: 7e5,
    averageBandwidth: 5e5, playlist: "r360/index.m3u8" }] };

function dom() {
  const el = (tag: string): any => {
    const e: any = { tag, style: {}, dataset: {}, listeners: {} as
      Record<string, () => void>, attrs: {}, children: [], removed: false,
    addEventListener(n: string, f: () => void) { e.listeners[n] = f; },
    removeEventListener(n: string) { delete e.listeners[n]; },
    setAttribute(k: string, v: string) { e.attrs[k] = v; },
    removeAttribute(k: string) { delete e[k]; },
    append(...c: unknown[]) { e.children.push(...c); },
    play() { return Promise.resolve(); }, pause() {}, load() {},
    remove() { e.removed = true; } };
    return e;
  };
  const doc: any = { createElement: el, getElementById: () => null,
    head: { append() {} }, baseURI: "http://site.test/page/" };
  const host: any = { ownerDocument: doc, append() {} };
  return host;
}

function fakeHls(failAtOnce = false) {
  const log = { made: 0, destroyed: 0 };
  class H {
    static Events = { LEVEL_SWITCHED: "ls", ERROR: "er" };
    bandwidthEstimate = 0; currentLevel = -1;
    constructor() { log.made++; }
    on(ev: string, cb: (e: unknown, d: unknown) => void) {
      if (failAtOnce && ev === "er") {
        cb(null, { fatal: true, type: "network", details: "gone" });
      }
    }
    loadSource() {} attachMedia() {}
    destroy() { log.destroyed++; }
  }
  return { log, H: H as unknown as typeof Hls };
}
const open = (loadHls: () => Promise<typeof Hls>) => mountHls({
  host: dom(), base: "http://site.test/film/", film: FILM, env: ENV,
  lang: "en", prefer: "hlsjs", support: { native: false, hlsjs: true },
  loadHls });

describe("taking the film down while its engine is still loading", () => {
  it("destroys the engine that arrives late", async () => {
    const { log, H } = fakeHls();
    let release!: () => void;
    const h = open(() => new Promise((res) => { release = () => res(H); }));
    h.dispose();
    release();
    await new Promise((r) => setTimeout(r, 10));
    expect(log.made).toBe(1);
    expect(log.destroyed).toBe(1);
  });
  it("destroys an engine whose stream failed as it attached", async () => {
    const { log, H } = fakeHls(true);
    const states: string[] = [];
    const h = mountHls({ host: dom(), base: "http://site.test/film/",
      film: FILM, env: ENV, lang: "en", prefer: "hlsjs",
      support: { native: false, hlsjs: true },
      loadHls: () => Promise.resolve(H),
      onState: (s) => states.push(s) });
    await new Promise((r) => setTimeout(r, 10));
    expect(states.at(-1)).toBe("poster");
    expect(h.engine()).toBe("poster");
    expect(log.destroyed).toBe(log.made);
    h.dispose();
  });
  it("does not start again after it fell to the poster", async () => {
    const { log, H } = fakeHls(true);
    const h = mountHls({ host: dom(), base: "http://site.test/film/",
      film: FILM, env: ENV, lang: "en", prefer: "hlsjs",
      support: { native: false, hlsjs: true },
      loadHls: () => Promise.resolve(H) });
    await new Promise((r) => setTimeout(r, 10));
    h.play(); h.play();
    await new Promise((r) => setTimeout(r, 10));
    expect(log.made).toBe(1);
    h.dispose();
  });
});

describe("a poster path given as a relative base", () => {
  it("is resolved against the page, not thrown", () => {
    const h = mountHls({ host: dom(), base: "/film/", film: FILM, env: ENV,
      lang: "en", prefer: "hlsjs", support: { native: false, hlsjs: false } });
    expect(h.video.poster).toBe("http://site.test/film/poster.jpg");
    h.dispose();
  });
});
