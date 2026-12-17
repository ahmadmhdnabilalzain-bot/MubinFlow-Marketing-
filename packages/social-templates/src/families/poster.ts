// Poster: a flat colour field, capitals the width of the page and the
// picture stamped over the type, the way a product launch is shouted.
import type { FamilyDef } from "../types";

const css = `
.fam-poster{--hw:800;--lh:.9;--grain:.1}
.fam-poster .s{background:var(--a);color:var(--ai);padding:56px}
.fam-poster h1{text-transform:uppercase;letter-spacing:-.035em}
.fam-poster .k{display:inline-block;background:var(--ai);color:var(--a);
  font:800 24px var(--fb);letter-spacing:.14em;text-transform:uppercase;
  padding:12px 20px;align-self:flex-start}
.fam-poster .wm{color:var(--ai);font-size:34px;
  text-transform:uppercase;letter-spacing:-.01em}
.fam-poster .row{display:flex;justify-content:space-between;
  align-items:center;gap:20px}
.fam-poster .stage{position:relative;flex:1;margin-top:18px;
  display:flex;flex-direction:column;min-height:0}
.fam-poster .stage h1{position:relative;z-index:1}
.fam-poster .cut{position:relative;flex:1;margin:14px 4% 0;min-height:0;
  border-radius:48px 48px 0 0;z-index:2;overflow:hidden;
  border:6px solid var(--ai)}
.fam-poster .cut .ph{position:absolute;inset:0}
.fam-poster .burst{position:absolute;z-index:3;inset-inline-end:2%;
  bottom:24%;width:200px;height:200px;background:var(--ai);color:var(--a);
  display:flex;align-items:center;justify-content:center;text-align:center;
  font:800 44px/1 var(--fd);padding:20px;transform:rotate(-8deg);
  clip-path:polygon(50% 0,61% 12%,76% 6%,80% 21%,95% 25%,90% 40%,
  100% 50%,90% 60%,95% 75%,80% 79%,76% 94%,61% 88%,50% 100%,39% 88%,
  24% 94%,20% 79%,5% 75%,10% 60%,0 50%,10% 40%,5% 25%,20% 21%,24% 6%,
  39% 12%)}
.fam-poster .burst:empty{display:none}
.fam-poster .b{font:600 28px/1.35 var(--fb);margin:18px 0 0}
.fam-poster .foot{display:flex;justify-content:space-between;
  align-items:center;padding-top:26px;font:800 28px var(--fb)}
.fam-poster .arrowc{width:84px;height:84px;border-radius:50%;
  background:var(--ai);color:var(--a);display:flex;align-items:center;
  justify-content:center;font-size:44px}
.fam-poster .cv{background:var(--i);color:var(--g)}
.fam-poster .cv h1{color:var(--a);font-size:calc(var(--hs) * 1.0)}
.fam-poster .cv .wm{color:var(--g)}
.fam-poster .cv .k{background:var(--a);color:var(--ai)}
.fam-poster .cv .cut{border-color:var(--a)}
.fam-poster .light{background:var(--g);color:var(--i)}
.fam-poster .light .wm{color:var(--i)}
.fam-poster .light .k{background:var(--a);color:var(--ai)}
.fam-poster .light h1{color:var(--as)}
.fam-poster .light .cut{border-color:var(--i)}
.fam-poster .light .arrowc{background:var(--a);color:var(--ai)}
.fam-poster .end{justify-content:center;gap:30px}
.fam-poster .end h1{font-size:calc(var(--hs) * 1.1)}
.fam-poster .bigcta{background:var(--i);color:var(--g);padding:30px 54px;
  font:800 42px var(--fb);display:inline-flex;gap:18px;
  align-self:flex-start;text-transform:uppercase}
.fam-poster .story{padding:250px 56px 340px}
.fam-poster.f2 .story{background:var(--i);color:var(--g)}
.fam-poster.f2 .story h1{color:var(--a)}
.fam-poster.f2 .story .wm{color:var(--g)}
.fam-poster.f3 .story{background:var(--g);color:var(--i)}
.fam-poster.f3 .story .wm{color:var(--i)}
.fam-poster.f3 .story h1{color:var(--as)}
.fam-poster.f3 .story .bigcta{background:var(--a);color:var(--ai)}
`;

const post = `<div class="s grain"><div class="row"><span class="k"
data-if="kicker">{kicker}</span>{brand}</div><div class="stage">
<h1 data-fit>{headline}</h1><div class="cut"><div class="ph"
style="{bg}"></div></div><span class="burst">{stat}</span></div>
<div class="foot"><span data-if="body" class="b" data-fit>{body}</span>
<span class="arrowc">{icon:arrow}</span></div></div>`;

const cover = `<div class="s cv grain"><div class="row"><span class="k"
data-if="kicker">{kicker}</span>{brand}</div><div class="stage">
<h1 data-fit>{headline}</h1><div class="cut"><div class="ph"
style="{bg}"></div></div></div><div class="foot"><span>{pair}</span>
<span class="arrowc">{icon:swipe}</span></div></div>`;

const inner = `<div class="s light grain"><div class="row"><span class="k">
{pair}</span>{brand}</div><div class="stage"><h1 data-fit>
{headline}</h1><div class="cut"><div class="ph" style="{bg}"></div></div>
<span class="burst">{stat}</span></div><div class="foot"><span
data-if="body" class="b" data-fit>{body}</span><span class="arrowc">
{icon:swipe}</span></div></div>`;

const closing = `<div class="s end grain"><div class="row">{brand}<span
class="k" data-if="kicker">{kicker}</span></div><h1 data-fit>{headline}
</h1><p class="b" data-fit data-if="body">{body}</p>
<span class="bigcta" data-if="cta">{cta}{icon:arrow}</span>
<span class="foot" data-if="handle" style="padding:0">{handle}</span>
</div>`;

const story = `<div class="s grain story"><div class="row"><span class="k"
data-if="kicker">{kicker}</span>{brand}</div><div class="stage">
<h1 data-fit>{headline}</h1><div class="cut"><div class="ph"
style="{bg}"></div></div><span class="burst">{stat}</span></div>
<div class="foot"><span class="b" data-fit data-if="body">{body}</span>
</div><span class="bigcta" data-if="cta" style="margin-top:24px">{cta}
{icon:arrow}</span></div>`;

export const POSTER: FamilyDef = { id: "poster", sector: "retail",
  look: "flat colour field, shouted capitals, stamped picture",
  latin: "bricolage", arabic: "kufi", em: 0.66, css,
  boxes: { post: { w: 960, lines: 3, max: 150, min: 70 },
    cover: { w: 960, lines: 3, max: 168, min: 76 },
    inner: { w: 960, lines: 3, max: 140, min: 66 },
    closing: { w: 960, lines: 4, max: 150, min: 70 },
    story: { w: 960, lines: 3, max: 150, min: 70 } },
  html: { post, cover, inner, closing, story } };
