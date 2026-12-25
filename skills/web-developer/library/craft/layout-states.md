# State matrix: one language for every control

Verified: 2026-12-14

## Technique

Components read custom properties; a state only changes properties.
Hover, focus-visible, pressed and disabled then exist for buttons,
links, cards, tabs and the language switch from one rule set. The
matrix page (`4-states.html`) shows them side by side using `.is-*`
classes that share the variables with the real pseudo-classes.

## Evidence [S39115]

- Netlify buttons: radius 360 px, transition `background-color 0.2s
  cubic-bezier(0.33, 1, 0.68, 1)`. Pebble: 0.25 s on background and
  colour, radius 10, height 56. Appwrite: 0.15 s, radius 8, height
  36 to 40. MORAL: 0.3 s on colour, border and background.
- Fabric: border-colour 0.2 s only. All of them animate 0.15 to 0.3 s.
- Showcase buttons are 36 to 56 px tall; ours are 48 (44 minimum).

## The matrix

- Rest: base. Hover: accent fill, lift -2px, arrow +4px. Focus-visible:
  3px ring, 2px offset, ring colour from context. Pressed: scale 0.97,
  deeper fill, arrow +1px. Disabled: sand fill, grey text, no lift.
- Link: underline height 0.08em at rest, 0.16em hover, 0.3em pressed.
- Card: lift -4px, image scale 1.04, ring, arrow +6px; pressed -1px.
- Tab: hover wash 8 percent; selected inverts and gains weight 600.
- Language switch: same wash and press; pressed state inverts.

```css
.btn { --b-bg: var(--fg); --b-fg: var(--bg); --y: 0px; --s: 1;
  background: var(--b-bg); color: var(--b-fg);
  transform: translateY(var(--y)) scale(var(--s));
  transition: background 200ms var(--ease), transform 120ms var(--ease); }
@media (hover: hover) { .btn:hover { --b-bg: var(--accent); --y: -2px; } }
.btn:active { --y: 0px; --s: 0.97; }
:where(a, button, [role='tab']):focus-visible {
  outline: 3px solid var(--ring); outline-offset: 2px; }
.btn[disabled] { --b-bg: var(--paper-2); --b-fg: #8a948e; cursor:
  not-allowed; }
```

Rules: gate hover with `(hover: hover)` so touch never sticks; never
remove outlines without a replacement; `:focus-visible`, not `:focus`;
the ring colour flips on dark grounds (signal on night). Contrast of
the ring against its ground at least 3:1. [judgment]

## Failure prevented

Only the primary button reacts; links that give no focus ring; hover
that stays on after a tap; a disabled button that looks clickable.

## Phone and RTL

Phone: tap targets at least 44 px; no hover-only information; `:active`
carries the feedback. RTL: arrows use `translateX(calc(4px * var(--dir)))`
and the glyph itself is mirrored (`scaleX(var(--dir))`); the link
underline grows from `right` (`[dir='rtl'] .link { background-position:
right 100% }`).

## Sources

[S39115], [S39210] `src/states.css`, `4-states.html`.
