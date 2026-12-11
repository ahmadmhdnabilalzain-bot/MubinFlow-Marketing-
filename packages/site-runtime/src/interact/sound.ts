// A sound layer that is off by default. Nothing is created until the
// reader turns it on with the visible toggle (a browser needs that
// gesture anyway). Tones are synthesised with Web Audio, so there are
// no audio files to load or license. Without Web Audio the toggle is
// not drawn and play() does nothing.
import type { Env } from "../capabilities";
import { clamp } from "./math";

export interface Tone { freq: number; ms: number; type: OscillatorType;
  gain: number; slideTo?: number }
export const TONES: Record<string, Tone> = {
  tick: { freq: 880, ms: 60, type: "sine", gain: 0.08 },
  open: { freq: 392, ms: 180, type: "triangle", gain: 0.1, slideTo: 587 },
  close: { freq: 587, ms: 180, type: "triangle", gain: 0.1, slideTo: 392 },
};

export interface SoundOptions {
  labels: { on: string; off: string }; // supplied in the page language
  volume?: number; // 0..1, default 0.6
}
export interface Sound {
  enabled: () => boolean;
  toggle: () => boolean;
  play: (name: keyof typeof TONES | string) => void;
  dispose: () => void;
}

const STYLE = "position:fixed;inset-block-end:1rem;inset-inline-end:1rem;" +
  "min-inline-size:44px;min-block-size:44px;z-index:2147482000;" +
  "border-radius:999px;border:2px solid currentColor;" +
  "background:Canvas;color:CanvasText;font:inherit;cursor:pointer";

export const soundSupported = (win: Window = window): boolean =>
  typeof (win as unknown as { AudioContext?: unknown }).AudioContext ===
    "function";

export const peakGain = (t: Tone, vol: number): number =>
  clamp(t.gain * vol, 0.0001, 1);

export function mountSound(env: Env, o: SoundOptions,
  doc: Document = document): Sound | null {
  void env; // sound is not motion: reduced motion does not silence the
  // choice, but it stays off until chosen either way.
  const win = doc.defaultView;
  if (!win || !soundSupported(win)) return null;
  const vol = clamp(o.volume ?? 0.6, 0, 1);
  const btn = doc.createElement("button");
  btn.type = "button";
  btn.className = "mf-sound";
  btn.style.cssText = STYLE;
  let ctx: AudioContext | null = null, on = false;
  const sync = () => {
    btn.setAttribute("aria-pressed", String(on));
    btn.textContent = on ? o.labels.on : o.labels.off;
  };
  const toggle = () => {
    on = !on;
    if (on) {
      ctx ??= new (win as unknown as { AudioContext: typeof AudioContext })
        .AudioContext();
      void ctx.resume();
    } else void ctx?.suspend();
    sync();
    return on;
  };
  const hide = () => { if (doc.hidden) void ctx?.suspend();
    else if (on) void ctx?.resume(); };
  const play = (name: string) => {
    const t = TONES[name];
    if (!on || !ctx || !t) return;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    const t0 = ctx.currentTime, d = t.ms / 1000;
    osc.type = t.type;
    osc.frequency.setValueAtTime(t.freq, t0);
    if (t.slideTo) osc.frequency.linearRampToValueAtTime(t.slideTo, t0 + d);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(peakGain(t, vol), t0 + 0.01);
    g.gain.linearRampToValueAtTime(0.0001, t0 + d);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + d);
  };
  btn.addEventListener("click", toggle);
  doc.addEventListener("visibilitychange", hide);
  sync();
  doc.body.append(btn);
  return { enabled: () => on, toggle, play,
    dispose() {
      btn.remove();
      doc.removeEventListener("visibilitychange", hide);
      void ctx?.close();
      ctx = null; on = false;
    } };
}
