// Keyboard focus and the cookie notice. The library moves focus to the
// notice when it opens, but then holds Tab inside it. The notice asks a
// question without blocking the page, so Tab is left to the browser
// (the choices panel is a real dialog and keeps its hold). When it
// closes, focus goes back to where the visitor last was on the page.
const NOTICE = "#cc-main .cm";

export interface NoticeFocus {
  /** The notice was drawn: see that focus does reach it. */
  arrive: () => void;
  restore: () => void;
  dispose: () => void;
}

export function noticeFocus(doc: Document = document): NoticeFocus {
  const win = doc.defaultView!;
  let last: HTMLElement | null = null;
  let gone = false;
  // focus has been in the notice: where it goes then is the visitor's
  let reached = false;
  // The library focuses once, 200 ms after drawing. On a busy page the
  // notice is still hidden then and the call is lost, so ask again once
  // it shows, unless it got there, or the visitor is on the page.
  const reach = (): void => {
    const box = doc.querySelector<HTMLElement>(NOTICE);
    if (gone || reached || last || !box) return;
    if (box.contains(doc.activeElement)) return;
    if (win.getComputedStyle(box).visibility === "visible") {
      box.focus({ preventScroll: true });
    } else win.requestAnimationFrame(reach);
  };
  const seen = (e: Event): void => {
    const t = e.target as HTMLElement;
    if (!t.closest?.("#cc-main")) last = t;
    else if (t.closest(NOTICE)) reached = true;
  };
  const free = (e: KeyboardEvent): void => {
    if (e.key !== "Tab" || !(e.target as Element).closest?.(NOTICE)) return;
    // before the library's own listener, which would turn focus back
    e.stopImmediatePropagation();
  };
  doc.addEventListener("focusin", seen, true);
  win.addEventListener("keydown", free, true);
  return {
    // after the library's own attempt, never before it
    arrive: () => {
      reached = false;
      win.setTimeout(reach, 250);
    },
    restore: () => {
      const at = doc.activeElement;
      // only when the close would leave the visitor nowhere
      const lost = !at || at === doc.body || !!at.closest("#cc-main");
      if (lost && last?.isConnected) last.focus({ preventScroll: true });
    },
    dispose: () => {
      gone = true;
      doc.removeEventListener("focusin", seen, true);
      win.removeEventListener("keydown", free, true);
    },
  };
}
