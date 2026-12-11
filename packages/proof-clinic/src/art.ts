// Drawn in code: the mark, the hero pearl and doctor monograms.
export const MARK = `<svg class="mark" viewBox="0 0 32 32" width="32"
 height="32" aria-hidden="true"><defs><radialGradient id="mk"
 cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff"/>
<stop offset="1" stop-color="#9fd3cb"/></radialGradient></defs>
<circle cx="16" cy="16" r="14" fill="url(#mk)" stroke="#0f5c58"
 stroke-width="2"/><path d="M9 17c2 5 12 5 14 0" fill="none"
 stroke="#0f5c58" stroke-width="2" stroke-linecap="round"/></svg>`;

export const PEARL = `<svg class="pearl" viewBox="0 0 360 360"
 role="img" aria-label="" aria-hidden="true"><defs>
<radialGradient id="pg" cx="34%" cy="28%" r="80%">
<stop offset="0" stop-color="#fffdf9"/>
<stop offset=".55" stop-color="#e5efe9"/>
<stop offset="1" stop-color="#9fd3cb"/></radialGradient>
<radialGradient id="pg2" cx="50%" cy="50%" r="50%">
<stop offset="0" stop-color="#0f5c58" stop-opacity=".16"/>
<stop offset="1" stop-color="#0f5c58" stop-opacity="0"/>
</radialGradient></defs>
<circle cx="180" cy="180" r="176" fill="url(#pg2)"/>
<circle class="ring r3" cx="180" cy="180" r="150" fill="none"
 stroke="#0f5c58" stroke-opacity=".18"/>
<circle class="ring r2" cx="180" cy="180" r="124" fill="none"
 stroke="#0f5c58" stroke-opacity=".28"/>
<circle cx="180" cy="180" r="98" fill="url(#pg)"
 stroke="#0f5c58" stroke-opacity=".5" stroke-width="2"/>
<path class="smile" pathLength="1" d="M140 190c10 34 70 34 80 0"
 fill="none" stroke="#0f5c58"
 stroke-width="5" stroke-linecap="round"/>
<ellipse cx="150" cy="140" rx="22" ry="12" fill="#fff"
 opacity=".8" transform="rotate(-30 150 140)"/></svg>`;

/** A monogram disc, hue set per doctor, initials from the name. The
 * letters take the page face (`.mono text` in parts.css), so Arabic
 * initials are drawn by a loaded face and never by a system fallback. */
export function monogram(initials: string, hue: number): string {
  return `<svg class="mono" viewBox="0 0 120 120" aria-hidden="true">
<circle cx="60" cy="60" r="58" fill="hsl(${hue} 45% 88%)"/>
<circle cx="60" cy="60" r="44" fill="none" stroke="hsl(${hue} 50% 30%)"
 stroke-opacity=".35" stroke-width="2"/>
<text x="60" y="72" text-anchor="middle" font-size="34"
 fill="hsl(${hue} 55% 22%)">${initials}
</text></svg>`;
}
