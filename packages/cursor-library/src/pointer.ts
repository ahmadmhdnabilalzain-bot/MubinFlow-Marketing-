// The base of every pointer-art cursor: art drawn at the pointer, its
// origin at the hotspot, with smoothed hover and press and a bank
// angle that follows the direction of travel. The cursor replaces the
// native pointer while it shows.
import { clamp, damp, num, rgb } from "./math";
import type { G } from "./draw";
import type { MarketingCursorDef, MarketingCursorExtra,
  MarketingCursorInstance, MarketingCursorKind, MarketingCursorSwitch,
  MarketingFrame } from "./types";
import type { Trio } from "./colours";
import { INK, PAPER } from "./colours";

export type Art = { c: Trio; t: number; hover: number; press: number;
  bank: number; speed: number; s: Record<string, unknown> };

export type PointerSpec = { id: string; name: string; about: string;
  colours: Trio; hotspot: readonly [number, number];
  extras?: readonly MarketingCursorExtra[]; kind?: MarketingCursorKind;
  switches?: readonly MarketingCursorSwitch[];
  /** No sticker shadow (art that is already a shadow, or light). */
  flat?: boolean;
  /** Draw the art; the origin is the hotspot, 1 unit = 1 pixel. */
  art: (g: G, a: Art) => void;
  /** Bank in radians per px/s of sideways speed; 0 for none. */
  bank?: number };

/** A rim colour that reads against the fill. */
export function rimOf(hex: string): string {
  const [r, g, b] = rgb(hex);
  return (r * 0.3 + g * 0.6 + b * 0.1) > 140 ? INK : PAPER;
}

export function marketingPointer(p: PointerSpec): MarketingCursorDef {
  return { id: p.id, name: p.name, kind: p.kind ?? "pointer",
    about: p.about, colours: p.colours, extras: p.extras ?? [],
    switches: [...(p.flat ? [] : [{ key: "shadow", label: "Hard shadow",
      default: true }]), ...(p.switches ?? [])],
    hotspot: p.hotspot, create: (m) => {
      let hover = 0, press = 0, bank = 0;
      const inst: MarketingCursorInstance = {
        replaces: true,
        step(f: MarketingFrame) {
          hover = damp(hover, f.hover ? 1 : 0, 14, f.dt);
          press = damp(press, f.down ? 1 : 0, 22, f.dt);
          const want = p.bank ? clamp(f.vx * p.bank * 0.012, -0.5, 0.5) : 0;
          bank = damp(bank, want, 9, f.dt);
        },
        draw(g, f) {
          if (!f.inside) return;
          const size = num(m.s, "size");
          g.save(); g.translate(f.x, f.y); g.scale(size, size);
          if (m.s["shadow"] === true) {
            g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 0;
            const k = g.getTransform().a;
            g.shadowOffsetX = 1.8 * k; g.shadowOffsetY = 2.6 * k;
          }
          p.art(g, { c: [String(m.s["colour0"]), String(m.s["colour1"]),
            String(m.s["colour2"])], t: f.t, hover, press, bank,
          speed: f.speed, s: m.s });
          g.restore();
        },
      };
      return inst;
    } };
}
