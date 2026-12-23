// compare-slider: the first picture (before) lies over the second and
// is cut at the handle, a native range input (pointer, touch and keys).
// Right to left, before sits on the right.
import { clientLine } from "../../../../org/client-arabic/lines";
import type { Adapter } from "../core";
import { langOf } from "../lang";
import { FOCUS, styleOnce, unwrap, wrap } from "./dom";

const B = "[data-mf-compare]";
// the second picture gives the frame its shape; the first lies over it
const CSS = `${B}{position:relative;border-radius:16px;overflow:hidden}`
  + `${B}>img{display:block;inline-size:100%;object-fit:cover}`
  + `${B}>img:last-of-type{block-size:auto}${B}>img:first-of-type{`
  + "position:absolute;inset:0;block-size:100%;z-index:1}"
  // doubled, to beat the runtime's rule that keeps controls in the flow
  + `${B}${B} input[type=range]{position:absolute;inset:0;z-index:3;`
  + "inline-size:100%;"
  + "block-size:100%;margin:0;opacity:0;cursor:ew-resize;"
  + "touch-action:pan-y}"
  + `${B} [data-mf-line]{position:absolute;inset-block:0;z-index:2;`
  + "inline-size:3px;margin-inline-start:-1.5px;background:#fff;"
  + "box-shadow:0 0 0 1px rgba(0,0,0,.45);pointer-events:none}"
  + `${B} [data-mf-line]::after{content:"";position:absolute;`
  + "inset-block-start:50%;inset-inline-start:50%;inline-size:44px;"
  + "block-size:44px;translate:-50% -50%;border-radius:50%;"
  + "background:#fff;box-shadow:0 2px 12px rgba(0,0,0,.35)}"
  + `[dir=rtl] ${B} [data-mf-line]::after{translate:50% -50%}`
  + `${B}:has(input:focus-visible){${FOCUS}}`
  + `${B} [data-mf-tag]{position:absolute;inset-block-end:12px;z-index:2;`
  + "padding:4px 10px;border-radius:8px;background:rgba(0,0,0,.72);"
  + "color:#fff;font-size:14px;pointer-events:none}";

function tag(box: HTMLElement, words: string, side: string): HTMLElement {
  const t = document.createElement("span");
  t.setAttribute("data-mf-tag", "");
  t.style.setProperty(side, "12px");
  t.textContent = words;
  box.append(t);
  return t;
}

export const compareSlider: Adapter = (host) => {
  const imgs = [...host.querySelectorAll("img")];
  if (imgs.length !== 2) throw new Error("two pictures are needed");
  styleOnce("compare", CSS);
  const lang = langOf(host);
  const box = wrap(host, "data-mf-compare");
  const rtl = getComputedStyle(box).direction === "rtl";
  const range = document.createElement("input");
  Object.assign(range, { type: "range", min: "0", max: "100",
    value: "50" });
  range.setAttribute("aria-label", clientLine("ui-words.compare")[lang]);
  const line = document.createElement("span");
  line.setAttribute("data-mf-line", "");
  const added = [range, line,
    tag(box, clientLine("ui-words.before")[lang], "inset-inline-start"),
    tag(box, clientLine("ui-words.after")[lang], "inset-inline-end")];
  box.append(range, line);
  const cut = (): void => {
    const rest = `${100 - Number(range.value)}%`;
    imgs[0]!.style.clipPath = rtl ? `inset(0 0 0 ${rest})`
      : `inset(0 ${rest} 0 0)`;
    line.style.insetInlineStart = `${range.value}%`;
  };
  range.addEventListener("input", cut);
  cut();
  return { dispose: () => {
    added.forEach((a) => a.remove());
    imgs[0]!.style.clipPath = "";
    unwrap(box);
  } };
};
