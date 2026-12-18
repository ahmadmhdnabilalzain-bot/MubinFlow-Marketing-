// Charm cursors: the heart, the sparkle, the moon bunny, the planet
// and two small mascots (a cat and a grab hand with eyes). All drawn
// in code; the pixel heart turns to blocks for an instant now and then.
import { marketingPointer, rimOf, type Art } from "../pointer";
import { dot, heartPath, rimmed, star4, type G } from "../draw";
import { COOL, GREEN, ON_DARK, WARM, INK, PAPER } from "../colours";
import { TAU, rgba } from "../math";

const BITS = ["..##.##..", ".#########", ".#########", "..#######.",
  "...#####..", "....###...", ".....#...."];

/** True for a short flick every few seconds: the pixel flash. */
const flash = (t: number): boolean => (t % 3.4) < 0.18;

export const BIT_HEART = marketingPointer({ id: "bit-heart",
  name: "Bit heart", hotspot: [0, 0], colours: WARM,
  about: "A heart in orange with a cream glint; it turns to pixels for "
    + "an instant now and then while the cursor itself stays smooth.",
  extras: [{ key: "flash", label: "Pixel flash", min: 0, max: 1, step: 1,
    default: 1 }],
  art: (g, a) => {
    if (a.s["flash"] === 1 && flash(a.t)) {
      g.fillStyle = a.c[1];
      BITS.forEach((r, y) => [...r].forEach((c, x) => {
        if (c === "#") g.fillRect(x * 2.6 - 6, y * 2.6 - 1, 2.6, 2.6);
      }));
      return;
    }
    heartPath(g, 0, -2, 22);
    g.fillStyle = a.c[1]; g.fill();
    g.strokeStyle = rimOf(a.c[1]); g.lineWidth = 1.6; g.stroke();
    g.fillStyle = a.c[0]; g.beginPath();
    g.ellipse(-5, 3, 1.6, 3, -0.5, 0, TAU); g.fill();
  } });

export const Y2K_STAR = marketingPointer({ id: "y2k-star",
  name: "Y2K star", hotspot: [0, 0], colours: COOL,
  about: "A four-point sparkle in lilac with a small spark beside it.",
  art: (g, a) => {
    const s = 1 + Math.sin(a.t * 3) * 0.04 - a.press * 0.15;
    g.save(); g.scale(s, s);
    star4(g, 0, 0, 13, 0, 0.2); rimmedFill(g, a.c[2], 1.4);
    g.restore();
    star4(g, 11, -9, 5, 0.3, 0.22); g.fillStyle = a.c[1]; g.fill();
  } });

function rimmedFill(g: G, fill: string, w: number): void {
  g.lineJoin = "round"; g.strokeStyle = rimOf(fill); g.lineWidth = w;
  g.stroke(); g.fillStyle = fill; g.fill();
}

export const Y2K_BUNNY = marketingPointer({ id: "y2k-bunny",
  name: "Y2K moon bunny", hotspot: [4, -12], colours: WARM,
  about: "A crescent moon with two bunny ears and a round eye; the "
    + "hotspot is the tip of the right ear.",
  art: (g, a) => {
    g.translate(-4, 12);
    g.save(); g.beginPath(); g.arc(0, 0, 11, 0, TAU);
    g.arc(5, -2, 9, 0, TAU, true); g.fillStyle = a.c[1]; g.fill("evenodd");
    g.restore();
    for (const [x, tilt] of [[-4, -0.3], [4, 0.25]] as const) {
      g.save(); g.translate(x, -9); g.rotate(tilt); g.beginPath();
      g.ellipse(0, -7, 3, 8, 0, 0, TAU); g.fillStyle = a.c[1]; g.fill();
      g.strokeStyle = rimOf(a.c[1]); g.lineWidth = 1.4; g.stroke();
      g.restore();
    }
    dot(g, -4, 1, 1.8 - a.press * 0.6, a.c[2]);
  } });

