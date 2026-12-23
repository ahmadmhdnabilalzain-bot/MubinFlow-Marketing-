// Export an effect into a client site (LEDGER 4ng): one self-contained
// HTML snippet (a box, a few lines of CSS and one script, no library, no
// request). The box shows the still first and the live effect only when
// it may run: WebGL present, no reduced-motion request, no low-power
// hint. It pauses off screen and in a hidden tab, lowers its resolution
// when frames run long, and goes back to the still when they still do.
import { marketingComponentName, marketingReactSource,
  type MarketingComponentModel }
  from "./export-react";
import { marketingSvelteSource } from "./export-svelte";
import { cssGradient } from "./fallback";
import { pauseButtonSource } from "./pause-button";
import { buildPreset, colourUniform, VERTEX, type PresetName }
  from "./presets";

export type MarketingExportFormat = "html" | "react" | "svelte";

export type MarketingExportOptions = {
  /** What to write: the HTML snippet (default), a React TSX component
   * or a Svelte component, each self-contained. */
  format?: MarketingExportFormat;
  id?: string;
  /** The still shown first, instead of the CSS gradient (a url). */
  poster?: string;
  /** The card pictures, a 2048 px square of 4 by 3 cells, on the
   * page's own origin; without it the cards are drawn in colour. */
  atlas?: string;
  /** Page-scroll to shader scroll, in cards per screen height. */
  scrollRate?: number;
  /** Widest pixel ratio drawn. */
  maxDpr?: number;
  /** False measures the raw frame rate: no lowering, no still. */
  budget?: boolean;
  /** Draw even when a low-power hint is present (tests only). */
  force?: boolean;
};
export type MarketingExported = {
  format: MarketingExportFormat;
  /** The export in the chosen format: HTML, TSX or Svelte text. */
  code: string;
  /** The HTML snippet; only for format "html" (same as `code`). */
  html: string;
  /** A file name for `code`, e.g. MarketingFxOrb.tsx. */
  file: string;
  bytes: number;
  gzipHint: number;
};

const RUNTIME = `(function(){var C=__CFG__,s=document.currentScript,
p=s&&s.previousElementSibling,
el=p&&p.id===C.id?p:document.getElementById(C.id);
if(!el)return;
var dead=0,held=false,unpress=null;
__STOP__
function still(why){dead=1;el.setAttribute("data-fx","still");
el.setAttribute("data-why",why);var c=el.querySelector("canvas");
if(c)c.remove();
if(unpress)unpress();var x=gl&&gl.getExtension("WEBGL_lose_context");
if(x)x.loseContext();}
var n=navigator,q=matchMedia("(prefers-reduced-motion: reduce)");
var cv=document.createElement("canvas"),gl=null;
try{gl=cv.getContext("webgl",{antialias:false,
powerPreference:"low-power"});}catch(e){}
var cn=n.connection||{};
var low=cn.saveData||(n.deviceMemory&&n.deviceMemory<=2)||
(n.hardwareConcurrency&&n.hardwareConcurrency<=2);
if(!gl)return still("no-webgl");
if(q.matches)return still("reduced-motion");
if(low&&!C.force)return still("low-power");
function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);
gl.compileShader(o);if(!gl.getShaderParameter(o,35713))throw 1;
return o;}
var P=gl.createProgram();
try{gl.attachShader(P,sh(35633,C.vs));gl.attachShader(P,sh(35632,C.fs));
gl.linkProgram(P);if(!gl.getProgramParameter(P,35714))throw 1;}
catch(e){return still("shader-failed");}
gl.useProgram(P);gl.bindBuffer(34962,gl.createBuffer());
gl.bufferData(34962,new Float32Array([-1,-1,1,-1,-1,1,1,1]),35044);
var a=gl.getAttribLocation(P,"p");gl.enableVertexAttribArray(a);
gl.vertexAttribPointer(a,2,5126,false,0,0);
function U(k){return gl.getUniformLocation(P,k);}
gl.uniform3fv(U("u_c"),new Float32Array(C.cols));gl.uniform1f(U("u_n"),C.n);
if(C.atlas){var im=new Image();im.onload=function(){
gl.bindTexture(3553,gl.createTexture());
gl.texImage2D(3553,0,6408,6408,5121,im);
gl.texParameteri(3553,10241,9729);gl.texParameteri(3553,10240,9729);
gl.texParameteri(3553,10242,33071);gl.texParameteri(3553,10243,33071);
gl.uniform1i(U("u_tex"),0);gl.uniform1f(U("u_hasTex"),1);};
im.src=C.atlas;}
var uT=U("u_time"),uR=U("u_res"),uM=U("u_mouse"),uS=U("u_scroll");
cv.setAttribute("aria-hidden","true");
cv.style.cssText="position:absolute;inset:0;width:100%;height:100%";
el.appendChild(cv);el.setAttribute("data-fx","live");
unpress=mfStop(el,function(on){held=on;last=0;
if(on)stop();else go();});
var sc=1,mx=.5,my=.5,tx=.5,ty=.5,raf=0,seen=true,last=0,slow=[],frames=0;
var t0=performance.now();
el.addEventListener("pointermove",function(e){var b=el.getBoundingClientRect();
tx=(e.clientX-b.left)/b.width;ty=1-(e.clientY-b.top)/b.height;});
function size(){var d=Math.min(devicePixelRatio||1,C.maxDpr)*sc;
var w=Math.max(1,Math.round(el.clientWidth*d)),
h=Math.max(1,Math.round(el.clientHeight*d));
if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}}
function stop(){cancelAnimationFrame(raf);raf=0;}
cv.addEventListener("webglcontextlost",function(e){
if(dead)return;e.preventDefault();stop();still("context-lost");});
function go(){if(!dead&&!raf&&!held&&seen&&!document.hidden)
raf=requestAnimationFrame(tick);}
function tick(now){raf=0;
if(last&&now-last<14.7){go();return;}size();mx+=(tx-mx)*.08;my+=(ty-my)*.08;
gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(uR,cv.width,cv.height);
gl.uniform1f(uT,(now-t0)/1000);gl.uniform2f(uM,mx,my);
gl.uniform1f(uS,(scrollY/innerHeight)*C.scrollRate);
gl.drawArrays(5,0,4);frames++;el.__frames=frames;
if(C.budget&&last){slow.push(now-last>24?1:0);
if(slow.length>30)slow.shift();
if(slow.length>=30&&slow.reduce(function(x,y){return x+y;})>=12){
if(sc>.55){sc*=.8;slow=[];}else{stop();return still("over-budget");}}}
last=now;go();}
document.addEventListener("visibilitychange",function(){last=0;
if(document.hidden)stop();else go();});
if(window.IntersectionObserver)new IntersectionObserver(function(e){
seen=e[0].isIntersecting;last=0;if(seen)go();else stop();}).observe(el);
q.addEventListener&&q.addEventListener("change",function(){
if(q.matches){stop();still("reduced-motion");}});
go();})();`;

