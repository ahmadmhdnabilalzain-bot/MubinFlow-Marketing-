// The one pause button for a moving background that stands alone: the
// mounted presets, the site runtime's gradient and hero, and (as plain
// JavaScript text) the exported snippets. Words from the gated store,
// in the language of the part of the page it sits in.
import { clientLine } from "../../../org/client-arabic/lines";

type Lang = "en" | "ar";

/** [pause, play] in each language. */
export const pauseWords = (): Record<Lang, string[]> => {
  const l = ["pause", "play"].map((k) => clientLine(`ui-words.${k}`));
  return { en: l.map((x) => x.en), ar: l.map((x) => x.ar) };
};

export const PAUSE_STYLE = "position:absolute;bottom:8px;"
  + "inset-inline-end:8px;z-index:1;min-width:44px;height:44px;"
  + "padding:0 14px;border-radius:22px;border:1px solid #fff;"
  + "background:rgba(0,0,0,.78);color:#fff;font:600 14px/1 system-ui;"
  + "cursor:pointer";

/** Puts the button in `el`; `set(true)` means the visitor paused.
 * Returns a function that takes it away. */
export function pauseButton(el: HTMLElement,
  set: (paused: boolean) => void): () => void {
  // a stand-in box with no page around it gets no button
  if (typeof el.closest !== "function") return () => undefined;
  const lang: Lang = /^ar/i.test(el.closest("[lang]")?.getAttribute("lang")
    ?? "") ? "ar" : "en";
  const words = pauseWords()[lang];
  const b = el.ownerDocument.createElement("button");
  let paused = false;
  b.type = "button";
  b.setAttribute("data-mf-stop", "");
  b.style.cssText = PAUSE_STYLE;
  b.textContent = words[0]!;
  b.onclick = (): void => {
    paused = !paused;
    b.textContent = words[+paused]!;
    set(paused);
  };
  el.appendChild(b);
  return () => b.remove();
}

/** The same button as plain JavaScript, for code pasted into a site:
 * mfStop(el, set) returns the function that takes it away. `typed`
 * adds the annotations the component exports need. */
export const pauseButtonSource = (typed = false): string => {
  const w = pauseWords(), any = typed ? ": any" : "";
  return `function mfStop(el${any},set${any})${typed ? ": () => void" : ""}{
if(!el.closest)return function(){};
var a=el.closest("[lang]"),w=/^ar/i.test(a?a.getAttribute("lang"):"")?
${JSON.stringify(w.ar)}:
${JSON.stringify(w.en)};
var b=document.createElement("button"),p=false;b.type="button";
b.setAttribute("data-mf-stop","");
b.style.cssText=
${JSON.stringify(PAUSE_STYLE).replace(/;/g, ';"\n+"')};
b.textContent=w[0];
b.onclick=function(){p=!p;b.textContent=w[+p];set(p);};
el.appendChild(b);return function(){b.remove();};}`;
};
