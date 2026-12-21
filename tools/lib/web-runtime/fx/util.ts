// Shared by the fx adapters (W-CAPC-WIRE). The client's own words stay
// in the mount as its fallback; an adapter reads them from there and
// never carries sample text of its own.
export const textOf = (el: Element): string =>
  (el.textContent ?? '').replace(/\s+/g, ' ').trim();

/** The text of each block child (p, h1..h6, li, span, div) of a mount. */
export function linesOf(host: HTMLElement): string[] {
  return Array.from(host.children).map(textOf).filter(Boolean);
}

const HIDDEN = 'position:absolute;inline-size:1px;block-size:1px;'
  + 'overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';

/** Keeps the fallback in the page for a screen reader but not the eye. */
export function readOnly(host: HTMLElement): () => void {
  const kept = Array.from(host.children) as HTMLElement[];
  const old = kept.map((k) => k.style.cssText);
  kept.forEach((k) => { k.style.cssText += `;${HIDDEN}`; });
  return () => kept.forEach((k, i) => { k.style.cssText = old[i]!; });
}

/** A box that fills the mount, behind its words. */
export function backdrop(host: HTMLElement): HTMLDivElement {
  const box = document.createElement('div');
  box.setAttribute('aria-hidden', 'true');
  box.style.cssText = 'position:absolute;inset:0;z-index:-1;'
    + 'pointer-events:none';
  host.prepend(box);
  return box;
}

/** Runs `go` on the emptied mount; the fallback comes back on a throw. */
export function takeover<T>(host: HTMLElement, go: (label: string) => T): T {
  const saved = host.innerHTML, label = textOf(host);
  host.textContent = '';
  try { return go(label); } catch (e) {
    host.innerHTML = saved;
    throw e;
  }
}

export const rgbOf = (hex: string): [number, number, number] =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as
    [number, number, number];
