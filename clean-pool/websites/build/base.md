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
  font:400 var(--body)/1.5 var(--face),sans-serif}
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

`--face` is the client's own font; with none, the pair picked for this
client, English and Arabic together, with the reason on file. No pair is a
default, Inter and IBM Plex Sans Arabic included; none picked stops the
build. Self-host it (`font-display:swap`) and add the `width=device-width`
viewport tag. A headline never falls to a system face.
