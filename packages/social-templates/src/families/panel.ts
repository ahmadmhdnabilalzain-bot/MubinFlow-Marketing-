// Panel: the picture above, cut on a slant, a solid panel below with
// the headline, the call to action and the brand on a white chip.
import type { FamilyDef } from "../types";

const css = `
.fam-panel{--hw:700;--lh:1.05;--grain:.1}
.fam-panel .s{background:var(--g);color:var(--i)}
.fam-panel .pic{position:relative;flex:none;height:56%;
  clip-path:polygon(0 0,100% 0,100% 100%,0 82%);overflow:hidden}
.fam-panel .pic .ph{position:absolute;inset:0}
[dir=rtl] .fam-panel .pic{clip-path:polygon(0 0,100% 0,100% 82%,0 100%)}
.fam-panel .chip{position:absolute;top:50px;inset-inline-start:56px;
  z-index:2;display:flex;gap:16px;align-items:center;background:var(--g);
  color:var(--i);padding:14px 26px;border-radius:999px}
.fam-panel .k{position:absolute;top:50px;inset-inline-end:56px;z-index:2;
  background:var(--a);color:var(--ai);font:800 28px var(--fb);
  letter-spacing:.12em;text-transform:uppercase;padding:16px 26px;
  border-radius:12px}
.fam-panel .txt{flex:1;margin-top:-6px;position:relative;z-index:3;
  padding:0 64px 56px;display:flex;flex-direction:column}
.fam-panel h1{letter-spacing:-.02em}
.fam-panel .b{font:400 33px/1.45 var(--fb);color:var(--is);margin-top:16px}
.fam-panel .btn{background:var(--a);color:var(--ai);align-self:flex-start;
  padding:24px 44px;border-radius:14px;font:800 32px var(--fb);
  display:inline-flex;gap:14px;margin-top:26px}
.fam-panel .txt::before{content:"";position:absolute;inset:0 0 0 0;
  background:radial-gradient(var(--gs) 3px,transparent 3.5px) 0 0/34px 34px;
  opacity:.9;z-index:-1}
.fam-panel .stripe{position:absolute;left:0;right:0;height:38px;
  background:var(--a);z-index:2;transform-origin:left top;
  transform:skewY(var(--sk))}
[dir=rtl] .fam-panel .stripe{transform-origin:right top;
  transform:skewY(calc(var(--sk) * -1))}
.fam-panel .full{position:absolute;inset:0;background-size:cover;
  background-position:center}
.fam-panel .cv .box{position:relative;margin:auto 0 0;background:var(--a);
  color:var(--ai);padding:54px 60px 60px;
  clip-path:polygon(0 12%,100% 0,100% 100%,0 100%)}
.fam-panel .cv h1{color:var(--ai)}
.fam-panel .nbig{font:800 190px/.8 var(--fd);color:var(--a)}
.fam-panel .end{background:var(--a);color:var(--ai);justify-content:center;
  padding:80px 64px;gap:26px}
.fam-panel .end .b{color:var(--ai)}
.fam-panel .end .btn{background:var(--ai);color:var(--a)}
.fam-panel .end .chip{position:static;background:var(--ai);color:var(--a);
  align-self:flex-start}
.fam-panel .story .pic{height:60%}
.fam-panel .story .chip,.fam-panel .story .k{top:250px}
.fam-panel .story .txt{padding-bottom:340px}
`;

const post = `<div class="s"><i class="stripe" style="top:45.9%;--sk:7.2deg">
</i><div class="pic"><div class="ph" style="{bg}">
</div></div><span class="chip">{brand}</span><span class="k"
data-if="kicker">{kicker}</span><div class="txt"><h1 data-fit>{headline}
</h1><p class="b" data-fit data-if="body">{body}</p>
<span class="btn" data-if="cta">{cta}{icon:arrow}</span></div></div>`;

const cover = `<div class="s cv"><div class="full" style="{bg}"></div>
<div class="scrim-t"></div><span class="chip">{brand}</span><span class="k"
data-if="kicker">{kicker}</span><div class="box"><h1 data-fit>{headline}
</h1><span class="btn" style="background:var(--ai);color:var(--a)">
{icon:swipe}{pair}</span></div></div>`;

const inner = `<div class="s"><i class="stripe" style="top:36.1%;--sk:5.7deg">
</i><div class="pic" style="height:44%"><div
class="ph" style="{bg}"></div></div><span class="chip">{brand}</span>
<div class="txt"><span class="nbig">{n}</span><h1 data-fit>{headline}</h1>
<p class="b" data-fit data-if="body">{body}</p></div></div>`;

const closing = `<div class="s end grain"><span class="chip">{brand}</span>
<span class="k" data-if="kicker" style="position:static;background:var(--ai);
color:var(--a);align-self:flex-start">{kicker}</span><h1 data-fit>
{headline}</h1><p class="b" data-fit data-if="body">{body}</p>
<span class="btn" data-if="cta">{cta}{icon:arrow}</span>
<span class="b" data-if="handle">{handle}</span></div>`;

const story = `<div class="s story">
<i class="stripe" style="top:49.2%;--sk:10.8deg"></i><div class="pic">
<div class="ph"
style="{bg}"></div></div><span class="chip">{brand}</span><span class="k"
data-if="kicker">{kicker}</span><div class="txt"><h1 data-fit>{headline}
</h1><p class="b" data-fit data-if="body">{body}</p>
<span class="btn" data-if="cta">{cta}{icon:arrow}</span></div></div>`;

export const PANEL: FamilyDef = { id: "panel", sector: "professional",
  look: "slanted picture over a solid panel",
  latin: "bricolage", arabic: "kufi", css,
  boxes: { post: { w: 950, lines: 3, max: 104, min: 50 },
    cover: { w: 900, lines: 3, max: 130, min: 56 },
    inner: { w: 950, lines: 3, max: 100, min: 48 },
    closing: { w: 920, lines: 4, max: 150, min: 58 },
    story: { w: 950, lines: 3, max: 112, min: 54 } },
  html: { post, cover, inner, closing, story } };
