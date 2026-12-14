// Inline icons. One icon slot holds four glyphs; CSS shows one.
export const STATE_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true">
<path class="g arrow" d="M5 12h13M13 6l6 6-6 6"/>
<circle class="g ring" cx="12" cy="12" r="9"/>
<path class="g tick" d="M5 12.5l4.5 4.5L19 7.5"/>
<path class="g cross" d="M6 6l12 12M18 6L6 18"/></svg>`;

export const FIELD_ICON = (ok) => ok
  ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"
aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`
  : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"
aria-hidden="true"><path d="M12 7v6M12 17h.01"/></svg>`;
