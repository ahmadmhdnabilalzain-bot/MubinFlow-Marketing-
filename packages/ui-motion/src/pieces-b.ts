// Orbs, glow cards and animated chart bars.
import { clientLine } from "../../../org/client-arabic/lines";
import { esc } from "./base";
import { word, type Raw } from "./pieces-a";
import type { Lang, PieceId } from "./types";

const orb = `
.mfu-orb{position:relative;width:7em;height:7em;border-radius:50%;
justify-content:center;background:radial-gradient(circle at 35% 30%,#fff,
var(--mfu-accent) 45%,#1e3a8a);box-shadow:0 0 2.5em var(--mfu-accent)}
.mfu-orb::before,.mfu-orb::after{content:"";position:absolute;inset:0;
border-radius:50%;border:2px solid var(--mfu-accent);
animation:mfu-halo 3s ease-out infinite}
.mfu-orb::after{animation-delay:1.5s}
@keyframes mfu-halo{from{transform:scale(1);opacity:.7}
to{transform:scale(1.7);opacity:0}}`;
const card = `
.mfu-card{position:relative;display:block;width:16em;padding:1.2em 1.4em;
border-radius:1em;background:#0f172a;color:#f8fafc;overflow:hidden}
.mfu-card::before{content:"";position:absolute;inset:-40% -40% auto auto;
inset-inline:auto -40%;width:70%;height:90%;border-radius:50%;
background:var(--mfu-accent);opacity:.45;filter:blur(2.2em);
animation:mfu-drift 6s ease-in-out infinite alternate}
.mfu-card>*{position:relative}.mfu-card strong{display:block}
@keyframes mfu-drift{from{transform:translateX(calc(-30% * var(--mfu-dir)))
scale(.8);opacity:.2}to{transform:translateX(0) scale(1);opacity:.45}}`;
const chart = `
.mfu-chart{display:flex;align-items:flex-end;gap:.7em;height:9em;
padding-inline:.4em;border-bottom:2px solid var(--mfu-soft)}
.mfu-chart div{display:flex;flex-direction:column;justify-content:flex-end;
align-items:center;height:100%;width:2.6em;font-size:12px}
.mfu-chart i{display:block;width:100%;border-radius:.4em .4em 0 0;
background:var(--mfu-accent);transform-origin:bottom;
animation:mfu-grow .9s cubic-bezier(.2,.8,.2,1) both;
animation-delay:calc(var(--n) * 90ms)}
.mfu-chart span{margin-top:.3em}
@keyframes mfu-grow{from{transform:scaleY(0);opacity:.2}
to{transform:scaleY(1);opacity:1}}`;

const num = (n: number, ar: boolean): string =>
  new Intl.NumberFormat(ar ? "ar-AE" : "en-AE").format(n);
const NAMES = (l: Lang): string[] => ["sat", "sun", "mon",
  "tue", "wed"].map((d) => clientLine(`motion.day.${d}`)[l]);

export const B: Partial<Record<PieceId, Raw>> = {
  orb: { css: orb, animates: ["transform", "opacity"],
    html: (o, l) => `<div class="mfu mfu-orb" role="img" aria-label="`
      + `${word("thinking", l, o.label)}"></div>` },
  "glow-card": { css: card, animates: ["transform", "opacity"],
    html: (o, l) => `<div class="mfu mfu-card"><strong>`
      + `${esc(o.label ?? clientLine("motion.weeklyReport")[l])}`
      + `</strong><span>${clientLine("motion.campaignsLive")[l]}`
      + `</span></div>` },
  "chart-bars": { css: chart, animates: ["transform", "opacity"],
    html: (o, l) => {
      const vals = (o.values ?? [40, 65, 50, 85, 70]).map((v) =>
        Math.min(100, Math.max(0, Math.round(v))));
      const names = o.names ?? NAMES(l);
      // An image hides what is in it, so the figures are in its name.
      const said = vals.map((v, i) => `${names[i] ?? ""} ${
        num(v, l === "ar")}`.trim()).join(l === "ar" ? "، " : ", ");
      const bars = vals.map((v, i) => `<div style="--n:${i}"><i style="`
        + `height:${v}%"></i><span>${esc(names[i] ?? "")} `
        + `${num(v, l === "ar")}</span></div>`).join("");
      return `<div class="mfu mfu-chart" role="img" aria-label="`
        + `${esc(o.label ?? clientLine("motion.enquiries")[l])}: `
        + `${esc(said)}">`
        + `${bars}</div>`;
    } },
};
