/**
 * Decides whether this visitor gets the 3D scene, and loads it late. The
 * page is complete without it: a still picture stands in for the scene on
 * reduced motion, Save-Data, a weak device, no WebGL or no script.
 */
const hero = document.querySelector<HTMLElement>("[data-hero]");
const canvas =
  hero?.querySelector<HTMLCanvasElement>("canvas[data-scene]") ?? null;

interface Hints {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
}

function capable(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    return false;
  const n = navigator as Navigator & Hints;
  if (n.connection?.saveData === true) return false;
  if (/(^|-)2g$/.test(n.connection?.effectiveType ?? "")) return false;
  if ((n.deviceMemory ?? 4) <= 2 || (n.hardwareConcurrency ?? 4) <= 2)
    return false;
  return true;
}

function start(h: HTMLElement, c: HTMLCanvasElement): void {
  import("./scene/world")
    .then(async (m) => {
      if (!(await m.mount(h, c))) return;
      h.dataset.scene = "on";
      m.refresh();
    })
    .catch(() => undefined);
}

if (hero !== null && canvas !== null && capable()) {
  const go = () => {
    const idle = (
      window as Window & { requestIdleCallback?: (f: () => void) => number }
    ).requestIdleCallback;
    if (idle !== undefined) idle(() => start(hero, canvas));
    else setTimeout(() => start(hero, canvas), 200);
  };
  if (document.readyState === "complete") go();
  else window.addEventListener("load", go, { once: true });
}
