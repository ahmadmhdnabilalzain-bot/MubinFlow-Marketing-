// The one screen-reader voice for a swapping text: a polite live
// region that is rewritten once per phrase. Everything that moves is
// aria-hidden, so letters are never read out one by one.
const HIDDEN = "position:absolute;width:1px;height:1px;margin:-1px;" +
  "padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;" +
  "border:0";

export function makeLive(doc: Document, first: string): HTMLElement {
  const s = doc.createElement("span");
  s.setAttribute("aria-live", "polite");
  s.setAttribute("aria-atomic", "true");
  s.style.cssText = HIDDEN;
  s.textContent = first;
  return s;
}

// One write, one announcement.
export function announce(live: HTMLElement, text: string): void {
  live.textContent = text;
}

export const hide = <T extends Element>(el: T): T => {
  el.setAttribute("aria-hidden", "true");
  return el;
};
