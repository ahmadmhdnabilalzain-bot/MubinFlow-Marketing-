// Guide cursors: the measuring crosshair, the viewfinder ring that
// snaps to elements, the shared-file teammate and the text tape.
import { box, dot, glow, line, MONO, tag } from "../draw";
import { clamp, damp, lerp, num, rgba, TAU } from "../math";
import { MarketingHistory } from "../sim/history";
import { COOL, GREEN, ON_DARK, WARM } from "../colours";
import type { MarketingCursorDef } from "../types";

const pad4 = (n: number): string => String(Math.round(n))
  .padStart(4, "0");

export const CROSSHAIR: MarketingCursorDef = { id: "crosshair",
  name: "Crosshair", kind: "field", colours: WARM,
  about: "Hairlines across the whole area with a ruler marked every 8 "
    + "px around the pointer that fades out at its ends, a signal dot on "
    + "the exact spot and a boxed x and y readout that flips sides at "
    + "the edge.",
  extras: [
    { key: "tick", label: "Tick spacing", min: 4, max: 24, step: 1,
      default: 8 },
    { key: "reach", label: "Ruler reach", min: 40, max: 400, step: 10,
      default: 160 },
    { key: "hair", label: "Hairline", min: 0, max: 1, step: 0.05,
      default: 0.28 },
    { key: "ease", label: "Ease", min: 4, max: 60, step: 1, default: 26 }],
  create: (m) => {
    let x = -1, y = -1;
    return { replaces: true,
      step(f) {
        if (x < 0) { x = f.x; y = f.y; }
        x = damp(x, f.x, num(m.s, "ease"), f.dt);
        y = damp(y, f.y, num(m.s, "ease"), f.dt);
      },
      draw(g, f) {
        if (!f.inside) return;
        const c0 = String(m.s["colour0"]), c1 = String(m.s["colour1"]);
        const t = num(m.s, "tick"), reach = num(m.s, "reach");
        const px = Math.round(x) + 0.5, py = Math.round(y) + 0.5;
        g.lineWidth = 1;
        line(g, 0, py, f.w, py, rgba(c0, num(m.s, "hair")));
        line(g, px, 0, px, f.h, rgba(c0, num(m.s, "hair")));
        for (let d = -reach; d <= reach; d += t) {
          const k = 1 - Math.abs(d) / reach, idx = Math.round(d / t);
          const L = idx % 5 === 0 ? 8 : 4;
          const wave = 0.7 + 0.3 * Math.sin(Math.abs(d) * 0.07 - f.t * 6);
          const col = rgba(idx === 0 ? c1 : c0, (0.15 + 0.7 * k) * wave);
          line(g, Math.round(x + d) + 0.5, py - L, Math.round(x + d) + 0.5,
            py + L, col);
          line(g, px - L, Math.round(y + d) + 0.5, px + L,
            Math.round(y + d) + 0.5, col);
        }
        const ring = (f.down ? 4 : 6 + Math.sin(f.t * 4) * 1.2)
          * num(m.s, "size");
        g.strokeStyle = c1; g.lineWidth = 1.4; g.beginPath();
        g.arc(x, y, ring, 0, TAU); g.stroke();
        if (f.down) { g.fillStyle = rgba(c1, 0.25); g.fill();
          g.strokeStyle = rgba(c1, 0.5); g.beginPath();
          g.arc(x, y, ring + 9 + (f.held * 40) % 18, 0, TAU); g.stroke(); }
        glow(g, x, y, 12, c1, 0.5);
        dot(g, x, y, 2.4 * num(m.s, "size"), c1);
        const label = `x ${pad4(f.x)}  y ${pad4(f.y)}`;
        const flipX = x > f.w - 150, flipY = y > f.h - 40;
        g.font = MONO;
        const w = g.measureText(label).width + 16;
        const bx = flipX ? x - 16 - w : x + 16, by = flipY ? y - 38 : y + 16;
        g.fillStyle = "rgba(16,21,28,.9)"; g.beginPath();
        box(g, bx, by, w, 22, 3); g.fill();
        g.strokeStyle = rgba(c1, 0.8); g.lineWidth = 1; g.stroke();
        g.fillStyle = c0; g.textBaseline = "middle";
        g.fillText(label, bx + 8, by + 11.5);
      },
    };
  } };

type Box = { x0: number; y0: number; x1: number; y1: number };

