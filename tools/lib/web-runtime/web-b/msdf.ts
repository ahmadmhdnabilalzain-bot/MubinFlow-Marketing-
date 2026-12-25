// msdf-text: the mount's words drawn from a distance atlas the build
// made from the brand font (props.atlas, props.data). The words were
// shaped at build time into a table, so no shaper runs on the page and
// no WebAssembly is needed. The real HTML words stay in the page,
// unseen under the canvas, for readers and search. A still (reduced
// motion, data saver, no WebGL) keeps those words as they are.
import {
  ratio,
} from "../../governor.mjs";
import * as T from "three";
import {
  mountMsdfText, planMsdf, prepareAtlasTexture, tableShaper,
  type MsdfSet,
} from "@rt/web-b/msdf";
import { layer, type Adapter } from "../core";
import { onContextLost, releaseGl } from "../stage/life";
import { href, tuck } from "../media/util";

const picture = (url: string): Promise<HTMLImageElement> =>
  new Promise((ok, bad) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => bad(new Error("the font atlas did not load"));
    i.src = url;
  });

export const msdfText: Adapter = async (host, p, env) => {
  if (planMsdf(env).form === "still") return undefined;
  const [data, img] = await Promise.all([
    fetch(href(p["data"])).then((r) => r.json()),
    picture(href(p["atlas"]))]);
  const kept = [...host.children];
  const cv = layer(host);
  const r = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
  const tex = prepareAtlasTexture(new T.Texture(img));
  const scene = new T.Scene();
  const cam = new T.OrthographicCamera(0, 1, 1, 0, -1, 1);
  const m = mountMsdfText({ atlas: data.atlas, texture: tex,
    shaper: tableShaper(data.table), env, text: p["text"], size: p["size"],
    maxWidth: p["maxWidth"], dir: p["dir"], align: p["align"],
    colour: p["colour"], parent: scene });
  const set: MsdfSet = m.setText(p["text"]) as MsdfSet;
  const fit = () => {
    const b = host.getBoundingClientRect();
    const w = Math.max(1, b.width), h = Math.max(1, b.height);
    r.setPixelRatio(ratio(2));
    r.setSize(w, h, false);
    const L = set.layout, size = p["size"];
    const top = size * 0.95, bottom = top - L.height;
    const s = Math.min(w / Math.max(L.width, 1e-3), h / L.height);
    const vw = w / s, vh = h / s, cx = L.width / 2, cy = (top + bottom) / 2;
    cam.left = cx - vw / 2; cam.right = cx + vw / 2;
    cam.top = cy + vh / 2; cam.bottom = cy - vh / 2;
    cam.updateProjectionMatrix();
    r.render(scene, cam);
  };
  const back = tuck(kept);
  fit();
  const ro = new ResizeObserver(fit);
  ro.observe(host);
  let gone = false;
  const drop = () => {
    if (gone) return;
    gone = true; ro.disconnect(); off(); m.dispose(); tex.dispose();
    r.dispose(); releaseGl(cv); cv.remove(); back();
  };
  const off = onContextLost(cv, drop);
  return { dispose: drop };
};
