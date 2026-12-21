// Animated emphasis marks: highlighter, underline and strike that
// follow a phrase across wrapped lines. Each line fragment gets its own
// box and each box grows from the reading start (right for Arabic).
import { mergeLineRects, startEdge, type Box } from "./lines";
import type { MarkKind } from "./contrast";

export interface MarkOptions {
  kind?: MarkKind;
  colour?: string;
  /** Fill strength for a highlight, 0 to 1. */
  alpha?: number;
  /** Which match of the phrase, counting from 0. */
  nth?: number;
  duration?: number;
  /** Line thickness in px for underline and strike. */
  thickness?: number;
  /** Set to false to skip the sweep (reduced motion sets it for you). */
  animate?: boolean;
}

export interface MarkHandle {
  boxes: HTMLElement[];
  animations: Animation[];
  finished: Promise<void>;
  layout: () => void;
  revert: () => void;
}

const REDUCED = "(prefers-reduced-motion: reduce)";
export const reduced = (): boolean =>
  typeof matchMedia === "function" && matchMedia(REDUCED).matches;

// Text as a reader sees it: runs of white space count as one space.
// Each kept character remembers where it sits in the original text.
function flatten(nodes: Text[]): { text: string; at: [Text, number][] } {
  let text = "";
  const at: [Text, number][] = [];
  for (const n of nodes) {
    for (let i = 0; i < n.length; i++) {
      const sp = /\s/.test(n.data[i]!);
      if (sp && (text === "" || text.endsWith(" "))) continue;
      text += sp ? " " : n.data[i]!;
      at.push([n, i]);
    }
  }
  return { text, at };
}

// The nth occurrence of a phrase as a Range, across inline elements.
export function findRange(root: Node, phrase: string, nth = 0):
  Range | null {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  for (let n = w.nextNode(); n; n = w.nextNode()) nodes.push(n as Text);
  const { text, at } = flatten(nodes);
  const want = phrase.replace(/\s+/g, " ").trim();
  let i = -1;
  for (let k = 0; k <= nth && want; k++) i = text.indexOf(want, i + 1);
  if (i < 0 || !want) return null;
  const [sn, so] = at[i]!, [en, eo] = at[i + want.length - 1]!;
  const r = document.createRange();
  r.setStart(sn, so);
  r.setEnd(en, eo + 1);
  return r;
}

function place(el: HTMLElement, b: Box, root: DOMRect, o: Required<
  Pick<MarkOptions, "kind" | "thickness">>): void {
  const x = b.left - root.left, y = b.top - root.top;
  const h = b.bottom - b.top;
  const top = o.kind === "highlight" ? y - 2
    : o.kind === "underline" ? y + h - o.thickness + 1
      : y + h / 2 - o.thickness / 2;
  const height = o.kind === "highlight" ? h + 4 : o.thickness;
  Object.assign(el.style, {
    left: `${x - (o.kind === "highlight" ? 3 : 0)}px`, top: `${top}px`,
    width: `${b.right - b.left + (o.kind === "highlight" ? 6 : 0)}px`,
    height: `${height}px`,
  });
}

function build(root: HTMLElement, range: Range, layer: HTMLElement,
  o: MarkOptions): HTMLElement[] {
  const kind = o.kind ?? "highlight";
  const edge = startEdge(getComputedStyle(root).direction);
  // The layer is the containing block: it starts at the padding edge,
  // inside any border of the root.
  const rr = layer.getBoundingClientRect();
  layer.textContent = "";
  return mergeLineRects([...range.getClientRects()]).map((b) => {
    const el = document.createElement("span");
    el.className = `mf-mark mf-mark-${kind}`;
    el.setAttribute("aria-hidden", "true");
    Object.assign(el.style, {
      position: "absolute", pointerEvents: "none", borderRadius:
        kind === "highlight" ? "0.2em" : "0", background: o.colour ??
        "currentColor", opacity: kind === "highlight" ?
        String(o.alpha ?? 0.35) : "1", zIndex: kind === "highlight" ?
        "-1" : "1", transformOrigin: `${edge} center`,
    });
    place(el, b, rr, { kind, thickness: o.thickness ?? 3 });
    layer.append(el);
    return el;
  });
}

export function markPhrase(root: HTMLElement, phrase: string,
  o: MarkOptions = {}): MarkHandle | null {
  const range = findRange(root, phrase, o.nth ?? 0);
  if (!range) return null;
  const was = { pos: root.style.position, iso: root.style.isolation };
  if (getComputedStyle(root).position === "static") {
    root.style.position = "relative";
  }
  root.style.isolation = "isolate";
  const layer = document.createElement("span");
  layer.className = "mf-marks";
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:absolute;inset:0;pointer-events:none";
  root.append(layer);
  const h: MarkHandle = { boxes: [], animations: [],
    finished: Promise.resolve(), layout: () => {
      // New boxes show the finished state; a running sweep is dropped.
      h.animations.forEach((a) => a.cancel());
      h.animations = [];
      h.boxes = build(root, range, layer, o);
    }, revert: () => {
      ro?.disconnect();
      fonts?.removeEventListener("loadingdone", relay);
      gone = true;
      h.animations.forEach((a) => a.cancel());
      layer.remove();
      root.style.position = was.pos;
      root.style.isolation = was.iso;
    } };
  h.layout();
  // A webfont that loads later moves the words: lay the boxes again.
  const fonts = root.ownerDocument.fonts;
  let gone = false;
  const relay = (): void => { if (!gone) h.layout(); };
  fonts?.addEventListener("loadingdone", relay);
  if (fonts?.status === "loading") void fonts.ready.then(relay);
  if (o.animate !== false && !reduced()) sweep(h, o.duration ?? 600);
  // An observer reports once on start; only a real size change re-lays.
  let size = `${root.clientWidth}x${root.clientHeight}`;
  const ro = typeof ResizeObserver === "function" ?
    new ResizeObserver(() => {
      const now = `${root.clientWidth}x${root.clientHeight}`;
      if (now !== size) { size = now; h.layout(); }
    }) : null;
  ro?.observe(root);
  return h;
}

// Lines grow one after another, like a pen moving down the paragraph.
function sweep(h: MarkHandle, ms: number): void {
  h.animations = h.boxes.map((el, i) => el.animate(
    [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
    { duration: ms, delay: i * ms, easing: "cubic-bezier(.22,.8,.2,1)",
      fill: "both" }));
  h.finished = Promise.all(h.animations.map((a) => a.finished))
    .then(() => undefined, () => undefined);
}
