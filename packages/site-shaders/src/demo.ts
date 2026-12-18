// A demo page for each effect (LEDGER 4ng): the effect exported as a
// client would receive it, set in a quiet page with a tight headline,
// a soft pill menu and pill buttons. The words are neutral stand-ins.
import { marketingExportEffect } from "./export";
import type { MarketingEffectName } from "./effects";

export type MarketingDemoSpec = {
  name: MarketingEffectName; hexes: string[]; dark: boolean;
  /** "band": the stage sits below the words; "side": beside them;
   * "full": behind them. */
  layout: "band" | "side" | "full"; title: string; lead: string; label: string;
  /** The card pictures (demo/atlas.jpg) the effect shows. */
  atlas?: boolean;
  /** A curated picture set (demo/atlas-<art>.jpg, one palette) in
   * place of the mixed atlas. */
  art?: MarketingArtSet;
  /** The set's pictures with no words on them (a tunnel crops words). */
  plain?: boolean;
  /** One studio-light picture (demo/env-<env>.jpg) the render reflects. */
  env?: string };

export type MarketingArtSet = "cobalt" | "iris";
export const marketingAtlasFile = (s: MarketingDemoSpec): string =>
  s.env ? `env-${s.env}.jpg` : s.art
    ? `atlas-${s.art}${s.plain ? "-plain" : ""}.jpg` : "atlas.jpg";

const COOL = ["#070a1c", "#1e3bff", "#7b3cff", "#ff4fa3", "#ffe3b0"];
const CREAM = ["#efe8d8", "#1f3bd6", "#e8452c", "#1f3bd6", "#f7f0e0"];
const SOFT = ["#f4f2ee", "#2b3fff", "#7a3cff", "#ff4fa3", "#ffd9a0"];
/** Client zero's own palette: ink, a lit gold, steel, paper. */
const INK = ["#10151c", "#232b36", "#f7c948", "#aeb7c4", "#f4f6f8"];
const PAPER = ["#f4f6f8", "#10151c", "#f7c948", "#aeb7c4", "#232b36"];

export const MARKETING_DEMOS: readonly MarketingDemoSpec[] = [
  { name: "orb", hexes: ["#04060f", "#0a3cff", "#18d4ff", "#7a5cff",
    "#e8f6ff"], dark: true, layout: "side",
    title: "Energy you can feel.", label: "Plasma orb",
    lead: "A live orb in your brand colours. It follows the pointer." },
  { name: "blob", hexes: ["#111114", "#1626ff", "#7480ff", "#ff6a3d",
    "#f3f4f8"], env: "indigo", dark: true, layout: "side",
    label: "Soft metal blob",
  title: "Soft, heavy, alive.",
  lead: "A 3D blob in brushed metal, lit by your palette." },
  { name: "glass", hexes: ["#050914", "#1b6bff", "#00d1c1", "#ff6ad5",
    "#fff6e0"], dark: true, layout: "side", label: "Glass sphere",
  title: "Clear as glass.",
  lead: "A refracting sphere with colour fringes at its edge." },
  { name: "gallery", hexes: CREAM, art: "cobalt", dark: false,
    layout: "band", atlas: true,
    label: "Curved gallery", title: "Work that bends toward you.",
    lead: "A 3D card gallery that curves at the edges." },
  { name: "tunnel", hexes: CREAM, art: "cobalt", plain: true,
    dark: false,
    layout: "full", atlas: true,
    label: "Fold tunnel", title: "Step inside the story.",
    lead: "A tunnel of folded panels that moves as you scroll." },
  { name: "chroma", hexes: CREAM, art: "cobalt", dark: false,
    layout: "band", atlas: true,
    label: "Chromatic edge", title: "Sharp in the middle.",
    lead: "Cards blur and split into colour toward the edges." },
  { name: "film", hexes: INK, art: "iris", dark: true,
    layout: "band", atlas: true,
    label: "Film cards",
  title: "Every frame, a thumbnail.",
  lead: "Film strips of stills; the frame you touch lifts and plays." },
  { name: "helix", hexes: PAPER, art: "cobalt", dark: false,
    layout: "side", atlas: true, label: "Helix gallery",
    title: "Work that climbs.",
    lead: "Cards wind up a spiral in 3D; the near ones lead." },
  { name: "sculpt", hexes: ["#10151c", "#c97a03", "#f7c948", "#9fb4d6",
    "#f4f6f8"], dark: true, layout: "side", label: "Satin sculpture",
  title: "Form, in your gold.",
  lead: "A banded satin sculpture lit in your brand colours." },
  { name: "glow", hexes: ["#10151c", "#aeb7c4", "#f7c948", "#9fb4d6",
    "#f4f6f8"], dark: true, layout: "side", label: "Glass panes",
  title: "Light finds the glass.",
  lead: "Four panes catch a wandering light, edge and bloom." },
  { name: "star", hexes: INK, dark: true, layout: "side",
    label: "Star portal", title: "Open on something live.",
    lead: "A star cut from a frame of moving light." },
  { name: "tilt", hexes: SOFT, dark: false, layout: "side", atlas: true,
    label: "3D tilt card", title: "Lean in.",
    lead: "A card that tilts toward your pointer, with a moving glare." },
  { name: "beams", hexes: ["#050813", "#2b6bff", "#7a3cff", "#ff4fa3",
    "#ffd9a0"], dark: true, layout: "full", label: "Light beams",
  title: "Light that lands.",
  lead: "Beams fall across the dark and land in a glow." },
  { name: "marquee", hexes: ["#0b0e1a", "#2b3fff", "#7a3cff", "#ff4fa3",
    "#ffd9a0"], dark: true, layout: "full", atlas: true,
  label: "3D marquee", title: "A wall in motion.",
  lead: "Columns of cards slide in opposite directions in 3D." },
  { name: "wobble", hexes: SOFT, dark: false, layout: "side", atlas: true,
    label: "Wobble card", title: "Soft to the touch.",
    lead: "The card ripples and drifts toward your pointer." },
  { name: "carousel", hexes: SOFT, dark: false, layout: "band", atlas: true,
    label: "Cards carousel", title: "One card at a time.",
    lead: "A carousel that eases from card to card." },
];