export const DOT_RING: MarketingCursorDef = { id: "dot-ring",
  name: "Dot and viewfinder", kind: "field", colours: ON_DARK,
  about: "A signal dot sits on the pointer inside four viewfinder "
    + "corners. Over a link or button the corners snap to its edges and "
    + "read out its size in pixels.",
  extras: [
    { key: "ring", label: "Ring size", min: 10, max: 60, step: 1,
      default: 22 },
    { key: "arm", label: "Corner arm", min: 3, max: 16, step: 1,
      default: 7 },
    { key: "snap", label: "Snap speed", min: 4, max: 40, step: 1,
      default: 18 }],
  create: (m) => {
    let b: Box | null = null, pad = 0;
    return { replaces: true,
      step(f) {
        const r = num(m.s, "ring") * num(m.s, "size");
        const t: Box = f.hover ? { x0: f.hover.x - 4, y0: f.hover.y - 4,
          x1: f.hover.x + f.hover.w + 4, y1: f.hover.y + f.hover.h + 4 }
          : { x0: f.x - r, y0: f.y - r, x1: f.x + r, y1: f.y + r };
        const k = num(m.s, "snap");
        b = b ? { x0: damp(b.x0, t.x0, k, f.dt), y0: damp(b.y0, t.y0, k,
          f.dt), x1: damp(b.x1, t.x1, k, f.dt), y1: damp(b.y1, t.y1, k,
          f.dt) } : t;
        pad = damp(pad, f.hover ? 1 : 0, 12, f.dt);
      },
      draw(g, f) {
        if (!f.inside || !b) return;
        const a = num(m.s, "arm"), c0 = String(m.s["colour0"]);
        const c1 = String(m.s["colour1"]);
        g.strokeStyle = c0; g.lineWidth = 1.6; g.lineCap = "square";
        g.beginPath();
        for (const [x, y, sx, sy] of [[b.x0, b.y0, 1, 1], [b.x1, b.y0, -1,
          1], [b.x0, b.y1, 1, -1], [b.x1, b.y1, -1, -1]] as const) {
          g.moveTo(x + sx * a, y); g.lineTo(x, y); g.lineTo(x, y + sy * a);
        }
        g.stroke();
        if (pad > 0.05) { g.fillStyle = rgba(c1, 0.08 * pad);
          g.fillRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0); }
        glow(g, f.x, f.y, 14, c1, 0.4);
        dot(g, f.x, f.y, 3, c1);
        if (f.hover && pad > 0.2) tag(g, `${Math.round(f.hover.w)} × `
          + `${Math.round(f.hover.h)}`, b.x0, b.y1 + 6, "rgba(16,21,28,.88)",
        rgba(c1, pad));
      },
    };
  } };

export const FIGMA: MarketingCursorDef = { id: "figma", name: "Presence",
  kind: "pointer", colours: COOL,
  about: "A teammate in a shared file: a sharp dart in their signal "
    + "colour and a cut-corner presence tag on a leader line, with a "
    + "live readout of where they are or how fast they move.",
  extras: [
    { key: "lead", label: "Leader length", min: 8, max: 60, step: 1,
      default: 22 },
    { key: "lag", label: "Tag lag", min: 2, max: 30, step: 1, default: 12 }],
  texts: [{ key: "name", label: "Name", default: "Lina", max: 16 }],
  switches: [{ key: "speedReadout", label: "Show speed, not position",
    default: false }],
  create: (m) => {
    let tx = 0, ty = 0;
    return { replaces: true,
      step(f) { tx = damp(tx, f.x, num(m.s, "lag"), f.dt);
        ty = damp(ty, f.y, num(m.s, "lag"), f.dt); },
      draw(g, f) {
        if (!f.inside) return;
        const c = String(m.s["colour1"]), s = num(m.s, "size");
        const L = num(m.s, "lead");
        const ex = tx + L * 0.8, ey = ty + L;
        line(g, f.x + 6, f.y + 14, ex, ey, rgba(c, 0.8), 1);
        g.save(); g.translate(f.x, f.y); g.scale(s, s); g.beginPath();
        g.moveTo(0, 0); g.lineTo(5, 17); g.lineTo(8, 10); g.lineTo(15, 7);
        g.closePath(); g.fillStyle = c; g.fill();
        g.strokeStyle = "#10151c"; g.lineWidth = 1.2; g.stroke();
        g.restore();
        const txt = String(m.s["name"]) + (m.s["speedReadout"]
          ? `  ${Math.round(f.speed)} px/s`
          : `  ${Math.round(f.x)},${Math.round(f.y)}`);
        g.font = "11px ui-monospace,Menlo,monospace";
        const w = g.measureText(txt).width + 14;
        g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex + w - 6, ey);
        g.lineTo(ex + w, ey + 6); g.lineTo(ex + w, ey + 20);
        g.lineTo(ex + 6, ey + 20); g.lineTo(ex, ey + 14); g.closePath();
        g.fillStyle = c; g.fill();
        g.fillStyle = "#10151c"; g.textBaseline = "middle";
        g.fillText(txt, ex + 7, ey + 10.5);
      },
    };
  } };

