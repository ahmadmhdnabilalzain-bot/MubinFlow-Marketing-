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
};

/** Decorative icon. Flips in right-to-left when `flip` is set. */
export function MarketingIcon(p: { name: IconName; flip?: boolean;
  size?: number }) {
  return (
    <svg className={p.flip ? "mf-icon mf-flip" : "mf-icon"} aria-hidden="true"
      focusable="false" viewBox="0 0 24 24" width={p.size ?? 20}
      height={p.size ?? 20} fill="none" stroke="currentColor"
      strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={PATHS[p.name]} />
    </svg>
  );
}