const CSS = `*{box-sizing:border-box;margin:0}
body{font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;
background:var(--bg);color:var(--fg);-webkit-font-smoothing:antialiased}
nav{position:absolute;z-index:3;top:20px;left:50%;
transform:translateX(-50%);display:flex;gap:4px;padding:6px;
border:1px solid var(--line);border-radius:999px;
background:var(--glass);backdrop-filter:blur(10px)}
nav span{padding:6px 14px;border-radius:999px;font-size:14px}
nav span:first-child{background:var(--fg);color:var(--bg)}
.hero{position:relative;min-height:100vh;display:flex;
flex-direction:column;overflow:hidden}
.copy{position:relative;z-index:2;padding:0 24px;text-align:center;
max-width:900px;margin:0 auto}
h1{font-size:clamp(40px,7vw,92px);line-height:.98;font-weight:650;
letter-spacing:-.045em;text-wrap:balance}
p{margin-top:18px;font-size:clamp(16px,1.6vw,20px);opacity:.7;
text-wrap:balance}
.btns{display:flex;gap:12px;justify-content:center;margin-top:28px}
.btns a{padding:14px 26px;border-radius:999px;font-weight:600;
text-decoration:none;border:1px solid var(--line);color:var(--fg)}
.btns a:first-child{background:var(--fg);color:var(--bg);border:0}
.stage{position:relative;display:flex}
.stage>.mf-fx{flex:1;height:auto!important;align-self:stretch}
.band .copy{padding-top:120px}
.band .stage{flex:1;min-height:52vh;margin-top:28px}
.full .stage,.side .stage{position:absolute;inset:0}
.side .stage{left:24%;-webkit-mask-image:linear-gradient(90deg,
transparent,#000 30%);mask-image:linear-gradient(90deg,transparent,#000 30%)}
.full .stage::after{content:"";position:absolute;inset:0;
background:linear-gradient(90deg,var(--bg),transparent 60%)}
.full .copy,.side .copy{margin-top:auto;padding-bottom:9vh;
text-align:left;margin-left:max(24px,6vw);margin-right:auto;
max-width:min(560px,40vw)}
.full .btns,.side .btns{justify-content:flex-start}
@media(max-width:800px){.side .stage{left:0;bottom:48%;
-webkit-mask-image:linear-gradient(180deg,#000 70%,transparent);
mask-image:linear-gradient(180deg,#000 70%,transparent)}
.full .copy,.side .copy{max-width:none;margin-right:24px;
padding-bottom:6vh}.full .stage::after{
background:linear-gradient(0deg,var(--bg),transparent 70%)}}
.tag{position:absolute;z-index:3;left:24px;bottom:18px;font-size:12px;
letter-spacing:.08em;text-transform:uppercase;opacity:.55}`;

const VARS = (dark: boolean, bg: string) => dark
  ? `--bg:${bg};--fg:#f5f6ff;\n--line:rgba(255,255,255,.22);`
    + "\n--glass:rgba(10,12,30,.4)"
  : `--bg:${bg};--fg:#111218;\n--line:rgba(0,0,0,.14);`
    + "\n--glass:rgba(255,255,255,.6)";

/** The whole page for one effect; `poster` is the still's url. */
export function marketingDemoPage(s: MarketingDemoSpec, poster: string,
  o: { budget?: boolean } = {}): string {
  const fx = marketingExportEffect(s.name, s.hexes, { poster,
    budget: o.budget !== false,
    ...(s.atlas || s.env ? { atlas: marketingAtlasFile(s) } : {}) });
  const copy = `<div class="copy">\n<h1>${s.title}</h1>\n<p>${s.lead}</p>\n`
    + '<div class="btns"><a href="#">Start a project</a>\n'
    + '<a href="#">See the work</a></div>\n</div>\n';
  const stage = `<div class="stage">\n${fx.html}</div>\n`;
  const body = s.layout === "band" ? copy + stage : stage + copy;
  return `<!doctype html>\n<html lang="en"><head><meta charset="utf-8">\n`
    + '<meta name="viewport" content="width=device-width,initial-scale=1">\n'
    + `<title>${s.label} - live effect</title>\n`
    + `<style>:root{${VARS(s.dark, s.hexes[0] as string)}}\n${CSS}</style>\n`
    + "</head><body>\n"
    + "<nav><span>Studio</span><span>Work</span><span>Contact</span></nav>\n"
    + `<main class="hero ${s.layout}">\n${body}</main>\n`
    + `<div class="tag">${s.label}</div>\n</body></html>\n`;
}

