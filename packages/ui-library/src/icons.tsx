import type { CSSProperties } from "react";
import type { IconName } from "./types";

const PATHS: Record<IconName, string> = {
  arrow: "M4 12h14M13 6l6 6-6 6",
  check: "M5 12.5l4.5 4.5L19 7.5",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  close: "M6 6l12 12M18 6L6 18",
  menu: "M4 7h16M4 12h16M4 17h16",
  star: "M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9 6.8 19.7l1-5.9"
    + "L3.5 9.7l5.9-.8z",
  play: "M8 5.5v13l11-6.5z",
  chevron: "M8 10l4 4 4-4",
  chat: "M5 6h14v9H10l-4 3.5V15H5z",
  pin: "M12 21s6-5.6 6-10.5A6 6 0 0 0 6 10.5C6 15.4 12 21 12 21z"
    + "M12 12.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  clock: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4.5l3 1.5",
  spark: "M12 3l1.8 6.2L20 11l-6.2 1.8L12 19l-1.8-6.2L4 11l6.2-1.8z",
  shield: "M12 3.5l7 2.5v5.5c0 4-3 7.2-7 9-4-1.8-7-5-7-9V6z",
  chart: "M5 19V9M12 19V5M19 19v-7",
  pen: "M5 19l1-4L16 5l3 3L9 18z",
  phone: "M7 4h3l1.5 4-2 1.5a10 10 0 0 0 5 5l1.5-2 4 1.5v3a2 2 0 0 1-2 2"
    + "A14 14 0 0 1 5 6a2 2 0 0 1 2-2z",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.6 3.8 "
    + "5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9s1.3-6.4 3.8-9z",
  bolt: "M13 3L5 13.5h6L10 21l8-10.5h-6z",
  lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  building: "M5 21V4h9v17M14 9h5v12M8 8h3M8 12h3M8 16h3M3 21h18",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16.5 16.5L21 21",
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 "
    + "10z",
  tag: "M3 12V4h8l10 10-8 8zM7.5 8.5h.01",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 "
    + "0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  download: "M12 4v11M7.5 11L12 15.5 16.5 11M5 20h14",
  bell: "M6 17v-6a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4",
  home: "M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6",
  info: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8h.01",
  camera: "M4 8h3l2-3h6l2 3h3v11H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 "
    + "0 7z",
};

/** The soft body of an icon: a second tone drawn under the line, in the
 * same colour at low opacity, so the set reads as duotone. Icons that
 * are only lines (arrow, check, plus, menu) have none. */
const TONE: Partial<Record<IconName, string>> = {
  star: PATHS.star, chat: "M5 6h14v9H10l-4 3.5V15H5z", pin: "M12 21s6-5.6 "
    + "6-10.5A6 6 0 0 0 6 10.5C6 15.4 12 21 12 21z",
  clock: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z", spark: PATHS.spark,
  shield: PATHS.shield, pen: PATHS.pen, mail: "M4 6h16v12H4z",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z", bolt: PATHS.bolt,
  lock: "M6 11h12v9H6z", calendar: "M4 6h16v14H4z",
  building: "M5 21V4h9v17z", heart: PATHS.heart, tag: "M3 12V4h8l10 10-8 8z",
  bell: PATHS.bell, home: "M6 10v10h12V10l-6-5z",
  info: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
  camera: "M4 8h3l2-3h6l2 3h3v11H4z", play: PATHS.play,
  chart: "M4 14h3v6H4zM10.5 6h3v14h-3zM17 11h3v9h-3z",
};

/** Decorative icon. Flips in right-to-left when `flip` is set. */
export function MarketingIcon(p: { name: IconName; flip?: boolean;
  size?: number }) {
  return (
    <svg className={p.flip ? "mf-icon mf-flip" : "mf-icon"} aria-hidden="true"
      focusable="false" viewBox="0 0 24 24" width={p.size ?? 20}
      height={p.size ?? 20} fill="none" stroke="currentColor"
      strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"
      style={{ strokeWidth: "var(--mf-icon-stroke, 1.75)",
        strokeLinecap: "var(--mf-icon-cap, round)" } as unknown as
        CSSProperties}>
      {TONE[p.name] ? <path d={TONE[p.name]} fill="currentColor"
        fillOpacity=".16" stroke="none" /> : null}
      <path d={PATHS[p.name]} />
    </svg>
  );
}
