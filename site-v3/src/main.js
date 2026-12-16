import "./base.css";
import "./layout.css";
import "./chapters.css";

const doc = document.documentElement;
const params = new URLSearchParams(location.search);
const phone = matchMedia("(max-width: 700px)").matches;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const saver = navigator.connection?.saveData === true;
const weak = (navigator.deviceMemory ?? 8) <= 2
  || (navigator.hardwareConcurrency ?? 8) <= 2;
const forced = params.get("scene") === "force";
const off = params.get("scene") === "off";
const lang = doc.lang;

function hasWebGL() {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch { return false; }
}

async function boot() {
  if (phone) return; // phone: the hero picture only, no 3D behind sections
  if (off || (!forced && (calm || saver || weak))) return poster();
  if (!hasWebGL()) return poster();
  const stage = document.getElementById("stage");
  try {
    const [{ startScene }, { smooth }] = await Promise.all([
      import("./scene/index.js"), import("./smooth.js")]);
    const quiet = params.get("still") === "1";
    await startScene(stage, { phone, quiet });
    document.body.classList.add("live");
    if (!quiet) smooth();
  } catch (e) {
    console.error("scene failed, showing the poster", e);
    poster();
  }
}

function poster() {
  if (phone) return;
  document.body.style.setProperty("--poster",
    `url(/posters/hero-${lang}${phone ? "-phone" : ""}.webp)`);
}

poster();
requestAnimationFrame(() => setTimeout(boot, 0));
import("./rail.js").then((m) => { m.watchRail(); m.pinChooser(); });
