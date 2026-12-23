import { mountBurnThrough, mountImageTrail } from "../src/fx/cursor-image";
import { mountElectric } from "../src/fx/electric";
import { mountBgRetro } from "../src/fx/bg-retro";
import { mountPanels } from "../src/fx/gallery-fx/panels";
import { mountGlare } from "../src/fx/glow-surfaces/glare";
import { mountSpotlight } from "../src/fx/glow-surfaces/spotlight";
import { mountLanyard } from "../src/fx/lanyard";
import { mountDock } from "../src/fx/nav-fx/dock";
import { mountFlowing } from "../src/fx/nav-fx/flowing";
import { mountTextGl } from "../src/fx/text-gl";
import { mountHero } from "../src/hero3d";
import { mountCursor } from "../src/interact/cursor";
import { mountTilt } from "../src/interact/tilt";
import { mountMarquee } from "../src/scroll/marquee";
import { createPlayback } from "../src/web-b/screen/texture";

const env = { reducedMotion: false, coarsePointer: false, saveData: false,
  webgl: true, lowMemory: false, width: 800, dpr: 1 };

// A fresh box for each test: every effect gets its own.
function box(html = "", css = "width:400px;height:240px"): HTMLElement {
  window.scrollTo(0, 0);
  document.body.innerHTML = "";
  const el = document.createElement("div");
  el.style.cssText = `position:relative;${css}`;
  el.innerHTML = html;
  document.body.append(el);
  return el;
}

Object.assign(window, { r2: { env, box, mountBurnThrough, mountImageTrail,
  mountElectric, mountBgRetro, mountPanels, mountGlare, mountSpotlight,
  mountLanyard, mountDock, mountFlowing, mountTextGl, mountHero, mountCursor,
  mountTilt, mountMarquee, createPlayback } });
