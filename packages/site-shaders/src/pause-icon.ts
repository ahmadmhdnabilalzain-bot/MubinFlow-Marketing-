// The look of the pause button, one for the whole product: a round
// 44 px target with a drawn icon, its word for screen readers and the
// tooltip only. Colours are the page's own pair where it sets one.
// No imports: the page runtime bundles this.
// Kept as short as it can be: every embed carries these letters.
export const PAUSE_SVG = '<svg width="20" height="20" fill="currentColor">';
export const PAUSE_PATHS = ["M5 4h3v12H5zm7 0h3v12h-3z",
  "M6 4l10 6-10 6z"] as const;

/** [while running: two bars, while paused: a triangle]. */
export const PAUSE_ICONS = PAUSE_PATHS.map((d) =>
  `${PAUSE_SVG}<path d="${d}"/></svg>`) as [string, string];

// a button is already border-box and centres what it holds
export const PAUSE_LOOK = "width:44px;height:44px;padding:0;"
  + "border-radius:50%;cursor:pointer;"
  + "color:var(--mf-fg,var(--fg,CanvasText));"
  + "background:color-mix(in srgb,var(--mf-bg,var(--bg,Canvas)) 70%,"
  + "transparent);"
  + "border:1px solid color-mix(in srgb,currentColor 45%,transparent);";

/** Draws the state on `b`: the icon, and the word as its name. */
export function paintPause(b: HTMLElement, paused: boolean,
  words: readonly string[]): void {
  const word = words[+paused]!;
  b.innerHTML = PAUSE_ICONS[+paused]!;
  b.setAttribute("aria-label", word);
  b.title = word;
}
