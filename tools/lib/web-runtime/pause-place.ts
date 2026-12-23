// Where the page's one pause button sits: the bottom end corner of the
// moving block on screen, kept inside the screen while that block shows.
// It goes to another block (the one showing most) only when its own has
// left the screen, and never while the keyboard is on it. It stays one
// element in one place in the page, so its state and focus are kept.
const SIZE = 44;
const GAP = 8;

const seen = (e: Element): number => {
  const r = e.getBoundingClientRect();
  return Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0))
    * Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0));
};

/** Keeps `b` with the block of `hosts` on screen; returns the undo. */
export function follow(b: HTMLElement, hosts: HTMLElement[]): () => void {
  let host = hosts[0]!;
  const place = (): void => {
    const keyed = b.matches(":focus-visible");
    if (!keyed && !seen(host)) {
      const best = [...hosts].sort((x, y) => seen(y) - seen(x))[0]!;
      if (seen(best)) host = best;
    }
    // room kept for the contact bar where the page has one
    const bar = parseFloat(getComputedStyle(document.body)
      .getPropertyValue("--mf-bar-room")) || 0;
    const low = innerHeight - bar - GAP - SIZE;
    const r = host.getBoundingClientRect();
    let top = Math.min(r.bottom - GAP - SIZE, low);
    // off screen with the keyboard away, it goes with its block
    if (seen(host) || keyed) top = Math.max(GAP, Math.min(top, low));
    const left = getComputedStyle(host).direction === "rtl"
      ? r.left + GAP : r.right - GAP - SIZE;
    const x = Math.max(GAP, Math.min(left, innerWidth - GAP - SIZE));
    // never over the sound toggle, which has its own corner of the screen
    const s = document.querySelector(".mf-audio")?.getBoundingClientRect();
    if (s && x < s.right && x + SIZE > s.left && top < s.bottom
      && top + SIZE > s.top) top = s.top - GAP - SIZE;
    b.style.left = `${x}px`;
    b.style.top = `${top}px`;
  };
  const on = { capture: true, passive: true } as const;
  document.addEventListener("scroll", place, on);
  addEventListener("resize", place);
  const boxes = new ResizeObserver(place);
  for (const e of [document.body, ...hosts]) boxes.observe(e);
  b.addEventListener("focus", place);
  b.addEventListener("blur", place);
  place();
  return () => {
    document.removeEventListener("scroll", place, on);
    removeEventListener("resize", place);
    boxes.disconnect();
  };
}