export const Y2K_CHERRY = marketingPointer({ id: "y2k-cherry",
  name: "Y2K planet", hotspot: [0, 0], colours: WARM,
  about: "A cream planet inside an orange orbit with a lilac moon: the "
    + "loading cursor.",
  extras: [{ key: "spin", label: "Orbit speed", min: 0, max: 3,
    step: 0.25, default: 1 }],
  art: (g, a) => {
    const w = a.t * Number(a.s["spin"]) * 2.2;
    g.lineWidth = 2; g.strokeStyle = a.c[1]; g.beginPath();
    g.ellipse(0, 0, 15, 6, -0.45, 0, TAU); g.stroke();
    dot(g, 0, 0, 8, a.c[0]);
    g.strokeStyle = rimOf(a.c[0]); g.lineWidth = 1.4;
    g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.stroke();
    const mx = Math.cos(w) * 15, my = Math.sin(w) * 6;
    const c = Math.cos(-0.45), s = Math.sin(-0.45);
    dot(g, mx * c - my * s, mx * s + my * c, 3.2, "#b9a6ff");
  } });

function face(g: G, a: Art, blink: boolean): void {
  g.fillStyle = a.c[0]; g.strokeStyle = rimOf(a.c[0]); g.lineWidth = 1.6;
  g.beginPath(); g.arc(0, 0, 12, 0, TAU); g.fill(); g.stroke();
  for (const x of [-5, 5]) {
    if (blink) { g.beginPath(); g.moveTo(x - 2, -1); g.lineTo(x + 2, -1);
      g.strokeStyle = INK; g.stroke(); } else dot(g, x, -1, 1.9, INK);
  }
  dot(g, -8, 4, 2.2, rgba(a.c[1], 0.8)); dot(g, 8, 4, 2.2,
    rgba(a.c[1], 0.8));
}
const blinks = (t: number): boolean => (t % 4.1) > 3.95;

export const KITTY = marketingPointer({ id: "kitty",
  name: "Cat pointer", hotspot: [0, 0], colours: WARM,
  about: "A round cream cat with orange cheeks and a raised arm that "
    + "points; the hotspot is the paw.",
  art: (g, a) => {
    g.strokeStyle = rimOf(a.c[0]); g.lineCap = "round"; g.lineWidth = 7;
    g.beginPath(); g.moveTo(0.5, 1); g.lineTo(7, 14); g.stroke();
    g.strokeStyle = a.c[0]; g.lineWidth = 4.6; g.stroke();
    g.save(); g.translate(10, 25);
    for (const x of [-8, 8]) {
      g.beginPath(); g.moveTo(x - 4, -8); g.lineTo(x + (x < 0 ? -1 : 1),
        -17); g.lineTo(x + 4, -9); g.closePath(); g.fillStyle = a.c[0];
      g.fill(); g.strokeStyle = rimOf(a.c[0]); g.lineWidth = 1.4;
      g.stroke();
    }
    face(g, a, blinks(a.t)); g.restore();
    dot(g, 0.5, 1, 2.6, a.c[1]);
  } });

export const PEEPERS = marketingPointer({ id: "peepers",
  name: "Grab hand", hotspot: [0, 0], colours: GREEN,
  about: "A grab hand in cream with a pair of eyes on its back, for "
    + "things you can drag; it closes when you press.",
  art: (g, a) => {
    const f = 1 - a.press * 0.35;
    g.translate(-9, -8 + a.press);
    g.fillStyle = a.c[0]; g.strokeStyle = rimOf(a.c[0]); g.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) {
      g.beginPath(); g.roundRect(i * 5 + 1, 2 + (i === 0 || i === 3 ? 3 : 0),
        4.4, 11 * f + 4, 2.2); g.fill(); g.stroke();
    }
    g.beginPath(); g.roundRect(0, 11 * f + 5, 21, 11, 5);
    g.fill(); g.stroke();
    dot(g, 7, 17 * f + 5, 2.4, PAPER); dot(g, 14, 17 * f + 5, 2.4, PAPER);
    dot(g, 7.4, 17.4 * f + 5, 1.2, INK); dot(g, 14.4, 17.4 * f + 5, 1.2,
      INK);
  } });

void rimmed; void ON_DARK;
