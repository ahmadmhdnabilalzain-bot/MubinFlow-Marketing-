// A stop button for stages that play by themselves for over five
// seconds: reachable by keyboard and touch, named in the page's
// language. With less motion asked for, nothing plays and none shows.
import type { Stages } from "./stages";
import type { StagesSpec } from "./types";

// The gated lines ui-words.pause and ui-words.play (org/client-arabic),
// copied so that a page does not carry the store; a test keeps them equal.
export const WORDS = { en: ["Pause", "Play"],
  ar: ["إيقاف مؤقت", "تشغيل"] } as const;
const STYLE = "position:absolute;inset-block-end:8px;inset-inline-end:8px;"
  + "min-width:44px;min-height:44px;padding:0 12px;border-radius:22px;"
  + "border:1px solid #fff;background:rgba(0,0,0,.72);color:#fff;"
  + "font:14px system-ui,sans-serif;cursor:pointer;z-index:1";

const total = (s: StagesSpec): number =>
  Math.max(0, ...s.stages.map((g) => g.at + (g.duration ?? 0)));

export const playsLong = (s: StagesSpec): boolean =>
  s.autoplay !== false && (!!s.loopMs || total(s) > 5000);

export function wirePause(el: HTMLElement, b: Stages, s: StagesSpec,
  win: Window, kick: () => void, cleanups: (() => void)[]): void {
  const doc = el.ownerDocument;
  if (!doc?.createElement) return;
  const lang = el.closest("[lang]")?.getAttribute("lang") ?? "";
  const [stop, go] = WORDS[/^ar/i.test(lang) ? "ar" : "en"];
  const placed = el.style.position;
  if (win.getComputedStyle(el).position === "static")
    el.style.position = "relative";
  const button = doc.createElement("button");
  button.type = "button";
  button.textContent = stop;
  button.style.cssText = STYLE;
  button.onclick = () => {
    if (b.playing) b.pause();
    else {
      if (!s.loopMs && b.time >= total(s)) b.seek(0);
      b.play();
    }
    button.textContent = b.playing ? stop : go;
    kick();
  };
  el.append(button);
  const m = win.matchMedia?.("(prefers-reduced-motion: reduce)");
  const hide = () => { button.hidden = !!m?.matches; };
  m?.addEventListener?.("change", hide);
  cleanups.push(() => {
    m?.removeEventListener?.("change", hide);
    button.remove();
    el.style.position = placed;
  });
}
