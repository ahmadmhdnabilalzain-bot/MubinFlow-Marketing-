// Hide-on-scroll header: slides away on a scroll down, returns on a
// scroll up or near the top. A small dead zone stops jitter from a
// trackpad flipping it. Focus inside the header keeps it visible, so a
// keyboard visitor never loses the control they are on.
import {
  nextFrame, stopFrame,
} from "../../../../../tools/lib/governor.mjs";
import type { Env } from "../../capabilities";

/** Next hidden state from the last and current scroll positions. */
export function nextHidden(prev: number, y: number, hidden: boolean,
  o: { threshold?: number; revealAt?: number } = {}): boolean {
  const dead = o.threshold ?? 6, near = o.revealAt ?? 80;
  if (y <= near) return false;
  const d = y - prev;
  if (Math.abs(d) < dead) return hidden;
  return d > 0;
}

export interface HideOptions { threshold?: number; revealAt?: number }
export interface Hide { dispose: () => void; hidden: () => boolean }

export function mountHide(header: HTMLElement, env: Env,
  o: HideOptions = {}): Hide {
  const doc = header.ownerDocument, win = doc.defaultView!;
  const s = header.style;
  // Only a header the page leaves in the flow is made sticky; one the
  // stylesheet already fixed or stuck keeps its own rules.
  const sticky = doc.defaultView!.getComputedStyle(header).position ===
    "static";
  const was = { position: s.position, top: s.top };
  if (sticky) { s.position = "sticky"; s.top ||= "0"; }
  s.transition = env.reducedMotion ? "none" : "transform 220ms ease";
  let last = win.scrollY, hidden = false, raf = 0;
  const apply = (h: boolean): void => {
    hidden = h;
    s.transform = h ? "translateY(-100%)" : "translateY(0)";
    header.toggleAttribute("data-hidden", h);
  };
  const tick = (): void => {
    raf = 0;
    const y = win.scrollY;
    const keep = header.contains(doc.activeElement);
    apply(keep ? false : nextHidden(last, y, hidden, o));
    // The reference moves only once a scroll has passed the dead zone,
    // so a slow, steady scroll adds up instead of never counting.
    if (keep || y <= (o.revealAt ?? 80) ||
      Math.abs(y - last) >= (o.threshold ?? 6)) last = y;
  };
  const on = (): void => { if (!raf) raf = nextFrame(tick, win); };
  const focus = (): void => apply(false);
  win.addEventListener("scroll", on, { passive: true });
  header.addEventListener("focusin", focus);
  return { hidden: () => hidden, dispose: () => {
    win.removeEventListener("scroll", on);
    header.removeEventListener("focusin", focus);
    stopFrame(raf);
    s.transform = ""; s.transition = ""; header.removeAttribute("data-hidden");
    if (sticky) { s.position = was.position; s.top = was.top; }
  } };
}
