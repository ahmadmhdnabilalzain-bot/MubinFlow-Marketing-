// Browser side for looks: draw one look at a time to a data url.
import { marketingLookRenderer } from "../src/looks/render";
import { marketingLookSchema, marketingLookNormalise }
  from "../src/looks/schema";
import { marketingTechniqueById } from "../src/looks/techniques";
import type { MarketingLookRow } from "../src/looks/types";

const cache = new Map<string, ReturnType<typeof marketingLookRenderer>>();
const cv = document.createElement("canvas");
const gl = cv.getContext("webgl2", { preserveDrawingBuffer: true })!;

function frame(row: MarketingLookRow, over: object, t: number, w: number,
  h: number, type: string): string {
  const tech = marketingTechniqueById(row.tech);
  const schema = marketingLookSchema(row, tech);
  const key = `${row.id}:${row.tech}`;
  let r = cache.get(key);
  if (!r) { cv.width = w; cv.height = h;
    r = marketingLookRenderer(gl, row, tech, schema); cache.set(key, r); }
  cv.width = w; cv.height = h;
  r.draw(t, marketingLookNormalise(schema, over));
  return cv.toDataURL(type, 0.92);
}
function pixels(row: MarketingLookRow, over: object, t: number, w: number,
  h: number): number[] {
  frame(row, over, t, w, h, "image/png");
  const out = new Uint8Array(w * h * 4);
  gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, out);
  return Array.from(out);
}
Object.assign(globalThis, { LOOKS: { frame, pixels } });
