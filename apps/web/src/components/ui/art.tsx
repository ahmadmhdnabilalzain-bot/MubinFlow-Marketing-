import silk from "../../app/art/silk.jpg";
import cup from "../../app/art/cup.jpg";

/** Our own generated picture (tools/app-art.mjs --ui), laid under a
 * deep panel as a soft light, never a flat photograph. */
export function Backdrop({ className = "" }: { className?: string }) {
  return /* eslint-disable-next-line @next/next/no-img-element */ <img
    src={silk.src} alt="" aria-hidden loading="lazy"
    className={`pointer-events-none absolute inset-0 size-full `
      + `object-cover opacity-40 mix-blend-soft-light ${className}`} />;
}

/** The calm still life above an empty state. */
export function StillLife() {
  return /* eslint-disable-next-line @next/next/no-img-element */ <img
    src={cup.src} alt="" aria-hidden loading="lazy"
    className="mb-5 h-28 w-full max-w-xs rounded-2xl object-cover
      shadow-[0_0_0_1px_var(--edge)]" />;
}
