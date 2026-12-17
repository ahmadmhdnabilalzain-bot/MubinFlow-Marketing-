// Menu: a printed menu board. Condensed capitals between double rules,
// a photograph in a ruled band, dotted leaders and a centred axis.
import type { FamilyDef } from "../types";

const css = `
.fam-menu{--hw:600;--lh:1.02;--grain:.2}
.fam-menu .s{background:var(--g);padding:56px}
.fam-menu .frame{flex:1;border:2px solid var(--i);outline:2px solid var(--i);
  outline-offset:-12px;padding:46px 50px;display:flex;
  flex-direction:column;align-items:center;text-align:center;gap:24px;
  position:relative}
.fam-menu h1{font-stretch:68%;text-transform:uppercase;
  letter-spacing:.04em;font-weight:600}
.fam-menu .k{font:600 28px var(--fb);letter-spacing:.34em;
  text-transform:uppercase;color:var(--as)}
.fam-menu .wm{font-size:30px;letter-spacing:.3em;text-transform:uppercase;
  font-stretch:75%;font-weight:600}
.fam-menu .rule{width:100%;display:flex;align-items:center;gap:20px;
  color:var(--as)}
.fam-menu .rule::before,.fam-menu .rule::after{content:"";flex:1;
  border-top:2px solid currentColor}
.fam-menu .rule i{width:14px;height:14px;background:currentColor;
  transform:rotate(45deg)}
.fam-menu .band{flex:1;width:100%;border:2px solid var(--i);padding:10px;
  min-height:0}
.fam-menu .band .ph{width:100%;height:100%}
.fam-menu .band{position:relative}
.shape-1x1.fam-menu .seal{display:none}
.fam-menu .seal{position:absolute;z-index:3;inset-inline-end:34px;
  top:34px;width:190px;height:190px;border-radius:50%;
  background:var(--a);color:var(--ai);display:flex;align-items:center;
  justify-content:center;text-align:center;font:800 40px/1.1 var(--fd);
  padding:18px;transform:rotate(-10deg);
  box-shadow:0 0 0 8px var(--g),0 0 0 12px var(--a)}
.fam-menu .b{font:400 33px/1.45 var(--fb);color:var(--is);max-width:800px}
.fam-menu .leader{width:100%;display:flex;align-items:baseline;gap:14px;
  font:600 34px var(--fb)}
.fam-menu .leader::after{content:"";order:1;flex:1;
  border-bottom:3px dotted var(--is)}
.fam-menu .leader b{order:2;font:700 44px var(--fd);color:var(--as)}
.fam-menu .cta{border:2px solid var(--i);padding:18px 40px;
  letter-spacing:.18em;text-transform:uppercase;font-size:28px}
.fam-menu .full{position:absolute;inset:0;background-size:cover;
  background-position:center}
.fam-menu.f1 .cv .frame{background:rgba(247,240,228,.0);border-color:#fff;
  outline-color:#fff;color:#fff;justify-content:flex-end}
.fam-menu .cv .frame{border-color:#fff;outline-color:#fff;color:#fff;
  justify-content:flex-end}
.fam-menu .cv .k,.fam-menu .cv .wm,.fam-menu .cv .rule{color:#fff}
.fam-menu .num{font:600 120px/1 var(--fd);font-stretch:60%;color:var(--as)}
.fam-menu .end{background:var(--i);color:var(--g)}
.fam-menu .end .frame{border-color:var(--g);outline-color:var(--g);
  justify-content:center}
.fam-menu .end .wm,.fam-menu .end .b,.fam-menu .end .k,.fam-menu .end .rule{
  color:var(--g)}
.fam-menu .end .cta{border-color:var(--g)}
.fam-menu .story{padding:250px 56px 340px}
.fam-menu.f3 .story{background:var(--i);color:var(--g)}
.fam-menu.f3 .story .frame{border-color:var(--g);outline-color:var(--g)}
.fam-menu.f3 .story .wm,.fam-menu.f3 .story .b,.fam-menu.f3 .story .rule,
.fam-menu.f3 .story .k{color:var(--g)}
.fam-menu.f3 .story .cta{border-color:var(--g)}
`;

const post = `<div class="s grain"><div class="frame">{brand}
<span class="k" data-if="kicker">{kicker}</span>
<div class="rule"><i></i></div><h1 data-fit>{headline}</h1>
<div class="band"><div class="ph" style="{bg}"></div><span class="seal"
data-if="stat">{stat}</span></div>
<p class="b" data-fit data-if="body">{body}</p>
<div class="leader" data-if="stat">{cta}<b>{stat}</b></div></div></div>`;

const cover = `<div class="s cv"><div class="full" style="{bg}"></div>
<div class="scrim-b"></div><div class="s" style="background:none;
padding:56px"><div class="frame">{brand}<span class="k" data-if="kicker">
{kicker}</span><div class="rule"><i></i></div><h1 data-fit>{headline}</h1>
<span class="k">{icon:swipe}</span></div></div></div>`;

const inner = `<div class="s grain"><div class="frame">
<span class="num">{n}</span>
<div class="rule"><i></i></div><h1 data-fit>{headline}</h1>
<p class="b" data-fit data-if="body">{body}</p>
<div class="band"><div class="ph" style="{bg}"></div><span class="seal"
data-if="stat">{stat}</span></div>
<span class="k">{pair}</span></div></div>`;

const closing = `<div class="s end grain"><div class="frame">{brand}
<div class="rule"><i></i></div><span class="k" data-if="kicker">{kicker}
</span><h1 data-fit>{headline}</h1><p class="b" data-fit data-if="body">
{body}</p><span class="cta" data-if="cta">{cta}</span>
<span class="k" data-if="handle">{handle}</span></div></div>`;

const story = `<div class="s grain story"><div class="frame">{brand}
<span class="k" data-if="kicker">{kicker}</span>
<div class="rule"><i></i></div><h1 data-fit>{headline}</h1>
<div class="band"><div class="ph" style="{bg}"></div><span class="seal"
data-if="stat">{stat}</span></div>
<p class="b" data-fit data-if="body">{body}</p>
<span class="cta" data-if="cta">{cta}</span></div></div>`;

export const MENU: FamilyDef = { id: "menu", sector: "hospitality",
  look: "printed menu board, condensed capitals, double rules",
  latin: "roboto", arabic: "kufi", css,
  boxes: { post: { w: 800, lines: 2, max: 136, min: 56 },
    cover: { w: 800, lines: 3, max: 162, min: 64 },
    inner: { w: 820, lines: 3, max: 120, min: 54 },
    closing: { w: 820, lines: 3, max: 168, min: 60 },
    story: { w: 820, lines: 3, max: 140, min: 60 } },
  html: { post, cover, inner, closing, story } };
