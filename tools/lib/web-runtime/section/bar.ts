// contact-bar: the mount's own call, chat and map links sit in a bar at
// the foot of a phone screen and stay in place on wider ones. The page
// keeps room under its last line, and the pause control moves above it.
import type { Adapter } from "../core";
import { FOCUS, INK, styleOnce, unwrap, wrap } from "./dom";

const B = "[data-mf-bar]";
const CSS = `${B}{display:flex;gap:8px;flex-wrap:wrap}`
  + `${B} a{display:flex;align-items:center;justify-content:center;`
  + "min-block-size:44px;padding:0 18px;border-radius:12px;"
  + `border:1px solid ${INK};color:inherit;text-decoration:none;`
  + `font-weight:600;text-align:center}${B} a:focus-visible{${FOCUS}}`
  + "@media (max-width:767px){"
  + `${B}{position:fixed;inset-inline:0;inset-block-end:0;z-index:50;`
  + "flex-wrap:nowrap;padding:8px 12px calc(8px + "
  + "env(safe-area-inset-bottom));background:var(--mf-bar-bg);"
  + `color:var(--mf-bar-ink);border-block-start:1px solid ${INK}}`
  + `${B} a{flex:1;min-inline-size:0;padding:0 8px}`
  + "body[data-mf-has-bar]{padding-block-end:var(--mf-bar-room)!important}"
  + "body[data-mf-has-bar] [data-mf-pause]{inset-block-end:"
  + "calc(var(--mf-bar-room) + 8px)}}";

/** The first solid colour behind an element, or white. */
function behind(el: Element | null): string {
  for (; el; el = el.parentElement) {
    const c = getComputedStyle(el).backgroundColor;
    if (c !== "rgba(0, 0, 0, 0)" && c !== "transparent") return c;
  }
  return "#fff";
}

export const contactBar: Adapter = (host) => {
  styleOnce("bar", CSS);
  const bg = behind(host), ink = getComputedStyle(host).color;
  const box = wrap(host, "data-mf-bar");
  box.style.setProperty("--mf-bar-bg", bg);
  box.style.setProperty("--mf-bar-ink", ink);
  // the runtime isolates a mount; a bar fixed to the screen must not be
  host.style.isolation = "auto";
  const body = document.body;
  body.setAttribute("data-mf-has-bar", "");
  const room = new ResizeObserver(() => body.style.setProperty(
    "--mf-bar-room", `${Math.ceil(box.getBoundingClientRect().height)}px`));
  room.observe(box);
  return { dispose: () => { room.disconnect();
    body.removeAttribute("data-mf-has-bar");
    body.style.removeProperty("--mf-bar-room");
    unwrap(box); } };
};
