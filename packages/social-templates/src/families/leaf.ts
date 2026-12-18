// Leaf: the clear page for advisers and clinics. One picture cut as a
// leaf (two opposite corners rounded hard), a calm sans headline set
// beside it, a short bar and one small round-cornered figure chip.
import type { FamilyDef } from "../types";

const css = `
.fam-leaf{--hw:800;--lh:1.02;--grain:.12}
.fam-leaf .s{background:var(--g);color:var(--i);padding:56px}
.fam-leaf h1{letter-spacing:-.03em;font-weight:800}
.fam-leaf .k{display:block;font:500 26px var(--fb);letter-spacing:.34em;
  text-transform:uppercase;color:var(--as)}
.fam-leaf .wm{font-size:28px;letter-spacing:.3em;text-transform:uppercase}
.fam-leaf .row{display:flex;gap:44px;flex:1;min-height:0;margin-top:34px}
.fam-leaf .arc{position:relative;flex:none;width:46%;
  border-radius:420px 24px 420px 24px;overflow:hidden}
.fam-leaf .arc .ph{position:absolute;inset:0}
.fam-leaf .arc::after{content:"";position:absolute;inset:14px;
  border:2px solid rgba(255,255,255,.7);border-radius:420px 24px 420px 24px}
.fam-leaf .side{flex:1;min-width:0;display:flex;flex-direction:column;
  padding-top:40px}
.fam-leaf .rule{display:block;width:120px;height:10px;border-radius:5px;
  background:var(--a);
  margin:26px 0}
.fam-leaf .b{font:300 32px/1.5 var(--fb);color:var(--is)}
.fam-leaf .stamp{position:absolute;z-index:3;width:210px;height:150px;
  border-radius:36px;background:var(--a);color:var(--ai);display:flex;
  align-items:center;justify-content:center;text-align:center;
  font:800 40px/1.1 var(--fd);inset-inline-start:36%;top:62%}
.fam-leaf .link{font:500 26px var(--fb);letter-spacing:.28em;
  text-transform:uppercase;border-bottom:1px solid currentColor;
  padding-bottom:10px;display:inline-flex;gap:14px;margin-top:auto}
.fam-leaf .no{font:800 120px/.9 var(--fd);color:var(--a)}
.fam-leaf .top{display:flex;justify-content:space-between;gap:24px}
.shape-1x1.fam-leaf .stamp{display:none}
.fam-leaf .row.rev{flex-direction:row-reverse}
.fam-leaf .hd{margin-top:34px;max-width:100%}
.fam-leaf .cv .row{margin-top:40px}
.fam-leaf .cv .arc{width:62%}
.fam-leaf .end{background:var(--i);color:var(--g);justify-content:center;
  align-items:center;text-align:center;gap:30px}
.fam-leaf .end .wm,.fam-leaf .end .b,.fam-leaf .end .k{color:var(--g)}
.fam-leaf .end{text-align:start;align-items:stretch;justify-content:flex-start}
.fam-leaf .end .cl{display:flex;flex-direction:column;gap:28px;padding-top:30px}
.fam-leaf .end .arc{width:62%;flex:1;align-self:flex-end;margin-top:30px}
.fam-leaf .story{padding:0 56px 340px}
.fam-leaf .story .row{flex-direction:column;gap:30px}
.fam-leaf .story .arc{width:78%;flex:1;align-self:flex-end;margin:30px 0}
.fam-leaf .story .side{flex:none;padding-top:0}
.fam-leaf .story .stamp{inset-inline-start:auto;inset-inline-end:60px;
  bottom:auto;top:40%}
`;

const stamp = `<span class="stamp" data-if="stat">{stat}</span>`;
const pic = `<div class="arc"><div class="ph" style="{bg}"></div></div>`;
const top = `<div class="top"><span class="k"
data-if="kicker">{kicker}</span>{brand}</div>`;
const post = `<div class="s grain">${top}<h1 class="hd" data-fit>
{headline}</h1><div class="row rev"><div class="side"><i class="rule">
</i><p class="b" data-fit data-if="body">{body}</p><span class="link"
data-if="cta">{cta}{icon:arrow}</span></div>${pic}</div>${stamp}</div>`;
const cover = `<div class="s grain cv">${top}<h1 class="hd" data-fit>
{headline}</h1><div class="row rev"><div class="side"><i class="rule"></i>
<span class="k">{icon:swipe}</span></div>${pic}</div></div>`;
const inner = `<div class="s grain">${top}<div class="row rev"><div
class="side"><span class="no">{n}</span><h1 data-fit>{headline}</h1>
<i class="rule"></i><p class="b" data-fit data-if="body">{body}</p></div>
${pic}</div>${stamp}</div>`;
const closing = `<div class="s end grain"><div class="cl">{brand}
<h1 data-fit>{headline}</h1><p class="b" data-fit data-if="body">{body}
</p><span class="link" data-if="cta">{cta}{icon:arrow}</span>
<span class="k" data-if="handle">{handle}</span></div>${pic}</div>`;
const story = `<div class="s grain story">${top}<h1 class="hd" data-fit>
{headline}</h1>${pic}<p class="b" data-fit data-if="body">{body}</p>
<span class="link" data-if="cta" style="margin-top:26px">{cta}
{icon:arrow}</span>${stamp}</div>`;

export const LEAF: FamilyDef = { id: "leaf", sector: "professional",
  look: "a leaf-cut picture, calm heavy sans, one figure chip",
  latin: "bricolage", arabic: "kufi", css,
  boxes: { post: { w: 960, lines: 2, max: 120, min: 56 },
    cover: { w: 960, lines: 3, max: 150, min: 60 },
    inner: { w: 470, lines: 4, max: 76, min: 38 },
    closing: { w: 960, lines: 3, max: 130, min: 54 },
    story: { w: 900, lines: 3, max: 110, min: 50 } },
  html: { post, cover, inner, closing, story } };
