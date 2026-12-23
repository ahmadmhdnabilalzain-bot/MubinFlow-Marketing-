// Tells a drawing when its box has changed size: a phone turned, a
// window dragged. A box that is hidden (no size) is not reported.
export function watchSize(el: HTMLElement, changed: () => void): () => void {
  if (typeof ResizeObserver === "undefined") return () => undefined;
  let w = el.clientWidth, h = el.clientHeight;
  const ro = new ResizeObserver(() => {
    const nw = el.clientWidth, nh = el.clientHeight;
    if (!nw || !nh || (nw === w && nh === h)) return;
    w = nw; h = nh;
    changed();
  });
  ro.observe(el);
  return () => ro.disconnect();
}
