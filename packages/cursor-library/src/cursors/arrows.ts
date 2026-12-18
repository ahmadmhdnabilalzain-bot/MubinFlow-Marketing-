// Pointer arrows and tools: the aero arrow, the pointer with a sun, the
// pixel I-beam and pencil, the pointing hand and the heart arrow. The
// art is drawn in code from our own paths.
import { marketingPointer, rimOf, type Art } from "../pointer";
import type { G } from "../draw";
import { heartPath, rimmed } from "../draw";
import { COOL, CREAM, GREEN, ON_DARK, WARM } from "../colours";
import { TAU, rgba } from "../math";

import { arrowPath, lazy } from "./shapes";

/** A rising sun at the arrow's upper right: a half disc over a
 * horizon, a notch of ground, short rays. `rise` runs 0 to 1. */
function sun(g: G, a: Art, rise: number): void {
  const x = 17.5, base = 10.5, lift = (1 - rise) * 4.5;
  g.save(); g.beginPath(); g.rect(x - 12, -10, 27, base + 10); g.clip();
  g.fillStyle = a.c[1]; g.beginPath();
  g.arc(x, base + lift, 7.4, Math.PI, 0); g.closePath(); g.fill();
  g.strokeStyle = rimOf(a.c[1]); g.lineWidth = 1.6; g.stroke();
  g.lineCap = "round"; g.strokeStyle = a.c[1]; g.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const t = Math.PI + 0.35 + (i / 4) * (Math.PI - 0.7);
    g.beginPath();
    g.moveTo(x + Math.cos(t) * 10, base + lift + Math.sin(t) * 10);
    g.lineTo(x + Math.cos(t) * 13.4, base + lift + Math.sin(t) * 13.4);
    g.stroke();
  }
  g.restore();
}

function arrow(g: G, a: Art): void {
  g.lineJoin = "round"; g.lineWidth = 2.4;
  g.strokeStyle = rimOf(a.c[0]); g.stroke(arrowPath());
  g.fillStyle = a.c[0]; g.fill(arrowPath());
}

export const AERO_ARROW = marketingPointer({ id: "aero-arrow",
  name: "Aero arrow", hotspot: [0, 0], colours: WARM,
  about: "A cream arrow with a small sun rising on a horizon behind it.",
  art: (g, a) => { sun(g, a, 0.8); arrow(g, a); } });

export const CUSTOM_POINTER = marketingPointer({ id: "custom-pointer",
  name: "Custom pointer", hotspot: [0, 0], colours: WARM, bank: 1,
  about: "The arrow with a sun: it rises over clickable things, dips "
    + "when you press and the arrow banks into turns.",
  art: (g, a) => {
    g.rotate(a.bank);
    sun(g, a, Math.max(0, a.hover * 0.9 + 0.25 - a.press * 0.6));
    arrow(g, a);
  } });

const HAND = lazy(() => new Path2D(
  "M0 0 C1.6 0 2.4 1 2.4 2.4 L2.4 9 C3 8.2 5.6 8 "
  + "6 9.6 C6.8 8.6 9 8.8 9.2 10.4 C10 9.6 12.2 9.8 12.2 11.6 L12.2 18 "
  + "C12.2 22 9.6 24.4 6 24.4 C2.6 24.4 0.8 22.6 -1.4 19 L-4.6 13.6 "
  + "C-5.4 12 -3.4 11 -2.4 12.4 L-1.2 14 L-1.2 2.4 C-1.2 1 -0.6 0 0 0 Z"));

export const Y2K_ARROW = marketingPointer({ id: "y2k-arrow",
  name: "Y2K pointing hand", hotspot: [0, 0], colours: COOL,
  about: "A pointing hand in lilac with a rim, the link cursor.",
  art: (g, a) => {
    g.translate(0, a.press * 1.5);
    rimmed(g, HAND(), a.c[2], CREAM, 3.6);
  } });

export const Y2K_HEART_ARROW = marketingPointer({ id: "y2k-heart-arrow",
  name: "Y2K heart arrow", hotspot: [0, 0], colours: WARM,
  about: "A cream arrow resting on an orange heart.",
  art: (g, a) => {
    g.save(); g.translate(0, 0);
    heartPath(g, 12, 11, 22);
    g.fillStyle = a.c[1]; g.fill();
    g.strokeStyle = rimOf(a.c[1]); g.lineWidth = 1.6; g.stroke();
    g.restore();
    g.fillStyle = rgba(a.c[2], 0.9); g.beginPath();
    g.ellipse(7, 12.5, 1.6, 3, -0.5, 0, TAU); g.fill();
    arrow(g, a);
  } });

/** A whole-pixel rectangle list as one path. */
const pixels = (rows: string[], px: number): Path2D => {
  const p = new Path2D();
  rows.forEach((r, y) => [...r].forEach((c, x) => {
    if (c !== ".") p.rect(x * px, y * px, px, px);
  }));
  return p;
};
const BEAM = lazy(() => pixels(["#####", "..#..", "..#..", "..#..",
  "..#..", "..#..",
  "..#..", "..#..", "..#..", "..#..", "..#..", "#####"], 2));

export const BIT_ARROW = marketingPointer({ id: "bit-arrow",
  name: "Bit text cursor", hotspot: [5, 12], colours: GREEN,
  about: "The text cursor as a pixel I-beam on whole pixels, with a "
    + "rim and a hard shadow.",
  art: (g, a) => {
    g.translate(-5, -12);
    g.fillStyle = rgba(rimOf(a.c[1]), 0.35); g.save();
    g.translate(2, 2); g.fill(BEAM()); g.restore();
    g.strokeStyle = rimOf(a.c[1]); g.lineWidth = 2; g.stroke(BEAM());
    g.fillStyle = a.c[1]; g.fill(BEAM());
  } });

const PENCIL = lazy(() => new Path2D(
  "M0 0 L5 2 L19 -12 L15 -16 L1 -3 Z"));
export const BIT_PENCIL = marketingPointer({ id: "bit-pencil",
  name: "Bit pencil", hotspot: [0, 0], colours: ON_DARK,
  about: "A pencil with a lilac body, cream wood, a band and an eraser; "
    + "the hotspot is the lead.",
  art: (g, a) => {
    g.rotate(0);
    rimmed(g, PENCIL(), a.c[2], rimOf(a.c[2]), 1.8);
    g.fillStyle = a.c[0]; g.beginPath(); g.moveTo(0, 0); g.lineTo(1, -3);
    g.lineTo(5, 2); g.closePath(); g.fill();
    g.fillStyle = a.c[1]; g.beginPath(); g.moveTo(15, -16);
    g.lineTo(19, -12); g.lineTo(21.5, -14.6); g.lineTo(17.4, -18.6);
    g.closePath(); g.fill();
    g.strokeStyle = a.c[0]; g.lineWidth = 1.6; g.beginPath();
    g.moveTo(12.4, -12.6); g.lineTo(16.4, -8.8); g.stroke();
  } });
