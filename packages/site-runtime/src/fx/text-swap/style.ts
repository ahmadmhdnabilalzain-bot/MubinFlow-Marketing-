// The few rules the two effects need, added to the page once.
const ID = "mf-text-swap-style";

const CSS = `
.mf-rot{display:inline-grid;vertical-align:bottom;perspective:600px}
.mf-rot>*{grid-area:1/1}
.mf-rot-size{visibility:hidden;pointer-events:none}
.mf-rot-face{backface-visibility:hidden;transform-origin:50% 50%}
.mf-flap{display:inline-flex;gap:.1em;direction:inherit}
.mf-cell{position:relative;display:inline-block;width:.72em;
height:1.2em;font-variant-numeric:tabular-nums;perspective:.9em}
.mf-cell[data-wide]{width:var(--mf-wide,4.6em)}
.mf-half{position:absolute;left:0;right:0;height:50%;overflow:hidden;
background:var(--mf-bg,#16181d);color:var(--mf-fg,#f4efe6);
backface-visibility:hidden}
.mf-half>span{position:absolute;left:0;right:0;height:200%;display:flex;
align-items:center;justify-content:center}
.mf-top{top:0;border-radius:.1em .1em 0 0}
.mf-bot{bottom:0;border-radius:0 0 .1em .1em}
.mf-top>span,.mf-ft>span{top:0}
.mf-bot>span,.mf-fb>span{bottom:0}
.mf-ft{top:0;transform-origin:50% 100%}
.mf-fb{bottom:0;transform-origin:50% 0;transform:rotateX(90deg)}
.mf-go .mf-ft{animation:mf-down calc(var(--mf-step,60ms) / 2) ease-in both}
.mf-go .mf-fb{animation:mf-up calc(var(--mf-step,60ms) / 2) ease-out
calc(var(--mf-step,60ms) / 2) both}
@keyframes mf-down{to{transform:rotateX(-90deg)}}
@keyframes mf-up{from{transform:rotateX(90deg)}to{transform:rotateX(0)}}
@media (prefers-reduced-motion:reduce){
.mf-go .mf-ft,.mf-go .mf-fb{animation:none}}
`;

export function ensureStyle(doc: Document): void {
  if (doc.getElementById(ID)) return;
  const s = doc.createElement("style");
  s.id = ID;
  s.textContent = CSS;
  doc.head.append(s);
}