export const TEXT_FLAG: MarketingCursorDef = { id: "text-flag",
  name: "Text flag", kind: "text", colours: WARM,
  about: "Your words print along the path like a ticker tape: "
    + "monospaced letters run on a fine rule behind the pointer, the "
    + "newest one lit in the signal colour; the tape stays upright and "
    + "reads left to right in either direction.",
  extras: [
    { key: "space", label: "Letter spacing", min: 8, max: 60, step: 1,
      default: 26 },
    { key: "fontPx", label: "Font size", min: 8, max: 40, step: 1,
      default: 20 },
    { key: "life", label: "Life", min: 0.5, max: 5, step: 0.1,
      default: 2.2 }],
  texts: [{ key: "words", label: "Words", default: "MUBINFLOW  ", max: 40 }],
  create: (m) => {
    type L = { x: number; y: number; t: number; ch: string };
    const letters: L[] = [];
    const path = new MarketingHistory(400);
    let lx = 0, ly = 0, run = 0, n = 0, dir = 1, on = false;
    // Joined scripts lose their shapes if cut into letters.
    const joined = /\p{Script=Arabic}/u.test(String(m.s["words"]));
    return {
      alive: () => letters.length > 0,
      step(f) {
        const words = String(m.s["words"]) || " ";
        const units = joined ? words.split(/\s+/).filter(Boolean)
          : [...words];
        if (f.inside) {
          if (on) {
            const d = Math.hypot(f.x - lx, f.y - ly);
            if (Math.abs(f.x - lx) > 1.5 && Math.sign(f.x - lx) !== dir) {
              dir = Math.sign(f.x - lx); n = 0; }
            run += d;
            const L = units.length;
            // Arabic reads from the right, so the tape is laid that way.
            const forward = joined ? dir < 0 : dir > 0;
            const unit = units[forward ? n % L : L - 1 - (n % L)] ?? " ";
            const room = joined ? unit.length * num(m.s, "fontPx") * 0.5 : 0;
            if (run >= num(m.s, "space") + room) { run = 0;
              letters.push({ x: f.x, y: f.y, t: f.t, ch: unit }); n++; }
            path.push(f.x, f.y, f.t);
          }
          lx = f.x; ly = f.y; on = true;
        } else on = false;
        const life = num(m.s, "life");
        while (letters.length && f.t - letters[0]!.t > life) letters.shift();
        path.prune(f.t, life);
      },
      draw(g, f) {
        const life = num(m.s, "life"), mk = path.marks;
        const c0 = String(m.s["colour0"]), c1 = String(m.s["colour1"]);
        for (let i = 1; i < mk.length; i++)
          line(g, mk[i - 1]!.x, mk[i - 1]!.y, mk[i]!.x, mk[i]!.y, rgba(c0,
            0.5 * (1 - (f.t - mk[i]!.t) / life)), 1.4);
        g.font = `700 ${num(m.s, "fontPx") * num(m.s, "size")}px `
          + "ui-monospace,Menlo,monospace";
        g.textAlign = "center"; g.textBaseline = "middle";
        letters.forEach((l, i) => {
          const k = clamp(1 - (f.t - l.t) / life, 0, 1);
          const last = i === letters.length - 1;
          const fs = num(m.s, "fontPx") * num(m.s, "size");
          g.fillStyle = rgba("#10151c", 0.82 * k); g.beginPath();
          const wide = Math.max(fs * 0.9,
            joined ? g.measureText(l.ch).width + fs * 0.4 : 0);
          box(g, l.x - wide / 2, l.y - 14 - fs * 0.62, wide, fs * 1.24, 4);
          g.fill();
          g.strokeStyle = rgba(last ? c1 : c0, 0.35 * k); g.lineWidth = 1;
          g.stroke();
          g.shadowColor = last ? c1 : "transparent";
          g.shadowBlur = last ? 12 * g.getTransform().a : 0;
          g.fillStyle = last ? c1 : rgba(c0, k);
          g.fillText(l.ch, l.x, l.y - 14);
          g.shadowBlur = 0;
        });
        g.textAlign = "left";
        void lerp;
      },
    };
  } };
