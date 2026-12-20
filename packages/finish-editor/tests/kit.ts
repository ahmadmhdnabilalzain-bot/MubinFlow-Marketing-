// Small hand-made fixtures: a picture of flat brand patches and a
// strong edge, as a raster, and a store of two clients' orders.
import {
  marketingRaster, type MarketingRaster,
} from "@payroll/marketing-image-effects";
import type { OrderStore } from "../src/order";

export const BRAND = [{ name: "Green", hex: "#1f6f5c" },
  { name: "Cream", hex: "#f2efe8" }];

const hex = (s: string) => [1, 3, 5].map((i) =>
  parseInt(s.slice(i, i + 2), 16) / 255);

/** Left half green, right half cream, a black bar across the middle. */
export function fixture(w = 480, h = 320): MarketingRaster {
  const r = marketingRaster(w, h);
  const [g, c] = [hex("#1f6f5c"), hex("#f2efe8")];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const bar = y > h * 0.45 && y < h * 0.55;
      const px = bar ? [0, 0, 0] : x < w / 2 ? g : c;
      for (let k = 0; k < 3; k++) r.data[(y * w + x) * 4 + k] = px[k]!;
      r.data[(y * w + x) * 4 + 3] = 1;
    }
  }
  return r;
}

export const store = (): OrderStore => {
  const posts: Record<string, string[][]> = {
    "client-a": [["a/one.png", "a/clip.mp4"], ["a/two.jpg", "a/one.png"]],
    "client-b": [["b/secret.png"]] };
  const jobs: Record<string, string[]> = { "client-a": ["job-1"],
    "client-b": ["job-9"] };
  return {
    hasJob: async (c, j) => (jobs[c] ?? []).includes(j),
    postMedia: async (c) => posts[c] ?? [] };
};
