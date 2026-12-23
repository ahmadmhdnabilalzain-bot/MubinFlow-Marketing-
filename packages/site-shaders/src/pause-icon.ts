// The look of the pause button, one for the whole product: a round
// 44 px target with a drawn icon, its word for screen readers and the
// tooltip only. Colours are the page's own pair where it sets one.
// No imports: the page runtime bundles this.
const svg = (d: string): string => '<svg width="20" height="20" '
  + 'viewBox="0 0 20 20" aria-hidden="true" focusable="false" '
  + `fill="currentColor"><path d="${d}"/></svg>`;

/** [while running: two bars, while paused: a triangle]. */
export const PAUSE_ICONS = [svg("M5 4h3v12H5zM12 4h3v12h-3z"),
  svg("M6 4l10 6-10 6z")] as const;

export const PAUSE_LOOK = "box-sizing:border-box;width:44px;height:44px;"
  + "min-width:44px;padding:0;margin:0;border-radius:50%;"
  + "display:inline-grid;place-items:center;cursor:pointer;"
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
