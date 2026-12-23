// Follows the reduced-motion setting while the page is open. An effect
// mounted with motion allowed calls this, so a visitor who asks for
// less motion later is heard without a reload. `change(true)` is also
// called at once when the setting is already on.
export function watchMotion(win: Window | null | undefined,
  change: (still: boolean) => void): () => void {
  const mq = win?.matchMedia?.("(prefers-reduced-motion: reduce)");
  if (!mq) return () => undefined;
  const on = () => change(mq.matches);
  mq.addEventListener("change", on);
  if (mq.matches) change(true);
  return () => mq.removeEventListener("change", on);
}
