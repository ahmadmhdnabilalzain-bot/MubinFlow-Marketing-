// What this browser and visitor can take: reduced motion, a real GPU.
export const reduced = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

export const finePointer = () =>
  matchMedia("(hover: hover) and (pointer: fine)").matches;

const SOFTWARE = /swiftshader|llvmpipe|software|basic render/i;

function probe() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) return null;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const name = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : "";
    return { software: SOFTWARE.test(String(name)) };
  } catch {
    return null;
  }
}

/** "high", "low" or "poster". `?tier=` forces one for tests, but never
 * over reduced motion. Branches on media queries, never the user agent
 * (G39). */
export function detectTier() {
  if (reduced()) return "poster";
  const forced = new URLSearchParams(location.search).get("tier");
  if (forced) return forced;
  if (navigator.connection && navigator.connection.saveData) return "poster";
  const gl = probe();
  if (!gl || gl.software) return "poster";
  const weak = matchMedia("(pointer: coarse)").matches
    || (navigator.hardwareConcurrency || 4) <= 4;
  return weak ? "low" : "high";
}

export const stillIndex = () => {
  const v = new URLSearchParams(location.search).get("still");
  return v === null ? null : Number(v);
};

/** Resolve once the first paint is done and the page is idle. */
export function afterPaint() {
  return new Promise((resolve) => {
    const go = () => ("requestIdleCallback" in window
      ? requestIdleCallback(resolve, { timeout: 1500 })
      : setTimeout(resolve, 200));
    if (document.readyState === "complete") go();
    else addEventListener("load", go, { once: true });
  });
}
