// Scene blocks that load the order's own model: explode, clip, shatter,
// screen, KTX2 model, portal. Each gives the catalogue's props to the
// block's own mount function; the model, video and poster are files of
// the order (the assembler already refused any other name).
import { mountExplode } from "@rt/web-b/explode";
import { mountClip } from "@rt/web-b/clip";
import { mountShatter } from "@rt/web-b/shatter";
import { mountScreen } from "@rt/web-b/screen";
import { mountBlock } from "@rt/scenes/mount";
import { mountPortal } from "@rt/web-b/portal";
import type { Adapter, Done } from "../core";
import { file, href, need, section, settle, whenNear } from "./util";
import { modelLayer } from "./layer";
import { stage } from "./stage";
import { createGltfLoader } from "@rt/web-b/ktx2/loader";

const kept = (h: HTMLElement) => [...h.children];

export const explode: Adapter = (host, p, env) => {
  const k = kept(host), s = section(host, p["mode"]);
  return settle(mountExplode(host, env, { glbUrl: href(p["glbUrl"]),
    outline: p["outline"], hover: p["hover"], spread: p["spread"],
    stagger: p["stagger"],
    mode: p["mode"], section: s, ...(p["prefix"] ? { prefix: p["prefix"] }
      : {}) }), k);
};

export const clip: Adapter = (host, p, env) => {
  const k = kept(host), s = section(host, p["mode"]);
  return settle(mountClip(host, env, { glbUrl: href(p["glbUrl"]),
    trigger: p["trigger"], mode: p["mode"], maxSeconds: p["maxSeconds"],
    section: s, ...(p["clip"] ? { clip: p["clip"] } : {}) }), k);
};

export const shatter: Adapter = (host, p, env) => {
  const k = kept(host), s = section(host, p["mode"]);
  return settle(mountShatter(host, env, { glbUrl: href(p["glbUrl"]),
    shards: p["shards"], mode: p["mode"], section: s }), k);
};

export const screen: Adapter = (host, p, env) => {
  const k = kept(host);
  const video = file(p["video"]), phone = file(p["videoPhone"]);
  const poster = file(p["poster"]);
  return settle(mountScreen(host, env, { glbUrl: href(p["glbUrl"]),
    screen: p["screen"], sway: p["sway"],
    ...(video ? { video } : {}), ...(phone ? { videoPhone: phone } : {}),
    ...(poster ? { poster } : {}) }), k);
};

// The one block that may run WebAssembly: the page that places it has
// 'wasm-unsafe-eval' in script-src, so a Meshopt-compressed model loads.
// KTX2 textures do not: the Basis transcoder builds functions from
// strings and the page may not carry 'unsafe-eval'. A model that needs
// it fails to load, and the plain copy (fallbackUrl) is drawn instead.
export const ktx2: Adapter = (host, p, env) => {
  if (host.hasAttribute("data-mf-near")) {
    host.removeAttribute("data-mf-near");
    // the page's pause control is chosen before this block has drawn
    host.setAttribute("data-mf-moves", "");
    const again = () => host.setAttribute("data-mf-near", "");
    const held = whenNear(host, () => ktx2(host, p, env) as Promise<Done>);
    return { dispose: () => { again(); held.dispose?.(); } };
  }
  const k = kept(host), url = href(p["url"]);
  const fb = p["fallbackUrl"] ? href(p["fallbackUrl"]) : undefined;
  return settle(mountBlock(host, env, url, async (ctx, u) => {
    const ml = await createGltfLoader(ctx.renderer);
    let st, via = "compressed";
    try { st = await stage(ctx, u, ml.loader); } catch (e) {
      if (!fb || fb === u) throw e;
      via = "fallback";
      st = await stage(ctx, fb, ml.loader);
    }
    ctx.canvas.dataset.via = via;
    const dir = ctx.rtl ? -1 : 1;
    return { draw: (f) => {
      st.rig.rotation.y += dir * f.dt * 0.26;
      ctx.renderer.render(st.scene, st.camera);
    }, resize: st.fit, dispose: () => { st.dispose(); ml.dispose(); } };
  }, "model"), k);
};

export const portal: Adapter = (host, p, env) => {
  const k = kept(host), s = section(host, p["mode"]);
  const url = need(p, "model");
  return settle(mountPortal(host, env, { width: p["width"],
    height: p["height"], radius: p["radius"], mode: p["mode"],
    innerColour: p["innerColour"], section: s,
    outer: modelLayer(url, null), inner: modelLayer(url, p["innerColour"]),
  }), k);
};
