// Arch: the doorway page. One tall arched picture, like a door or a
// window of the place, set off-centre; a light serif headline hangs
// beside it with a thin rule and one small round stamp for the figure.
import type { FamilyDef } from "../types";

const css = `
.fam-arch{--hw:300;--lh:1.04;--grain:.12}
.fam-arch .s{background:var(--g);color:var(--i);padding:56px}
.fam-arch h1{font-style:italic;letter-spacing:-.015em;
  font-variation-settings:"opsz" 144,"SOFT" 0}
.fam-arch .k{display:block;font:500 26px var(--fb);letter-spacing:.34em;
  text-transform:uppercase;color:var(--as)}
.fam-arch .wm{font-size:28px;letter-spacing:.3em;text-transform:uppercase}
.fam-arch .row{display:flex;gap:44px;flex:1;min-height:0;margin-top:34px}
.fam-arch .arc{position:relative;flex:none;width:46%;
  border-radius:999px 999px 0 0;overflow:hidden}
.fam-arch .arc .ph{position:absolute;inset:0}
.fam-arch .arc::after{content:"";position:absolute;inset:14px;
  border:2px solid rgba(255,255,255,.7);border-radius:999px 999px 0 0}
.fam-arch .side{flex:1;min-width:0;display:flex;flex-direction:column;
  padding-top:40px}
.fam-arch .rule{display:block;width:84px;height:3px;background:var(--a);
  margin:26px 0}
.fam-arch .b{font:300 32px/1.5 var(--fb);color:var(--is)}
.fam-arch .stamp{position:absolute;z-index:3;width:190px;height:190px;
  border-radius:50%;background:var(--a);color:var(--ai);display:flex;
  align-items:center;justify-content:center;text-align:center;
  font:700 40px/1.1 var(--fd);inset-inline-start:41%;top:58%}
.fam-arch .link{font:500 26px var(--fb);letter-spacing:.28em;
  text-transform:uppercase;border-bottom:1px solid currentColor;
  padding-bottom:10px;display:inline-flex;gap:14px;margin-top:auto}
.fam-arch .no{font:300 italic 130px/.9 var(--fd);color:var(--a)}
.fam-arch .top{display:flex;justify-content:space-between;gap:24px}
.fam-arch .cv .row{margin-top:40px}
.fam-arch .cv .arc{width:62%}
.fam-arch .end{background:var(--i);color:var(--g);justify-content:center;
  align-items:center;text-align:center;gap:30px}
.fam-arch .end .wm,.fam-arch .end .b,.fam-arch .end .k{color:var(--g)}
.fam-arch .end .arc{width:320px;height:400px;flex:none}
.fam-arch .story{padding:0 56px 340px}
.fam-arch .story .row{flex-direction:column;gap:30px}
.fam-arch .story .arc{width:78%;flex:1;align-self:center}
.fam-arch .story .side{flex:none;padding-top:0}
.fam-arch .story .stamp{inset-inline-start:auto;inset-inline-end:60px;
  bottom:auto;top:40%}
`;

const stamp = `<span class="stamp" data-if="stat">{stat}</span>`;
const pic = `<div class="arc"><div class="ph" style="{bg}"></div></div>`;
const top = `<div class="top"><span class="k"
data-if="kicker">{kicker}</span>{brand}</div>`;
const post = `<div class="s grain">${top}<div class="row">${pic}
<div class="side"><h1 data-fit>{headline}</h1><i class="rule"></i>
<p class="b" data-fit data-if="body">{body}</p><span class="link"
data-if="cta">{cta}{icon:arrow}</span></div></div>${stamp}</div>`;
const cover = `<div class="s grain cv">${top}<div class="row">${pic}
<div class="side"><h1 data-fit>{headline}</h1><i class="rule"></i>
<span class="k">{icon:swipe}</span></div></div></div>`;
const inner = `<div class="s grain">${top}<div class="row">${pic}
<div class="side"><span class="no">{n}</span><h1 data-fit>{headline}</h1>
<i class="rule"></i><p class="b" data-fit data-if="body">{body}</p></div>
</div>${stamp}</div>`;
const closing = `<div class="s end grain">${pic}{brand}
<h1 data-fit>{headline}</h1><p class="b" data-fit data-if="body">{body}
</p><span class="link" data-if="cta">{cta}{icon:arrow}</span>
<span class="k" data-if="handle">{handle}</span></div>`;
const story = `<div class="s grain story">${top}<div class="row">${pic}
<div class="side"><h1 data-fit>{headline}</h1><p class="b" data-fit
data-if="body">{body}</p><span class="link" data-if="cta"
style="margin-top:26px">{cta}{icon:arrow}</span></div></div>${stamp}</div>`;

export const ARCH: FamilyDef = { id: "arch", sector: "hospitality",
  look: "a tall arched doorway picture, light italic, one round stamp",
  latin: "fraunces", arabic: "kufi", css,
  boxes: { post: { w: 470, lines: 4, max: 84, min: 40 },
    cover: { w: 360, lines: 5, max: 84, min: 38 },
    inner: { w: 470, lines: 4, max: 76, min: 38 },
    closing: { w: 860, lines: 3, max: 130, min: 54 },
    story: { w: 900, lines: 3, max: 110, min: 50 } },
  html: { post, cover, inner, closing, story } };
