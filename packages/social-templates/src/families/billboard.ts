// Billboard: the picture full bleed, a slanted colour band with the
// headline cut across the foot, a ribbon for the news and a price disc.
import type { FamilyDef } from "../types";

const css = `
.fam-billboard{--hw:800;--lh:.96;--grain:.12}
.fam-billboard .s{color:#fff;background:var(--i)}
.fam-billboard .full{position:absolute;inset:0;background-size:cover;
  background-position:center}
.fam-billboard h1{text-transform:uppercase;letter-spacing:-.02em}
.fam-billboard .rib{position:absolute;top:56px;inset-inline-start:0;
  background:var(--a);color:var(--ai);font:800 28px var(--fb);
  letter-spacing:.16em;text-transform:uppercase;padding:18px 46px 18px 56px;
  clip-path:polygon(0 0,100% 0,calc(100% - 26px) 50%,100% 100%,0 100%)}
[dir=rtl] .fam-billboard .rib{padding:18px 56px 18px 46px;
  clip-path:polygon(0 0,100% 0,100% 100%,0 100%,26px 50%)}
.fam-billboard .logo,.fam-billboard .wmw{position:absolute;top:60px;
  inset-inline-end:56px}
.fam-billboard .wm{color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.4)}
.fam-billboard .band{position:relative;margin-top:auto;background:var(--a);
  color:var(--ai);padding:90px 60px 50px;
  clip-path:polygon(0 14%,100% 0,100% 100%,0 100%)}
[dir=rtl] .fam-billboard .band{
  clip-path:polygon(0 0,100% 14%,100% 100%,0 100%)}
.fam-billboard .band h1{color:var(--ai)}
.fam-billboard .band::before{content:"";position:absolute;inset:0;
  background:repeating-linear-gradient(-14deg,transparent 0 22px,
  rgba(255,255,255,.07) 22px 26px);pointer-events:none}
.fam-billboard .b{font:600 33px/1.4 var(--fb);margin-top:16px;
  color:var(--ai)}
.fam-billboard .disc{position:absolute;z-index:3;inset-inline-end:48px;
  top:160px;width:230px;height:230px;border-radius:50%;
  background:var(--i);color:#fff;display:flex;align-items:center;
  justify-content:center;text-align:center;font:800 46px/1.05 var(--fd);
  border:8px solid #fff;padding:20px;transform:rotate(-8deg)}
.fam-billboard .disc:empty{display:none}
.fam-billboard .btn{background:var(--ai);color:var(--a);padding:22px 42px;
  font:800 30px var(--fb);display:inline-flex;gap:12px;margin-top:26px;
  border-radius:12px}
.fam-billboard .lt{background:var(--g);color:var(--i)}
.fam-billboard .lt .tp{position:relative;height:50%;flex:none}
.fam-billboard .lt .tp .full{inset:0}
.fam-billboard .lt .band{margin-top:-80px;flex:1;background:var(--i);
  color:var(--g)}
.fam-billboard .lt .band h1,.fam-billboard .lt .b{color:var(--g)}
.fam-billboard .end{background:var(--a);color:var(--ai);
  justify-content:center;padding:80px 64px;gap:28px}
.fam-billboard .end .wm{color:var(--ai);text-shadow:none}
.fam-billboard .end h1,.fam-billboard .end .b{color:var(--ai)}
.fam-billboard .end .btn{background:var(--ai);color:var(--a)}
.fam-billboard .story .rib{top:250px}
.fam-billboard .story .logo,.fam-billboard .story .wmw{top:254px}
.fam-billboard .story .band{padding-bottom:400px}
.fam-billboard .story .disc{top:400px}
`;

const post = `<div class="s"><div class="full" style="{bg}"></div>
<div class="scrim-t"></div><span class="rib bleed" data-if="kicker">{kicker}
</span><span class="wmw">{brand}</span><span class="disc">{stat}</span>
<div class="band"><h1 data-fit>{headline}</h1><p class="b" data-fit
data-if="body">{body}</p></div></div>`;

const cover = `<div class="s"><div class="full" style="{bg}"></div>
<div class="scrim-t"></div><span class="rib bleed" data-if="kicker">{kicker}
</span><span class="wmw">{brand}</span><div class="band"><h1 data-fit>
{headline}</h1><span class="btn">{icon:swipe}{pair}</span></div>
</div>`;

const inner = `<div class="s lt"><div class="tp"><div class="full"
style="{bg}"></div><span class="rib bleed">{pair}</span><span
class="wmw">{brand}</span></div><span class="disc">{stat}</span>
<div class="band"><h1 data-fit>{headline}</h1>
<p class="b" data-fit data-if="body">{body}</p></div></div>`;

const closing = `<div class="s end grain">{brand}<span class="rib bleed"
data-if="kicker" style="position:static;background:var(--ai);
color:var(--a);align-self:flex-start;padding-inline-start:30px">{kicker}
</span><h1 data-fit>{headline}</h1><p class="b" data-fit data-if="body">
{body}</p><span class="btn" data-if="cta">{cta}{icon:arrow}</span>
<span class="b" data-if="handle">{handle}</span></div>`;

const story = `<div class="s story"><div class="full" style="{bg}"></div>
<div class="scrim-t"></div><span class="rib bleed" data-if="kicker">{kicker}
</span><span class="wmw">{brand}</span><span class="disc">{stat}</span>
<div class="band"><h1 data-fit>{headline}</h1><p class="b" data-fit
data-if="body">{body}</p><span class="btn" data-if="cta">{cta}{icon:arrow}
</span></div></div>`;

export const BILLBOARD: FamilyDef = { id: "billboard",
  sector: "property", look: "full-bleed picture, slanted colour band",
  latin: "bricolage", arabic: "kufi", em: 0.66, css,
  boxes: { post: { w: 960, lines: 2, max: 124, min: 54 },
    cover: { w: 960, lines: 3, max: 140, min: 58 },
    inner: { w: 960, lines: 3, max: 116, min: 52 },
    closing: { w: 920, lines: 4, max: 162, min: 60 },
    story: { w: 960, lines: 3, max: 130, min: 56 } },
  html: { post, cover, inner, closing, story } };
