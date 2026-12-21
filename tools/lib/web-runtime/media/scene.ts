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
import type { Adapter } from "../core";
import { file, href, need, section, settle } from "./util";
import { modelLayer } from "./layer";
import { stage } from "./stage";

const kept = (h: HTMLElement) => [...h.children];

export const explode: Adapter = (host, p, env) => {
  const k = kept(host), s = section(host, p["mode"]);
  return settle(mountExplode(host, env, { glbUrl: href(p["glbUrl"]),
    outline: p["outline"], spread: p["spread"], stagger: p["stagger"],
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

// KTX2 needs WebAssembly, which the page's script-src does not allow:
// the plain copy of the model (fallbackUrl) is the one drawn.
export const ktx2: Adapter = (host, p, env) => {
  const k = kept(host), url = href(p["fallbackUrl"] || p["url"]);
  return settle(mountBlock(host, env, url, async (ctx, u) => {
    const st = await stage(ctx, u);
    const dir = ctx.rtl ? -1 : 1;
    return { draw: (f) => {
      st.rig.rotation.y += dir * f.dt * 0.26;
      ctx.renderer.render(st.scene, st.camera);
    }, resize: st.fit, dispose: st.dispose };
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
