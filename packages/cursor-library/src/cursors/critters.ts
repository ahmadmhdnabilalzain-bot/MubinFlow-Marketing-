// Cursors that behave like small creatures: a paper plane that glides
// after the pointer, and a button that trails it with a mascot peeking
// over the top.
import { box, dot } from "../draw";
import { damp, num, rgba, TAU } from "../math";
import { COOL, WARM, INK, PAPER } from "../colours";
import type { MarketingCursorDef } from "../types";

const wrapPi = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

export const BUTTERFLY: MarketingCursorDef = { id: "butterfly",
  name: "Paper plane", kind: "pointer", colours: COOL,
  about: "A lilac paper plane glides after your pointer. It points "
    + "along its flight path and rolls over like a real plane when it "
    + "turns around.",
  extras: [
    { key: "glide", label: "Glide", min: 1, max: 12, step: 0.5, default: 4 },
    { key: "span", label: "Size", min: 10, max: 48, step: 1, default: 22 },
    { key: "roll", label: "Roll speed", min: 2, max: 20, step: 1,
      default: 9 }],
  create: (m) => {
    let x = -99, y = -99, vx = 0, vy = 0, head = 0, roll = 0, flip = 1;
    return {
      alive: () => true,
      step(f) {
        if (x === -99) { x = f.x; y = f.y; }
        const k = num(m.s, "glide");
        vx += ((f.x - x) * k * k - vx * 2 * k) * f.dt;
        vy += ((f.y - y) * k * k - vy * 2 * k) * f.dt;
        x += vx * f.dt; y += vy * f.dt;
        if (Math.hypot(vx, vy) > 25) {
          const want = Math.atan2(vy, vx), turn = wrapPi(want - head);
          if (Math.abs(turn) > 2.1) flip = -flip;
          head += turn * (1 - Math.exp(-6 * f.dt));
        }
        roll = damp(roll, flip, num(m.s, "roll"), f.dt);
      },
      draw(g, f) {
        if (!f.inside && Math.hypot(vx, vy) < 8) return;
        const s = num(m.s, "span") * num(m.s, "size");
        g.save(); g.translate(x, y); g.rotate(head);
        g.scale(1, roll);
        g.beginPath(); g.moveTo(s * 0.9, 0); g.lineTo(-s * 0.7, -s * 0.55);
        g.lineTo(-s * 0.35, 0); g.closePath();
        g.fillStyle = String(m.s["colour2"]); g.fill();
        g.beginPath(); g.moveTo(s * 0.9, 0); g.lineTo(-s * 0.7, s * 0.55);
        g.lineTo(-s * 0.35, 0); g.closePath();
        g.fillStyle = String(m.s["colour1"]); g.fill();
        g.strokeStyle = rgba(INK, 0.5); g.lineWidth = 1.2; g.lineJoin =
          "round"; g.stroke();
        g.restore();
      },
    };
  } };

export const EYES: MarketingCursorDef = { id: "eyes", name: "Peeking button",
  kind: "pointer", colours: WARM,
  about: "An orange pill button trails your pointer while a round "
    + "mascot peeks over its top edge. Its eyes glance where you are "
    + "heading and blink now and then.",
  extras: [
    { key: "follow", label: "Follow", min: 2, max: 30, step: 1, default: 9 },
    { key: "width", label: "Button width", min: 50, max: 160, step: 2,
      default: 84 }],
  texts: [{ key: "label", label: "Label", default: "Hi", max: 12 }],
  create: (m) => {
    let x = -99, y = -99, ex = 0, ey = 0, lift = 0;
    return {
      alive: () => true,
      step(f) {
        if (x === -99) { x = f.x; y = f.y; }
        const tx = f.x + 18, ty = f.y + 26, k = num(m.s, "follow");
        const dx = tx - x, dy = ty - y;
        x = damp(x, tx, k, f.dt); y = damp(y, ty, k, f.dt);
        const d = Math.hypot(dx, dy) || 1;
        ex = damp(ex, dx / d, 12, f.dt); ey = damp(ey, dy / d, 12, f.dt);
        lift = damp(lift, f.hover ? 1 : 0, 10, f.dt);
      },
      draw(g, f) {
        if (!f.inside) return;
        const w = num(m.s, "width") * num(m.s, "size"), h = 28 * num(m.s,
          "size");
        const blink = (f.t % 3.7) > 3.58;
        const peek = 11 + lift * 5;
        g.save(); g.translate(x, y);
        g.fillStyle = PAPER; g.beginPath(); g.arc(0, -peek, 15, 0, TAU);
        g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke();
        for (const s of [-1, 1]) {
          if (blink) { g.beginPath(); g.moveTo(s * 5.5 - 2.5, -peek - 1);
            g.lineTo(s * 5.5 + 2.5, -peek - 1); g.stroke(); continue; }
          dot(g, s * 5.5 + ex * 1.4, -peek - 1 + ey * 1.4, 2.4, INK);
        }
        g.beginPath(); box(g, -w / 2, -2, w, h, h / 2);
        g.fillStyle = String(m.s["colour1"]); g.fill();
        g.stroke();
        g.fillStyle = INK; g.font = "600 12px system-ui,sans-serif";
        g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText(String(m.s["label"]), 0, h / 2 - 2);
        g.restore(); g.textAlign = "left";
      },
    };
  } };
