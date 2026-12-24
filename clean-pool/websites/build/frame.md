# Building: the composed first screen

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

## H13. One subject, two sizes, one edge

When: the first screen, from the frame the concept composed (T12 in
`concept/frame.md`). The box stands for the client's own picture; the
colours are the base's names.
```css
:root{--edge:clamp(1rem,4vw,3.5rem);--big:clamp(3rem,8.6vw,9rem)}
.frame{position:relative;min-height:100svh;padding:var(--edge);
  display:grid;grid-template-columns:repeat(12,minmax(0,1fr));
  grid-template-rows:auto 1fr auto;column-gap:1.5rem}
.subject{grid-column:6/-1;grid-row:1/-1;min-height:55svh;
  margin:calc(var(--edge)*-1);margin-inline-start:0}
h1{grid-column:1/6;grid-row:2;align-self:end;font-size:var(--big);
  line-height:.92;letter-spacing:-.03em;text-wrap:balance}
.line{grid-column:1/5;grid-row:3;max-width:34ch;padding-top:1.5rem}
.act{grid-column:1/5;grid-row:1;justify-self:start;display:inline-flex;
  align-items:center;min-height:48px;padding:0 1.25rem;
  background:var(--ink);color:var(--ground);text-decoration:none}
@media (max-width:700px){
  .frame{grid-template-rows:auto auto auto 1fr}
  h1,.line,.act{grid-column:1/-1}h1{grid-row:2}.line{grid-row:3}
  .subject{grid-column:1/-1;grid-row:4;min-height:48svh;
    margin:1.5rem calc(var(--edge)*-1) calc(var(--edge)*-1)}}
```
1. The subject bleeds off three sides; it is never a box in the middle
   (C3). `margin-inline-start` keeps it right in Arabic too.
2. The headline keeps to its own columns. Size it so the longest word
   ends before the picture begins; measure, do not judge by eye.
3. The action is a real link (`tel:` or WhatsApp), shows the number as
   text, and is the first thing in the source after the mark.
4. The margin and the split are this trial's; take yours from the idea.

Measured, with a two-word headline (run of 24 December 2026):

| width | large px | small px | times | picture share | sideways |
|---|---|---|---|---|---|
| 320 | 48 | 16 | 3 | 0.75 | no |
| 390 | 48 | 16.2 | 3 | 0.77 | no |
| 768 | 66 | 17.1 | 3.9 | 0.56 | no |
| 1440 | 124 | 18 | 6.9 | 0.57 | no |
| 1920 | 144 | 18 | 8 | 0.57 | no |

Went wrong on the way: at `11.5vw` the headline ran half across the
picture's edge at 1440; action 48 px high at every width after the mend.
Trial files: `docs/verification/clean-pool/raise/`.
