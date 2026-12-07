// Made-up brands for tests and the proof. Neither exists.
import type { Identity } from "../src/types";

// A ring with a round hole: outer circle one way, inner the other.
function ring(cx: number, cy: number, ro: number, ri: number): string {
  const k = 0.5522847498;
  const loop = (r: number, s: 1 | -1) => {
    const a = r * k;
    return `M${cx + r} ${cy}C${cx + r} ${cy + s * a} ${cx + a} ` +
      `${cy + s * r} ${cx} ${cy + s * r}C${cx - a} ${cy + s * r} ` +
      `${cx - r} ${cy + s * a} ${cx - r} ${cy}C${cx - r} ${cy - s * a} ` +
      `${cx - a} ${cy - s * r} ${cx} ${cy - s * r}C${cx + a} ` +
      `${cy - s * r} ${cx + r} ${cy - s * a} ${cx + r} ${cy}Z`;
  };
  return loop(ro, 1) + loop(ri, -1);
}

export const sidra: Identity = {
  name: "Sidra Tea House", slug: "sidra",
  palette: [
    { id: "green", name: "Sidra green", hex: "#1F4D3A", role: "primary" },
    { id: "gold", name: "Date gold", hex: "#B07A1E", role: "accent" },
    { id: "cream", name: "Cream", hex: "#F7F1E3", role: "neutral" },
    { id: "ink", name: "Charcoal", hex: "#1E2420", role: "neutral" },
  ],
  ink: "ink", paper: "cream",
  mark: { grid: 100, shapes: [
    { d: ring(50, 50, 46, 31), fill: "green" },
    { d: "M50 24C65 38 65 62 50 76C35 62 35 38 50 24Z", fill: "gold" },
  ] },
  wordmark: {
    latin: { text: "Sidra", font: "inter-bold", colour: "green" },
    arabic: { text: "سدرة", font: "noto-sans-arabic-bold",
      colour: "green" },
  },
  clearSpace: { unit: 0.25, multiple: 1 },
  minSize: { printMm: 20, screenPx: 96, iconPx: 24 },
  lockups: { gap: 0.8, wordmarkHeight: 0.42 },
  contrast: [
    { text: "green", background: "cream", use: "text" },
    { text: "ink", background: "cream", use: "text" },
    { text: "cream", background: "green", use: "text" },
    { text: "gold", background: "cream", use: "graphic" },
  ],
  type: {
    latin: { heading: "inter-bold", body: "inter-bold" },
    arabic: { heading: "noto-sans-arabic-bold",
      body: "noto-sans-arabic-bold" },
  },
  pngWidths: [256, 512, 1024],
};

// Pale wordmark on cream, and an artboard tighter than the clear space.
export const faded: Identity = {
  ...sidra, name: "Faded Tea House", slug: "faded",
  palette: [...sidra.palette,
    { id: "pale", name: "Pale straw", hex: "#E8D9A0", role: "secondary" }],
  wordmark: {
    latin: { text: "Faded", font: "inter-bold", colour: "pale" },
    arabic: { text: "باهت", font: "noto-sans-arabic-bold", colour: "pale" },
  },
  contrast: [{ text: "pale", background: "cream", use: "text" }],
  lockups: { gap: 0.8, wordmarkHeight: 0.42, padding: 0.3 },
};
