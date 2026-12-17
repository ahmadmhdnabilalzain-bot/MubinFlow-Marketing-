// Atelier: the quiet luxury page. A hairline frame, a vertical
// wordmark down one edge, a light italic voice and a tall picture
// that the headline is allowed to overlap.
import type { FamilyDef } from "../types";

const css = `
.fam-atelier{--hw:300;--lh:1.04;--grain:.14}
.fam-atelier .s{background:var(--g);padding:44px}
.fam-atelier .hair{position:absolute;inset:30px;border:1px solid var(--i);
  opacity:.55;pointer-events:none}
.fam-atelier h1{font-style:italic;letter-spacing:-.015em;
  font-variation-settings:"opsz" 144,"SOFT" 0}
.fam-atelier .k{display:block;font:500 28px var(--fb);letter-spacing:.38em;
  text-transform:uppercase;color:var(--as)}
.fam-atelier .wm{font-weight:400;font-size:28px;letter-spacing:.34em;
  text-transform:uppercase;font-style:normal}
.fam-atelier .vert{z-index:3;position:absolute;inset-inline-start:60px;top:0;
  bottom:0;display:flex;align-items:center;justify-content:center;
  writing-mode:vertical-rl;
  transform:rotate(180deg)}
.fam-atelier .grid{flex:1;display:grid;grid-template-columns:150px 1fr;
  grid-template-rows:1fr auto;column-gap:0;padding:44px 40px 40px 0}
[dir=rtl] .fam-atelier .grid{padding:44px 0 40px 40px}
.fam-atelier .col{grid-row:1/3;position:relative}
.fam-atelier .pic{position:relative;min-height:0}
.fam-atelier .pic .ph{position:absolute;inset:0 0 0 70px}
[dir=rtl] .fam-atelier .pic .ph{inset:0 70px 0 0}
.fam-atelier .pic::before{content:"";position:absolute;inset:34px 34px
  -26px 36px;border:1px solid var(--a);z-index:0}
.fam-atelier .txt{padding:44px 0 0 70px;position:relative;z-index:2}
[dir=rtl] .fam-atelier .txt{padding:44px 70px 0 0}
.fam-atelier .b{font:300 33px/1.55 var(--fb);color:var(--is);margin-top:16px}
.fam-atelier .no{display:block;font:300 italic 150px/.9 var(--fd);
  color:var(--a);margin-bottom:14px}
.fam-atelier .cv{color:#fff}
.fam-atelier .full{position:absolute;inset:0;background-size:cover;
  background-position:center}
.fam-atelier .cv .k,.fam-atelier .cv .wm{color:#fff}
.fam-atelier .cv .hair{border-color:#fff;opacity:.8}
.fam-atelier .cv .low{margin-top:auto;padding:0 56px 70px;position:relative}
.fam-atelier .cv .rl{display:flex;justify-content:space-between;gap:30px;
  padding:56px 56px 0;position:relative}
.fam-atelier .end{background:var(--i);color:var(--g);
  justify-content:center;align-items:center;text-align:center;gap:34px}
.fam-atelier .end .hair{border-color:var(--g)}
.fam-atelier .end .wm,.fam-atelier .end .b,.fam-atelier .end .k{
  color:var(--g)}
.fam-atelier .link{font:500 28px var(--fb);letter-spacing:.3em;
  text-transform:uppercase;border-bottom:1px solid currentColor;
  padding-bottom:10px;display:inline-flex;gap:14px;align-items:center}
.fam-atelier .story{padding:250px 56px 340px}
.fam-atelier.f3 .story{background:var(--i);color:var(--g)}
.fam-atelier.f3 .story .wm,.fam-atelier.f3 .story .b,
.fam-atelier.f3 .story .k{color:var(--g)}
.fam-atelier .story .pic{flex:1;margin:34px 0 0}
.fam-atelier .story .pic .ph{inset:0}
.fam-atelier .story .pic::before{inset:24px -24px -24px 24px}
`;

const post = `<div class="s grain"><i class="hair"></i>
<div class="vert">{brand}</div><div class="grid"><div class="col"></div>
<div class="pic"><div class="ph" style="{bg}"></div></div>
<div class="txt"><span class="k" data-if="kicker">{kicker}</span>
<h1 data-fit>{headline}</h1><p class="b" data-fit data-if="body">{body}</p>
</div></div></div>`;

const cover = `<div class="s cv"><div class="full" style="{bg}"></div>
<div class="scrim-b"></div><i class="hair"></i><div class="rl">
<span class="k" data-if="kicker">{kicker}</span>{brand}</div>
<div class="low"><h1 data-fit>{headline}</h1>
<span class="k" style="display:block;margin-top:30px">{icon:swipe}</span>
</div></div>`;

const inner = `<div class="s grain"><i class="hair"></i>
<div class="vert">{brand}</div><div class="grid"><div class="col"></div>
<div class="pic"><div class="ph" style="{bg}"></div></div>
<div class="txt"><span class="no">{n}</span><h1 data-fit>{headline}</h1>
<p class="b" data-fit data-if="body">{body}</p></div></div></div>`;

const closing = `<div class="s end grain"><i class="hair"></i>{brand}
<span class="k" data-if="kicker">{kicker}</span><h1 data-fit>{headline}</h1>
<p class="b" data-fit data-if="body">{body}</p>
<span class="link" data-if="cta">{cta}{icon:arrow}</span>
<span class="k" data-if="handle">{handle}</span></div>`;

const story = `<div class="s grain story"><i class="hair"></i>
<div style="display:flex;justify-content:space-between;gap:30px"><span class="k"
data-if="kicker">{kicker}</span>{brand}</div>
<div class="pic"><div class="ph" style="{bg}"></div></div>
<div style="padding-top:44px"><h1 data-fit>{headline}</h1>
<p class="b" data-fit data-if="body">{body}</p>
<span class="link" data-if="cta" style="margin-top:28px">{cta}
{icon:arrow}</span></div></div>`;

export const ATELIER: FamilyDef = { id: "atelier", sector: "retail",
  look: "quiet luxury, hairline frame, vertical wordmark, light italic",
  latin: "fraunces", arabic: "kufi", css,
  boxes: { post: { w: 700, lines: 3, max: 96, min: 46 },
    cover: { w: 900, lines: 3, max: 140, min: 58 },
    inner: { w: 700, lines: 4, max: 88, min: 44 },
    closing: { w: 800, lines: 3, max: 148, min: 56 },
    story: { w: 900, lines: 3, max: 120, min: 54 } },
  html: { post, cover, inner, closing, story } };
