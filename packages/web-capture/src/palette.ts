// The main colours of a picture, counted in a blank page of the same
// browser: the picture is drawn small and its pixels are bucketed.
import { NAME_SHIM } from "../../site-look/src/name-shim.mjs";
import type { Browser } from "playwright-core";

export type Swatch = { hex: string; share: number };

function count(src: string): Promise<Swatch[]> {
  return new Promise((ok) => {
    const img = new Image();
    img.onload = () => {
      const w = 160, h = Math.max(1, Math.round(w * img.height / img.width));
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      const x = c.getContext("2d")!; x.drawImage(img, 0, 0, w, h);
      const d = x.getImageData(0, 0, w, h).data;
      const b = new Map<number, number[]>();
      for (let i = 0; i < d.length; i += 4) {
        const k = (d[i]! >> 4) << 8 | (d[i + 1]! >> 4) << 4 | d[i + 2]! >> 4;
        const e = b.get(k) ?? [0, 0, 0, 0];
        e[0]! += d[i]!; e[1]! += d[i + 1]!; e[2]! += d[i + 2]!; e[3]! += 1;
        b.set(k, e);
      }
      const rows = [...b.values()].sort((p, q) => q[3]! - p[3]!);
      const kept: number[][] = [];
      for (const r of rows) {
        const m = [r[0]! / r[3]!, r[1]! / r[3]!, r[2]! / r[3]!];
        const near = kept.find((k) => Math.abs(k[0]! - m[0]!)
          + Math.abs(k[1]! - m[1]!) + Math.abs(k[2]! - m[2]!) < 60);
        if (near) near[3]! += r[3]!; else kept.push([...m, r[3]!]);
      }
      kept.sort((p, q) => q[3]! - p[3]!);
      ok(kept.slice(0, 6).map((k) => ({ hex: "#" + [k[0]!, k[1]!, k[2]!]
        .map((n) => Math.round(n).toString(16).padStart(2, "0")).join(""),
      share: Math.round(k[3]! / (w * h) * 1000) / 1000 })));
    };
    img.onerror = () => ok([]);
    img.src = src;
  });
}

/** The main colours of a PNG, most covering first. */
export async function mainColours(browser: Browser, png: Buffer):
  Promise<Swatch[]> {
  const ctx = await browser.newContext();
  try {
    const page = await ctx.newPage();
    await page.addInitScript(NAME_SHIM);
    await page.goto("about:blank");
    return await page.evaluate(count,
      "data:image/png;base64," + png.toString("base64"));
  } catch { return []; } finally { await ctx.close(); }
}
