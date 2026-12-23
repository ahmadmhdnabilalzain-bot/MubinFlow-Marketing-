// The one pause button for a moving background that stands alone: the
// mounted presets, the site runtime's gradient and hero, and (as plain
// JavaScript text) the exported snippets. Words from the gated store,
// in the language of the part of the page it sits in.
import { clientLine } from "../../../org/client-arabic/lines";
import { PAUSE_ICONS, PAUSE_LOOK, paintPause } from "./pause-icon";

type Lang = "en" | "ar";

/** [pause, play] in each language. */
export const pauseWords = (): Record<Lang, string[]> => {
  const l = ["pause", "play"].map((k) => clientLine(`ui-words.${k}`));
  return { en: l.map((x) => x.en), ar: l.map((x) => x.ar) };
};

// the block's own top corner, above whatever the page lays over it
export const PAUSE_STYLE = PAUSE_LOOK + "position:absolute;top:8px;"
  + "inset-inline-end:8px;z-index:2147483000;";

// Inside a built page's block the page's one button governs: the block
// adds none, and is told when the page is paused or played.
function obey(doc: Document, set: (paused: boolean) => void): () => void {
  const root = doc.documentElement;
  const tell = (): void => set(root.hasAttribute("data-mf-paused"));
  const seen = new MutationObserver(tell);
  seen.observe(root, { attributeFilter: ["data-mf-paused"] });
  tell();
  return () => seen.disconnect();
}

/** Puts the button in `el`; `set(true)` means the visitor paused.
 * Returns a function that takes it away. */
export function pauseButton(el: HTMLElement,
  set: (paused: boolean) => void): () => void {
  // a stand-in box with no page around it gets no button
  if (typeof el.closest !== "function") return () => undefined;
  if (el.closest("[data-mf-block]")) return obey(el.ownerDocument, set);
  const lang: Lang = /^ar/i.test(el.closest("[lang]")?.getAttribute("lang")
    ?? "") ? "ar" : "en";
  const words = pauseWords()[lang];
  const b = el.ownerDocument.createElement("button");
  let paused = false;
  b.type = "button";
  b.setAttribute("data-mf-stop", "");
  b.style.cssText = PAUSE_STYLE;
  paintPause(b, paused, words);
  b.onclick = (): void => {
    paused = !paused;
    paintPause(b, paused, words);
    set(paused);
  };
  // the block's own corner: the button is placed against the block
  if (typeof getComputedStyle === "function"
    && getComputedStyle(el).position === "static")
    el.style.position = "relative";
  el.appendChild(b);
  return () => b.remove();
}

// one quoted piece a line, so no line of a pasted page runs long
const lines = (t: string): string => (t.match(/[^]{1,50}/g) ?? [])
  .map((c) => JSON.stringify(c)).join("\n+");

/** The same button as plain JavaScript, for code pasted into a site:
 * mfStop(el, set) returns the function that takes it away. `typed`
 * adds the annotations the component exports need. */
export const pauseButtonSource = (typed = false): string => {
  const w = pauseWords(), any = typed ? ": any" : "";
  return `function mfStop(el${any},set${any})${typed ? ": () => void" : ""}{
if(!el.closest)return function(){};
if(el.closest("[data-mf-block]")){var r=document.documentElement;
var t=function(){set(r.hasAttribute("data-mf-paused"));};
var o=new MutationObserver(t);
o.observe(r,{attributeFilter:["data-mf-paused"]});t();
return function(){o.disconnect();};}
var a=el.closest("[lang]"),w=/^ar/i.test(a?a.getAttribute("lang"):"")?
${JSON.stringify(w.ar)}:
${JSON.stringify(w.en)};
var i=[${lines(PAUSE_ICONS[0])},
${lines(PAUSE_ICONS[1])}];
var b=document.createElement("button"),p=false;b.type="button";
b.setAttribute("data-mf-stop","");
b.style.cssText=
${lines(PAUSE_STYLE)};
var d=function(){var v=w[+p];b.innerHTML=i[+p];b.title=v;
b.setAttribute("aria-label",v);};
b.onclick=function(){p=!p;d();set(p);};
d();el.appendChild(b);return function(){b.remove();};}`;
};