/** Text as a JS string built from short quoted pieces, one a line, so
 * no line of the page runs long. */
const pieces = (text: string, n = 56): string => "[\n"
  + (text.match(new RegExp(`[^]{1,${n}}`, "g")) ?? []).map(
    (c) => JSON.stringify(c)).join(",\n") + '\n].join("")';

/** Text made safe inside a double-quoted HTML attribute. */
const attr = (s: string): string => s.replace(/&/g, "&amp;")
  .replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** A short, repeatable mark of some text (FNV-1a), so two exports on
 * one page do not share an id. */
const mark = (s: string): string => {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++)
    h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(36);
};

/** Numbers as a JS array, eight to a line. */
const numbers = (v: number[]): string => "[\n" + Array.from(
  { length: Math.ceil(v.length / 8) }, (_, i) => v.slice(i * 8, i * 8 + 8)
    .join(",")).join(",\n") + "\n]";

/** The component model both framework exports are written from. */
function componentModel(name: PresetName, hexes: readonly string[],
  o: MarketingExportOptions): MarketingComponentModel {
  const pre = buildPreset(name, hexes);
  const cols = Array.from(colourUniform(pre.colours)).map(
    (v) => Math.round(v * 1e4) / 1e4);
  return { name, vs: VERTEX, fs: pre.fragment, cols,
    n: pre.colours.length, grad: cssGradient(hexes),
    poster: o.poster ?? null, atlas: o.atlas ?? null,
    scrollRate: o.scrollRate ?? 0.6, maxDpr: o.maxDpr ?? 1.5,
    budget: o.budget !== false, force: o.force === true };
}

const FILES = { react: ".tsx", svelte: ".svelte" } as const;

/** The export for `name` in the brand colours `hexes`: the HTML
 * snippet by default, or a React or Svelte component (`o.format`). */
export function marketingExportEffect(name: PresetName,
  hexes: readonly string[], o: MarketingExportOptions = {}):
  MarketingExported {
  const format = o.format ?? "html";
  if (format === "html") return exportHtml(name, hexes, o);
  const m = componentModel(name, hexes, o);
  const code = format === "react" ? marketingReactSource(m)
    : marketingSvelteSource(m);
  const bytes = new TextEncoder().encode(code).length;
  return { format, code, html: "",
    file: marketingComponentName(name) + FILES[format], bytes,
    gzipHint: Math.round(bytes / 3) };
}

function exportHtml(name: PresetName, hexes: readonly string[],
  o: MarketingExportOptions): MarketingExported {
  const pre = buildPreset(name, hexes);
  const cols = Array.from(colourUniform(pre.colours)).map(
    (v) => Math.round(v * 1e4) / 1e4);
  const js = (v: unknown) => JSON.stringify(v).replace(/</g, "\\u003c");
  const body = `vs:${pieces(VERTEX)},\n`
    + `fs:${pieces(pre.fragment)},\ncols:${numbers(cols)},\n`
    + `n:${pre.colours.length},scrollRate:${o.scrollRate ?? 0.6},`
    + `maxDpr:${o.maxDpr ?? 1.5},\nbudget:${o.budget !== false},`
    + `force:${o.force === true},\natlas:${js(o.atlas ?? null)}}`;
  const grad = cssGradient(hexes).replace(/, /g, ",\n").replace(/"/g, "'");
  const url = (p: string) => attr(JSON.stringify(
    p.replace(/'/g, "%27")).replace(/"/g, "'"));
  const bg = o.poster
    ? `center / cover no-repeat url(${url(o.poster)}),\n${grad}` : grad;
  // Named from what it holds, so the same snippet keeps the same id.
  const id = o.id ?? `mf-fx-${name}-${mark(body + bg)}`;
  const cfg = `{id:${js(id)},\n${body}`;
  const html = `<div id="${attr(id)}" class="mf-fx" data-fx="still"\n`
    + `style="position:relative;overflow:hidden;width:100%;height:100%;\n`
    + `background:${bg}"></div>\n`
    + `<script>${RUNTIME.replace("__CFG__", () => cfg)
      .replace("__STOP__", () => pauseButtonSource())}</script>\n`;
  const bytes = new TextEncoder().encode(html).length;
  return { format: "html", code: html, html,
    file: `${o.id ?? `mf-fx-${name}`}.html`,
    bytes, gzipHint: Math.round(bytes / 3) };
}
