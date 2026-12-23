// Keyboard focus and the cookie notice. The library moves focus to the
// notice when it opens, but then holds Tab inside it. The notice asks a
// question without blocking the page, so Tab is left to the browser
// (the choices panel is a real dialog and keeps its hold). When it
// closes, focus goes back to where the visitor last was on the page.
const NOTICE = "#cc-main .cm";

export interface NoticeFocus {
  restore: () => void;
  dispose: () => void;
}

export function noticeFocus(doc: Document = document): NoticeFocus {
  const win = doc.defaultView!;
  let last: HTMLElement | null = null;
  const seen = (e: Event): void => {
    const t = e.target as HTMLElement;
    if (!t.closest?.("#cc-main")) last = t;
  };
  const free = (e: KeyboardEvent): void => {
    if (e.key !== "Tab" || !(e.target as Element).closest?.(NOTICE)) return;
    // before the library's own listener, which would turn focus back
    e.stopImmediatePropagation();
  };
  doc.addEventListener("focusin", seen, true);
  win.addEventListener("keydown", free, true);
  return {
    restore: () => {
      const at = doc.activeElement;
      // only when the close would leave the visitor nowhere
      const lost = !at || at === doc.body || !!at.closest("#cc-main");
      if (lost && last?.isConnected) last.focus({ preventScroll: true });
    },
    dispose: () => {
      doc.removeEventListener("focusin", seen, true);
      win.removeEventListener("keydown", free, true);
    },
  };
}
