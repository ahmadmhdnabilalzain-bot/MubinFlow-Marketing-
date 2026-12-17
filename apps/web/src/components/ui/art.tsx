import ribbon from "../../app/art/ribbon.jpg";
import glass from "../../app/art/glass.jpg";
import tray from "../../app/art/tray.jpg";

/** Our own generated picture (tools/app-art.mjs --ui, in the palette:
 * cool ink and one warm edge light), laid under a deep panel. */
export function Backdrop({ pane, className = "" }: { pane?: boolean;
  className?: string }) {
  return /* eslint-disable-next-line @next/next/no-img-element */ <img
    src={(pane ? glass : ribbon).src} alt="" aria-hidden loading="lazy"
    className={`pointer-events-none absolute inset-0 size-full `
      + `object-cover opacity-40 mix-blend-screen ${className}`} />;
}

/** The calm tray of cards above an empty state. */
export function StillLife() {
  return /* eslint-disable-next-line @next/next/no-img-element */ <img
    src={tray.src} alt="" aria-hidden loading="lazy"
    className="mb-5 h-32 w-full max-w-xs rounded-2xl object-cover
      shadow-[0_0_0_1px_var(--edge)]" />;
}
