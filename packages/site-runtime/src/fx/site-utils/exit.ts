// Exit-intent prompt: once, when the pointer leaves through the top of
// the window. It reads the consent banner's own state and stays silent
// until the visitor has decided, so it never competes with the banner.
// It asks nothing of a visitor who is on a touch screen.
import type { Store } from "../../consent";

export interface ExitOptions {
  /** Called once; show the prompt here. */
  show: () => void;
  /** Pointer must be within this many px of the top edge. Default 8. */
  edge?: number;
}
export interface Exit { dispose: () => void; fired: () => boolean }

/** True when a mouse move reads as heading for the tab bar. */
export function leavesTop(e: { clientY: number; relatedTarget: unknown },
  edge: number): boolean {
  return e.relatedTarget === null && e.clientY <= edge;
}

export function mountExit(doc: Document, store: Pick<Store, "get">,
  o: ExitOptions): Exit {
  const edge = o.edge ?? 8;
  let done = false;
  // A touch screen has no pointer to leave through the top.
  if (doc.defaultView?.matchMedia?.("(hover: none)").matches) {
    return { fired: () => false, dispose: () => undefined };
  }
  const on = (e: MouseEvent): void => {
    if (done || !store.get().decided || !leavesTop(e, edge)) return;
    done = true; o.show(); doc.removeEventListener("mouseout", on);
  };
  doc.addEventListener("mouseout", on);
  return { fired: () => done,
    dispose: () => doc.removeEventListener("mouseout", on) };
}
