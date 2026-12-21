// The proof page's script: mounts the globe from the query string.
//   ?scene=default|five|far  &lang=en|ar  &still=1 (force the still form)
import { detectEnv } from "../../../../packages/site-runtime/src/capabilities";
import { mountGlobe, type GlobeOptions }
  from "../../../../packages/site-runtime/src/fx/globe";

const q = new URLSearchParams(location.search);
const SCENES: Record<string, Partial<GlobeOptions>> = {
  default: {},
  five: { pins: ["dubai", "abu-dhabi", "sharjah", "ras-al-khaimah",
    "fujairah"], arcs: ["dubai>abu-dhabi", "dubai>fujairah"] },
  far: { zoom: 0.016, labels: false, tilt: 22 },
};
const el = document.getElementById("globe") as HTMLElement;
const env = detectEnv();
if (q.get("still")) env.saveData = true;
const lang = q.get("lang") === "ar" ? "ar" : "en";
document.documentElement.lang = lang;
document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
const handle = mountGlobe(el, env,
  { ...SCENES[q.get("scene") ?? "default"], lang });
(window as unknown as { __globe: typeof handle }).__globe = handle;
