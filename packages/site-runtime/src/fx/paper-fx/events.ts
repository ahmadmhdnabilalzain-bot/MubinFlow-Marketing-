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

/** Focusable, named as a button, and told apart by aria-pressed. */
export function asButton(el: HTMLElement, label?: string): void {
  el.setAttribute("tabindex", "0");
  el.setAttribute("role", "button");
  el.setAttribute("aria-pressed", "false");
  if (label) el.setAttribute("aria-label", label);
}

/** Enter and Space activate; Escape puts the effect back. */
export function keyHandler(on: () => void, off?: () => void) {
  return (e: KeyboardEvent): void => {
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
