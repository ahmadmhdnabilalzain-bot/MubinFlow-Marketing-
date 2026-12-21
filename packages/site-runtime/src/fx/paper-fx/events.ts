// Shared wiring for the paper effects: listen to many events at once,
// make an element behave as a toggle button, and read a pointer's
// distance from the start edge.
type Handlers = Record<string, (e: never) => void>;

/** Add every handler; the returned function removes them all. */
export function listen(el: HTMLElement, h: Handlers): () => void {
  for (const [k, f] of Object.entries(h)) {
    el.addEventListener(k, f as EventListener);
  }
  return () => {
    for (const [k, f] of Object.entries(h)) {
      el.removeEventListener(k, f as EventListener);
    }
  };
}

const BUTTON_ATTRS = ["tabindex", "role", "aria-pressed", "aria-label"];

/** Focusable, named as a button, and told apart by aria-pressed. The
 * returned function puts the element's own attributes back. */
export function asButton(el: HTMLElement, label?: string): () => void {
  const before = BUTTON_ATTRS.map((a) => [a, el.getAttribute(a)] as const);
  el.setAttribute("tabindex", "0");
  el.setAttribute("role", "button");
  el.setAttribute("aria-pressed", "false");
  if (label) el.setAttribute("aria-label", label);
  return () => {
    for (const [a, v] of before) {
      if (v === null) el.removeAttribute(a); else el.setAttribute(a, v);
    }
  };
}

/** Enter and Space activate; Escape puts the effect back. A key
 * pressed in a link or button inside the card is that control's own. */
export function keyHandler(on: () => void, off?: () => void) {
  return (e: KeyboardEvent): void => {
    if (e.target !== e.currentTarget) return;
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); on(); }
    else if (e.key === "Escape" && off) off();
  };
}

export const makeLayer = (css: string, name: string): HTMLDivElement => {
  const d = document.createElement("div");
  d.setAttribute("aria-hidden", "true");
  d.dataset[name] = "";
  d.style.cssText = css;
  return d;
};

export function ensurePositioned(el: HTMLElement): void {
  if (getComputedStyle(el).position === "static") {
    el.style.position = "relative";
  }
}

/** Pixels a press must travel before it is a drag. Capturing the
 * pointer on press would send the click of a link or button inside the
 * card to the card itself, so capture waits for the drag. */
export const DRAG_PX = 4;

export function dragged(e: PointerEvent, x0: number, y0: number): boolean {
  return Math.hypot(e.clientX - x0, e.clientY - y0) > DRAG_PX;
}
