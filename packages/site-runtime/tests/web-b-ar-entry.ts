// Page script for the web-b AR browser test. The query string picks the
// run: lang, usdz=1 (give an iOS file), viewer=0 (a viewer address that
// 404s). The real device detection runs; the test shapes the device
// with a user agent and a media flag, never by editing the decision.
import { detectEnv } from "../src/capabilities";
import { detectArEnv, mountAr } from "../src/web-b/ar";

const q = new URLSearchParams(location.search);
const w = window as unknown as Record<string, unknown>;
void (async () => {
  const arEnv = await detectArEnv();
  const h = mountAr({
    host: document.getElementById("host")!,
    src: "/sofa.glb", poster: "/sofa.svg", alt: q.get("lang") === "ar" ?
      "كنبة بثلاثة مقاعد" : "Three-seat sofa",
    lang: q.get("lang") === "ar" ? "ar" : "en",
    env: detectEnv(), arEnv, viewerSrc: q.get("viewer") === "0" ?
      "/vendor/missing.js" : "/vendor/model-viewer.min.js",
    ...(q.get("usdz") === "1" ? { iosSrc: "/sofa.usdz" } : {}),
    settleMs: 8000,
  });
  w["__h"] = h; w["__arEnv"] = arEnv;
  void h.settled.then((s) => { w["__settled"] = s; });
  w["__ready"] = true;
})();
