# Building: the base for every page

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

## Base for every page
The colours are NAMES. No value is given here: each comes from the client,
and with none set the page shows magenta, lime and yellow, so it cannot
ship by accident.
```css
:root{--ground:var(--brand-ground,#f0f);--ink:var(--brand-ink,#0f0);
  --accent:var(--brand-accent,#ff0);--deep:var(--brand-deep,#f0f);
  --alert:var(--brand-alert,#0ff);
  --body:clamp(1rem,.95rem + .25vw,1.125rem)}
body{margin:0;background:var(--ground);color:var(--ink);
  font:400 var(--body)/1.5 Inter,sans-serif}
h1{font-size:var(--h);line-height:1;letter-spacing:-.02em;
  text-wrap:balance}h2{font-size:var(--sub);line-height:1.15}
p{max-width:66ch}a{color:var(--accent)}
```
| Name | Comes from |
|---|---|
| `--brand-ground` | the lightest or darkest calm tone of their material |
| `--brand-ink` | the far tone from the ground, from logo or photo |
| `--brand-accent` | the logo's own colour |
| `--brand-deep` | a second tone of their place or product |
| `--brand-alert` | a red that reads on their ground, for errors only |

Self-host the brand's fonts (else Inter and IBM Plex Sans Arabic,
`font-display:swap`); add the `width=device-width` viewport tag.
Headline face: the brand's own; else one OFL display face we hold,
Fraunces (warm serif, `packages/social-templates/fonts/`), and Arabic
headlines in Plex Arabic 600. Never leave a headline to the system.
