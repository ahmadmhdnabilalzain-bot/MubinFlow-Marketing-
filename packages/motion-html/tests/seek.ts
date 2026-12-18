// Runs the real animation runtime (src/runtime.ts) against a stub of
// the page, so a test reads where an element is at any time without a
// browser. The runtime draws from the time alone, as in a render.
import { runtimeScript, type Anim } from "../src/runtime";

type Style = Record<string, string>;
export type Seek = (t: number) => (sel: string) => State;
export type State = { x: number; y: number; scale: number;
  opacity: number };

export function seeker(anims: Anim[]): Seek {
  const els = new Map<string, Style>();
  let onSeek: ((e: { detail: { time: number } }) => void) | undefined;
  const win = { __anims: anims,
    addEventListener: (_n: string, h: typeof onSeek) => { onSeek = h; } };
  const doc = { querySelectorAll: (sel: string) => {
    if (!els.has(sel)) els.set(sel, {});
    return [{ style: els.get(sel)! }];
  } };
  new Function("window", "document", "getComputedStyle", runtimeScript)(
    win, doc, () => ({ direction: "ltr" }));
  return (t) => {
    onSeek!({ detail: { time: t } });
    return (sel) => {
      const s = els.get(sel);
      if (!s) throw new Error(`nothing animates ${sel}`);
      const m = /translate\(([-\d.e]+)px,([-\d.e]+)px\) scale\(([-\d.e]+)\)/
        .exec(s["transform"] ?? "");
      return { x: Number(m?.[1] ?? 0), y: Number(m?.[2] ?? 0),
        scale: Number(m?.[3] ?? 1), opacity: Number(s["opacity"] ?? 1) };
    };
  };
}
