// A product walkthrough: real screens in a device, a cursor that taps
// and scrolls, callouts, a virtual camera, quoted words. The input is
// sheet A of docs/standards/video-sheets.md (LEDGER 4pb, 4oy).
import type { Piece } from "../compose";
import { anim, fadeOut, type Anim } from "../runtime";
import { esc, formats, type BrandTokens, type Format } from "../tokens";
import { compileWalkthrough } from "../walkthrough/compile";
import { imageSize } from "../walkthrough/image-size";
import type { NoteCheck } from "../walkthrough/notes";
import type { Plan, Size } from "../walkthrough/plan";
import type { WalkthroughInput } from "../walkthrough/spec";
import { calloutLayer } from "./callouts";
import { cursorLayer } from "./cursor-layer";
import { deviceFrame } from "./device-frame";
import { screenFlow } from "./screen-flow";

export type WalkthroughPiece = Piece & { format: Format; plan: Plan };

const ENV = {
  "studio-void": "radial-gradient(ellipse at 50% 42%,transparent 40%," +
    "rgba(0,0,0,.45) 100%)",
  gradient: "linear-gradient(160deg,color-mix(in srgb,var(--accent) 22%," +
    "var(--ground)) 0%,var(--ground) 62%)",
  architecture: "linear-gradient(90deg,rgba(255,255,255,.05) 1px," +
    "transparent 1px) 0 0/calc(var(--u)*12) 100%",
} as const;

const CSS = `
.env{position:absolute;inset:0}
.words{position:absolute;inset-inline:0;display:flex;
justify-content:center;gap:.28em;line-height:1.2;
font-family:var(--display);font-weight:800;color:var(--ink)}
.wm{display:inline-block;overflow:hidden;padding:.1em 0 .2em}
.ww{display:inline-block}
.cur,.cur-s,.rip,.cr,.cl,.ca,.cw,.ww,.scr,.words{will-change:transform}`;

/** The words sit centred in the room above the device, sized to fit. */
function wordsBox(p: Plan): string {
  const u = Math.min(p.layout.w, p.layout.h) / 100;
  const room = p.layout.body.y;
  const font = Math.min(6.4 * u, room * 0.8 / 1.2);
  const top = (room - 1.2 * font) / 2;
  return `top:${top.toFixed(1)}px;font-size:${font.toFixed(1)}px;opacity:0`;
}

function words(p: Plan): { html: string; anims: Anim[] } {
  const anims: Anim[] = [];
  const html = p.spec.words.map((w, n) => {
    const ws = w.text.split(/\s+/);
    ws.forEach((_, i) => {
      const sel = `#ww${n}_${i}`;
      anims.push(anim(sel, w.in + i * 0.1, 0.8, { y: 120, blur: 12 },
        { y: 0, blur: 0 }, "expo"));
      anims.push(anim(sel, w.in + i * 0.1, 0.3, { opacity: 0 },
        { opacity: 1 }, "out"));
    });
    anims.push(fadeOut(`#wd${n}`, w.out, 0.3));
    const spans = ws.map((x, i) => `<span class="wm"><span class="ww" ` +
      `id="ww${n}_${i}">${esc(x)}</span></span>`).join(" ");
    return `<div class="words" id="wd${n}" style="${wordsBox(p)}">` +
      `${spans}</div>`;
  }).join("");
  p.spec.words.forEach((w, n) => anims.unshift(
    anim(`#wd${n}`, w.in, 0.01, { opacity: 0 }, { opacity: 1 }, "linear")));
  return { html, anims };
}

/** Plan a walkthrough from a spec and the brand; the spec is checked
 * against every rule of sheet A and refused when it breaks one. */
export function walkthroughPlan(t: BrandTokens,
  input: WalkthroughInput, sizes: Map<string, Size> | undefined,
  notes: NoteCheck): Plan {
  const spec = input as { screens?: { id: string; file: string }[] };
  const found = sizes ?? new Map((spec.screens ?? []).map((s) =>
    [s.id, imageSize(s.file)] as const));
  return compileWalkthrough(input, found, { ground: t.colours.ground,
    accent: t.colours.accent }, notes);
}

export function walkthrough(t: BrandTokens, input: WalkthroughInput,
  sizes: Map<string, Size> | undefined,
  notes: NoteCheck): WalkthroughPiece {
  const p = walkthroughPlan(t, input, sizes, notes);
  const parts = [deviceFrame(p), screenFlow(p), calloutLayer(p),
    cursorLayer(p, t.colours.ink)];
  const w = words(p);
  const { art, canvas } = p.spec;
  const { w: cw, h: ch } = formats[canvas.format as Format];
  const vars = `#root{--surface:${art.surface};--ink:${t.colours.ink}}`;
  const html = `<div class="env" style="background:${ENV[art.environment]}">` +
    `</div><div class="cam${p.spec.camera.lens === "soft" ? " soft" : ""}" ` +
    `id="cam" style="width:${cw}px;height:${ch}px">` +
    `${parts.map((x) => x.html).join("")}</div>${w.html}`;
  return {
    html, css: vars + CSS + parts.map((x) => x.css).join(""),
    anims: [...parts.flatMap((x) => x.anims), ...w.anims],
    duration: canvas.duration, dir: p.rtl ? "rtl" : "ltr",
    assets: p.spec.screens.map((s) => s.file),
    format: canvas.format as Format, plan: p,
  };
}
