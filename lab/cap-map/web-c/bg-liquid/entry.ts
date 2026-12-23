// Page code for the liquid lab: mounts the three looks on four hosts.
import { detectEnv } from "../../../../packages/site-runtime/src/capabilities";
import { mountBgLiquid, maskFromSvg, type LiquidHandle, type LiquidKind,
  type Mask } from "../../../../packages/site-runtime/src/fx/bg-liquid";

export interface Lab { handles: Record<string, LiquidHandle>;
  masks: Record<string, Mask>; ready: Promise<void>; errors: string[] }

const lab: Lab = { handles: {}, masks: {}, errors: [], ready: Promise.resolve() };
(window as unknown as { __liquid: Lab }).__liquid = lab;

async function mountOne(id: string, kind: LiquidKind, svg?: string) {
  const host = document.getElementById(id)!;
  const env = detectEnv();
  let mask: Mask | undefined;
  if (svg) {
    const w = Math.min(1280, Math.max(240, host.clientWidth));
    const h = Math.max(120, host.clientHeight);
    const text = await (await fetch(svg)).text();
    mask = await maskFromSvg(text, w, h);
    lab.masks[id] = mask;
  }
  lab.handles[id] = mountBgLiquid(host, env, { kind,
    ...(mask ? { mask } : {}) });
}

lab.ready = (async () => {
  try {
    await mountOne("metaballs", "metaballs");
    await mountOne("ferro", "ferro");
    await mountOne("metal-en", "metal", "wordmark-en.svg");
    await mountOne("metal-ar", "metal", "wordmark-ar.svg");
  } catch (e) { lab.errors.push(String(e)); }
})();
window.addEventListener("error", (e) => lab.errors.push(e.message));
