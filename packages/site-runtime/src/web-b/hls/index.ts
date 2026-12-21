// An adaptive film for a section: a muted looping <video> fed by HLS
// (native, or hls.js when the browser lacks it), a phone that starts on
// the lowest rung, a film that pauses off screen, and a poster that is
// always the floor: if nothing can play, or the stream fails, the
// poster stays and the page is whole. `mountHls` returns { form,
// dispose } like the other web-b blocks, plus what the film is doing.
import { clientLine, shownDir }
  from "../../../../../org/client-arabic/lines";
import type { Env } from "../../capabilities";
import { attachEngine, detectSupport, planHls, type Attached, type Engine,
  type Form, type HlsFilm, type HlsPlan, type RungEvent, type Support,
  type AttachOptions } from "./player";

export * from "./player";

export type Lang = "en" | "ar";
export type State = "idle" | "loading" | "playing" | "poster";

export interface HlsOptions {
  host: HTMLElement; base: string; film: HlsFilm; env: Env; lang: Lang;
  prefer?: Engine; support?: Support; now?: () => number;
  bufferSeconds?: number;
  loadHls?: AttachOptions["loadHls"];
  onRung?: (e: RungEvent) => void; onState?: (s: State, why: string) => void;
}
export interface HlsHandle {
  form: Form; video: HTMLVideoElement; plan: HlsPlan;
  engine(): Engine; state(): State; rungs(): RungEvent[];
  play(): void; dispose(): void;
}

const WORDS: Record<Lang, string> = clientLine("site-words.play-film");
const CSS = `.mf-hls{position:relative;display:block}
.mf-hls video{display:block;width:100%;height:auto;background:#10141c}
.mf-hls__play{position:absolute;inset-block-end:12px;inset-inline-start:12px;
padding:8px 14px;font:600 14px/1 system-ui,sans-serif;cursor:pointer;
color:#f3f1ec;background:rgba(16,20,28,.85);border:1px solid #f3f1ec}
.mf-hls__play[hidden]{display:none}`;

function build(o: HlsOptions, poster: string) {
  const doc = o.host.ownerDocument;
  if (!doc.getElementById("mf-hls-style")) {
    const s = doc.createElement("style");
    s.id = "mf-hls-style"; s.textContent = CSS; doc.head.append(s);
  }
  const root = doc.createElement("div");
  root.className = "mf-hls";
  root.dir = shownDir(o.lang, "site-words.play-film");
  const video = doc.createElement("video");
  video.muted = true; video.loop = true; video.playsInline = true;
  video.preload = "none"; video.poster = poster;
  video.setAttribute("muted", ""); video.setAttribute("playsinline", "");
  const button = doc.createElement("button");
  button.type = "button"; button.className = "mf-hls__play";
  button.textContent = WORDS[o.lang]; button.hidden = true;
  root.append(video, button); o.host.append(root);
  return { root, video, button };
}

type Dom = ReturnType<typeof build>;
interface Run {
  start(): void; stop(): void; state(): State; engine(): Engine;
  rungs(): RungEvent[];
}

/** The base as a full address: a relative one is read against the
 * page, as a browser reads a link. */
function absolute(o: HlsOptions): string {
  return new URL(o.base, o.host.ownerDocument.baseURI).href;
}

function makeRun(o: HlsOptions, dom: Dom, plan: HlsPlan): Run {
  const url = (p: string) => new URL(p, absolute(o)).href;
  const now = o.now ?? (() => performance.now()), t0 = now();
  const rungs: RungEvent[] = [];
  let state: State = "idle", engine: Engine = plan.engine;
  let live: Attached | null = null, started = false;
  const set = (s: State, why: string) => {
    state = s; dom.root.dataset["state"] = s; o.onState?.(s, why); };
  const toPoster = (why: string) => {
    live?.destroy(); live = null; engine = "poster"; started = false;
    dom.video.pause(); dom.video.removeAttribute("src");
    dom.button.hidden = true; set("poster", why);
  };
  const start = () => {
    // a film that fell to the poster stays there
    if (started || plan.engine === "poster" || engine === "poster") return;
    started = true; dom.button.hidden = true; set("loading", plan.reason);
    const low = o.film.rungs[0]?.playlist ?? o.film.master;
    void attachEngine({ video: dom.video, plan, film: o.film,
      masterUrl: url(o.film.master), lowUrl: url(low),
      ...(o.loadHls ? { loadHls: o.loadHls } : {}),
      now: () => Math.round(now() - t0), onFail: toPoster,
      onRung: (e) => { rungs.push(e); o.onRung?.(e); } }).then((a) => {
      if (a && started) { live = a; void dom.video.play().catch(() => 0); }
      // taken down, or failed, while the engine was loading: it is
      // ours to end, or it keeps fetching and decoding for nothing
      else a?.destroy();
    });
  };
  dom.video.addEventListener("playing", () => set("playing", "playing"));
  if (plan.engine === "poster") set("poster", plan.reason);
  return { start, state: () => state, engine: () => engine,
    rungs: () => [...rungs], stop() { live?.destroy(); live = null;
      started = false; } };
}

// A held film waits for a press; a free one starts when it is seen
// and pauses when it leaves the screen.
function wire(plan: HlsPlan, dom: Dom, run: Run): () => void {
  if (plan.engine === "poster") return () => undefined;
  if (!plan.autoplay) {
    dom.button.hidden = false;
    dom.button.addEventListener("click", run.start);
    return () => undefined;
  }
  if (typeof IntersectionObserver === "undefined") {
    run.start(); return () => undefined;
  }
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) dom.video.pause();
    else { run.start(); void dom.video.play().catch(() => 0); }
  }));
  io.observe(dom.root);
  return () => io.disconnect();
}

export function mountHls(o: HlsOptions): HlsHandle {
  const dom = build(o, new URL(o.film.poster, absolute(o)).href);
  const support = o.support ?? detectSupport(dom.video);
  const base = planHls(o.env, support, o.film, o.prefer);
  const plan = o.bufferSeconds ? { ...base, bufferSeconds:
    o.bufferSeconds } : base;
  dom.root.dataset["form"] = plan.form;
  const run = makeRun(o, dom, plan);
  const unwire = wire(plan, dom, run);
  return { form: plan.form, video: dom.video, plan, engine: run.engine,
    state: run.state, rungs: run.rungs, play: run.start,
    dispose() { unwire(); run.stop(); dom.root.remove(); } };
}
