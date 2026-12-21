// Mounts the live cursors on a block's own box: the other visitors of
// the same page show as small rings that glide where their pointer is.
// Nothing is stored (no cookie, no local storage), nothing is named,
// and the page speaks only to its own site's relay path. Off for
// reduced motion, a touch screen, a data saver, and a visitor who sent
// Do Not Track or Global Privacy Control. A visible button turns the
// cursors off, and then the page stops sending and listening.
import type { Env } from "../../capabilities";
import { makePeers, makeSender } from "./peers";
import { newId, readMessage, roomOf, type Message } from "./protocol";

export interface LiveOptions {
  /** Path of the relay on the page's own site, e.g. /mf-presence. */
  relay: string;
  max?: number;
  /** The words of the button; English until the Arabic gate attests. */
  hide?: string;
  show?: string;
}
export interface LiveCursors { dispose: () => void; peers: () => number }

/** Why the cursors stay off, or "" when they may run. */
export function offReason(env: Env, nav: Navigator = navigator): string {
  const n = nav as Navigator & { globalPrivacyControl?: boolean };
  if (env.reducedMotion) return "reduced motion";
  if (env.coarsePointer) return "touch screen";
  if (env.saveData) return "data saver";
  if (n.doNotTrack === "1" || n.globalPrivacyControl) return "privacy signal";
  return "";
}

const RING = "position:absolute;left:0;top:0;width:12px;height:12px;" +
  "margin:-6px 0 0 -6px;border:1px solid currentColor;border-radius:50%;" +
  "opacity:.7;will-change:transform;pointer-events:none";
const DOT = "position:absolute;inset:4px;border-radius:50%;" +
  "background:currentColor";

function ghost(layer: HTMLElement): HTMLElement {
  const el = layer.ownerDocument.createElement("span");
  el.style.cssText = RING;
  const dot = layer.ownerDocument.createElement("span");
  dot.style.cssText = DOT;
  el.append(dot);
  layer.append(el);
  return el;
}

function button(host: HTMLElement, o: LiveOptions, on: () => void,
  off: () => void): HTMLButtonElement {
  const b = host.ownerDocument.createElement("button");
  b.type = "button";
  b.setAttribute("aria-pressed", "false");
  b.textContent = o.hide ?? "Hide other visitors";
  b.style.cssText = "position:absolute;inset-inline-end:12px;" +
    "inset-block-end:12px;z-index:3;background:none;color:inherit;" +
    "border:.5px solid rgba(128,128,128,.4);border-radius:6px;" +
    "padding:4px 10px;font:inherit;font-size:.8em;opacity:.5;" +
    "cursor:pointer;transition:transform 40ms, opacity 40ms";
  b.addEventListener("pointerdown", () => {
    b.style.transform = "scale(.985)"; b.style.opacity = ".8";
  });
  b.addEventListener("pointerup", () => {
    b.style.transform = ""; b.style.opacity = ".5";
  });
  b.addEventListener("click", () => {
    const hidden = b.getAttribute("aria-pressed") === "true";
    b.setAttribute("aria-pressed", String(!hidden));
    b.textContent = hidden ? (o.hide ?? "Hide other visitors")
      : (o.show ?? "Show other visitors");
    (hidden ? on : off)();
  });
  return b;
}

export function mountLiveCursors(host: HTMLElement, env: Env,
  o: LiveOptions): LiveCursors | null {
  if (offReason(env) || !/^\/[a-z0-9/_-]{1,40}$/.test(o.relay)) return null;
  const doc = host.ownerDocument, win = doc.defaultView!;
  const id = newId(), peers = makePeers(id, o.max ?? 8);
  const sender = makeSender(id);
  const url = `${o.relay}?room=${encodeURIComponent(
    roomOf(win.location.pathname))}`;
  const layer = doc.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:absolute;inset:0;overflow:hidden;" +
    "pointer-events:none;z-index:2";
  host.append(layer);
  const els = new Map<string, HTMLElement>();
  let source: EventSource | null = null, frame = 0, last = 0, live = true;
  let timer = 0;
  const post = (m: Message) => void win.fetch(url, { method: "POST",
    body: JSON.stringify(m), keepalive: true, credentials: "omit",
    cache: "no-store" }).catch(() => undefined);
  const draw = (t: number) => {
    const map = peers.step(t, Math.min(250, t - (last || t)));
    last = t;
    const r = host.getBoundingClientRect();
    for (const [pid, p] of map) {
      const el = els.get(pid) ?? (els.set(pid, ghost(layer)), els.get(pid)!);
      el.style.transform = `translate(${p.x * r.width}px,${p.y * r.height}px)`;
    }
    for (const [pid, el] of els) {
      if (!map.has(pid)) { el.remove(); els.delete(pid); }
    }
    frame = live ? win.requestAnimationFrame(draw) : 0;
  };
  const move = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) return;
    const m = sender.send(x, y, win.performance.now());
    if (m) post(m);
    else if (sender.pending() && !timer) timer = win.setTimeout(rest, 60);
  };
  const rest = () => {
    timer = 0;
    const m = sender.flush(win.performance.now());
    if (m) post(m);
  };
  const bye = () => post({ id, gone: true });
  const start = () => {
    live = true;
    source = new win.EventSource(`${url}&id=${id}`);
    source.onmessage = (e) => {
      const m = readMessage(String(e.data));
      if (m) peers.apply(m, win.performance.now());
    };
    host.addEventListener("pointermove", move);
    win.addEventListener("pagehide", bye);
    frame = win.requestAnimationFrame(draw);
  };
  const stop = () => {
    live = false;
    source?.close(); source = null;
    host.removeEventListener("pointermove", move);
    win.removeEventListener("pagehide", bye);
    win.cancelAnimationFrame(frame);
    win.clearTimeout(timer); timer = 0;
    bye(); peers.clear(); layer.replaceChildren(); els.clear();
  };
  const toggle = button(host, o, start, stop);
  host.append(toggle);
  start();
  return { peers: () => peers.size(), dispose() {
    stop(); layer.remove(); toggle.remove();
  } };
}
