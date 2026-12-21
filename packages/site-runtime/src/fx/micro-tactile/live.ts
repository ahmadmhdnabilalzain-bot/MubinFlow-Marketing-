// Shared by the controls: the reduced-motion test, one polite live
// region that announces results to screen readers, and one style tag.
export interface Control {
  readonly el: HTMLElement;
  state(): string;
  destroy(): void;
}

export const isReduced = (win: Window = window): boolean =>
  win.matchMedia("(prefers-reduced-motion: reduce)").matches;

const HIDDEN = "position:absolute;inline-size:1px;block-size:1px;" +
  "overflow:hidden;clip-path:inset(50%);" +
  "white-space:nowrap";

/** The same text said again inside this many ms is not written again:
 * a screen reader would read it twice. After it, a repeat (a second
 * "Confirmed") is a new event and is read again. */
export const REPEAT_MS = 2000;

// One region for the whole page. Clearing first makes a repeated
// message (a second "Confirmed", after REPEAT_MS) be read again.
export function announce(msg: string, doc: Document = document): void {
  let live = doc.querySelector<HTMLElement>("[data-mt-live]");
  if (!live) {
    live = doc.createElement("div");
    live.dataset["mtLive"] = "";
    live.setAttribute("role", "status");
    live.setAttribute("aria-live", "polite");
    live.style.cssText = HIDDEN;
    doc.body.append(live);
  }
  const now = Date.now();
  if (live.dataset["mtText"] === msg
    && now - Number(live.dataset["mtAt"] ?? 0) < REPEAT_MS) return;
  live.dataset["mtText"] = msg;
  live.dataset["mtAt"] = String(now);
  live.textContent = "";
  const region = live;
  queueMicrotask(() => { region.textContent = msg; });
}

export const hiddenText = (doc: Document, id: string, text: string) => {
  const s = doc.createElement("span");
  s.id = id;
  s.style.cssText = HIDDEN;
  s.textContent = text;
  return s;
};

let counter = 0;
export const uid = (p: string): string => `${p}-${++counter}`;

export const confirmEvent = (el: HTMLElement, kind: string): void => {
  el.dispatchEvent(new CustomEvent("mt-confirm",
    { bubbles: true, detail: { kind } }));
};
