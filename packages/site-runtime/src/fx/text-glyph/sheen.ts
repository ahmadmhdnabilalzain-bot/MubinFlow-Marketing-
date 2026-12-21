// Gradient sheen on text: a band of light sliding across the words,
// made with background-clip:text on the whole run (so it is safe for
// Arabic, where letters join). The plain colour is the fallback: where
// background-clip:text is missing the text keeps that colour and stays
// readable. Reduced motion shows the gradient still.
export interface SheenOptions {
  base: string; light: string; angle?: number; seconds?: number;
  reducedMotion?: boolean; rtl?: boolean;
}
export interface Sheen { animation: Animation | null; revert: () => void }

export function sheenGradient(o: SheenOptions): string {
  const a = o.angle ?? 100;
  return `linear-gradient(${a}deg, ${o.base} 0%, ${o.base} 40%, ` +
    `${o.light} 50%, ${o.base} 60%, ${o.base} 100%)`;
}

export function sheenText(el: HTMLElement, o: SheenOptions): Sheen {
  const saved = el.getAttribute("style");
  el.style.color = o.base;
  el.style.backgroundImage = sheenGradient(o);
  el.style.backgroundSize = "250% 100%";
  el.style.backgroundClip = "text";
  el.style.setProperty("-webkit-background-clip", "text");
  el.style.setProperty("-webkit-text-fill-color", "transparent");
  el.style.backgroundPosition = o.rtl ? "0% 0" : "100% 0";
  const revert = (): void => {
    if (saved === null) el.removeAttribute("style");
    else el.setAttribute("style", saved);
  };
  if (o.reducedMotion) {
    el.style.backgroundPosition = "50% 0";
    return { animation: null, revert };
  }
  const [from, to] = o.rtl ? ["0% 0", "100% 0"] : ["100% 0", "0% 0"];
  const animation = el.animate([{ backgroundPosition: from },
    { backgroundPosition: to }], { duration: (o.seconds ?? 3) * 1000,
    iterations: Infinity, easing: "linear" });
  return { animation, revert: () => { animation.cancel(); revert(); } };
}
