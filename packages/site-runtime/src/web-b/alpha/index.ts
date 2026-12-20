// A cut-out product loop that keeps its transparency. The page holds
// the still from the first byte; the loop replaces it where the browser
// can play a type that carries alpha, falls to the image sequence that
// the scroll block already plays, and falls back to the still when a
// file fails. The loop pauses when it is off screen.
import { mountSequence } from "../../scroll/sequence";
import type { Env } from "../../capabilities";
import {
  pickAlpha, type AlphaChoice, type AlphaSources, type Rung, type Support,
} from "./pick";

export * from "./pick";

export interface AlphaOptions {
  sources: AlphaSources;
  /** Spoken description of the product; the loop is an image to it. */
  alt: string;
  /** The tall section a sequence scrolls through; default the host. */
  section?: HTMLElement;
  support?: Support;
}
export interface AlphaBlock {
  /** The rung on screen now. */
  rung: () => Rung;
  choice: AlphaChoice;
  /** Rungs that failed, with the reason, in order. */
  failed: () => string[];
  dispose: () => void;
}

const MIME: Record<string, string> = {
  mov: 'video/quicktime; codecs="hvc1"', webm: "video/webm" };

export function mountAlpha(host: HTMLElement, env: Env,
  o: AlphaOptions): AlphaBlock {
  const doc = host.ownerDocument;
  const support = o.support ?? doc.createElement("video");
  const choice = pickAlpha(support, o.sources, env);
  const ladder = [...choice.ladder], failed: string[] = [];
  let current: Rung = "still", undo: () => void = () => undefined;
  const show = (r: Rung): void => {
    undo();
    current = r;
    host.dataset["alphaRung"] = r;
    undo = start(host, r, env, o, (why) => {
      failed.push(`${r}: ${why}`);
      ladder.shift();
      show(ladder[0] ?? "still");
    });
  };
  show(ladder[0] ?? "still");
  return { rung: () => current, choice, failed: () => failed,
    dispose: () => { undo(); host.replaceChildren(); } };
}

function start(host: HTMLElement, r: Rung, env: Env, o: AlphaOptions,
  fail: (why: string) => void): () => void {
  host.replaceChildren();
  if (r === "mov" || r === "webm") return video(host, r, o, fail);
  if (r === "sequence") return sequence(host, env, o, fail);
  const img = host.ownerDocument.createElement("img");
  img.src = o.sources.poster;
  img.alt = o.alt;
  img.style.cssText = "display:block;inline-size:100%;block-size:auto";
  host.append(img);
  return () => img.remove();
}

function video(host: HTMLElement, r: "mov" | "webm", o: AlphaOptions,
  fail: (why: string) => void): () => void {
  const v = host.ownerDocument.createElement("video");
  v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true;
  v.poster = o.sources.poster;
  v.setAttribute("role", "img");
  v.setAttribute("aria-label", o.alt);
  v.style.cssText = "display:block;inline-size:100%;block-size:auto";
  v.addEventListener("error", () => fail(`${MIME[r]} did not play`),
    { once: true });
  v.src = (r === "mov" ? o.sources.mov : o.sources.webm) as string;
  host.append(v);
  v.play().catch(() => undefined);
  const win = host.ownerDocument.defaultView;
  const seen = win && "IntersectionObserver" in win
    ? new win.IntersectionObserver((entries) => {
      // reports can arrive together; the latest is where the loop is
      if (entries.at(-1)?.isIntersecting) v.play().catch(() => undefined);
      else v.pause();
    }) : null;
  seen?.observe(v);
  return () => { seen?.disconnect(); v.pause(); v.removeAttribute("src");
    v.load(); v.remove(); };
}

function sequence(host: HTMLElement, env: Env, o: AlphaOptions,
  fail: (why: string) => void): () => void {
  const seq = o.sources.sequence;
  if (!seq) {
    queueMicrotask(() => fail("no sequence given"));
    return () => undefined;
  }
  const c = host.ownerDocument.createElement("canvas");
  c.setAttribute("role", "img");
  c.setAttribute("aria-label", o.alt);
  c.style.cssText = "display:block;inline-size:100%;block-size:100%";
  host.append(c);
  clearBeforeDraw(c);
  const b = mountSequence(c, o.section ?? host, env,
    { count: seq.count, src: seq.src, stillFrame: 0 });
  return () => { b.dispose(); c.remove(); };
}

// The scroll block paints each frame over the last, which is right for
// photographs and wrong for a cut-out: the old frame would show through
// the new one's empty parts. Wipe the canvas before every frame.
function clearBeforeDraw(c: HTMLCanvasElement): void {
  const ctx = c.getContext("2d");
  if (!ctx) return;
  const paint = ctx.drawImage.bind(ctx) as (...a: unknown[]) => void;
  ctx.drawImage = ((...a: unknown[]) => {
    ctx.clearRect(0, 0, c.width, c.height);
    paint(...a);
  }) as typeof ctx.drawImage;
}
