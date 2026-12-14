// Fit-to-width: scale one line so its text spans its container exactly.
// Measures at a reference size, then rescales; re-runs on resize and
// when fonts finish loading.
import { useLayoutEffect, type RefObject } from 'react';

export function useFitWidth(
  ref: RefObject<HTMLElement | null>,
  enabled: boolean,
  deps: unknown[] = [],
): void {
  useLayoutEffect(() => {
    const el = ref.current;
    const box = el?.parentElement;
    if (!enabled || !el || !box) return;
    const fit = () => {
      el.style.fontSize = '100px';
      const w = el.scrollWidth || 1;
      const size = (100 * box.clientWidth) / w;
      el.style.fontSize = `${size}px`;
      // Keep descenders inside the reveal mask at the fitted size.
      box.style.paddingBlock = `${size * 0.16}px`;
      box.style.marginBlock = `${-size * 0.08}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    void document.fonts.ready.then(fit);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ...deps]);
}
