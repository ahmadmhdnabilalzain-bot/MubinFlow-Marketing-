// Crumb: loud and friendly. Heavy rounded type, the picture as a
// sticker with a hard offset shadow, a round badge, tape on the corners.
import type { FamilyDef } from "../types";

const css = `
.fam-crumb{--hw:800;--lh:.98;--grain:.12}
.fam-crumb .s{background:var(--g);padding:64px}
.fam-crumb h1{letter-spacing:-.025em}
.fam-crumb .k{display:inline-block;align-self:flex-start;background:var(--a);
  color:var(--ai);font:800 26px/1 var(--fb);padding:14px 24px;
  border-radius:999px;transform:rotate(-2deg)}
.fam-crumb .wm{font-size:36px;letter-spacing:-.02em}
.fam-crumb .row{display:flex;justify-content:space-between;
  align-items:center}
.fam-crumb .card{position:relative;flex:1;margin-block:34px 22px;
  margin-inline:0 18px;border-radius:56px;transform:rotate(-1.6deg)}
[dir=rtl] .fam-crumb .card{transform:rotate(1.6deg)}
[dir=rtl] .fam-crumb .card::before{transform:translate(-22px,22px)}
.fam-crumb .card .ph{position:absolute;inset:0;border-radius:56px;
  border:6px solid var(--i)}
.fam-crumb .card::before{content:"";position:absolute;inset:0;
  background:var(--a);border-radius:56px;transform:translate(22px,22px);
  border:6px solid var(--i)}
.fam-crumb .tape{position:absolute;width:150px;height:46px;top:-18px;
  inset-inline-start:60px;background:rgba(255,255,255,.55);
  transform:rotate(-6deg);z-index:2;box-shadow:0 2px 6px rgba(0,0,0,.15)}
.fam-crumb .badge{position:absolute;z-index:3;inset-inline-end:-18px;
  top:-34px;width:214px;height:214px;border-radius:50%;
  background:var(--i);color:var(--g);display:flex;align-items:center;
  justify-content:center;text-align:center;font:800 36px/1.15 var(--fd);
  transform:rotate(10deg);padding:18px;box-shadow:0 0 0 8px var(--g)}
.fam-crumb .badge:empty{display:none}
.fam-crumb .b{font:500 30px/1.4 var(--fb);margin-top:14px}
.fam-crumb .cta{background:var(--i);color:var(--g);padding:22px 44px;
  border-radius:999px;margin-top:22px;align-self:flex-start;
  box-shadow:8px 8px 0 var(--a)}
.fam-crumb .cover{background:var(--a);color:var(--ai)}
.fam-crumb .cover .big{flex:1;display:flex;align-items:flex-start;
  position:relative;padding-top:30px}
.fam-crumb .disc{position:absolute;inset-inline-end:-150px;bottom:-250px;
  width:720px;height:720px;border-radius:50%;border:6px solid var(--i);
  background-size:cover;background-position:center}
.fam-crumb .cover .k{background:var(--i);color:var(--g)}
.fam-crumb .cover h1{position:relative;z-index:2;max-width:880px;
  text-shadow:0 0 0 transparent}
.fam-crumb .num{width:120px;height:120px;border-radius:50%;
  background:var(--a);color:var(--ai);font:800 54px/120px var(--fd);
  text-align:center;border:6px solid var(--i)}
.fam-crumb .end{background:var(--i);color:var(--g);justify-content:center;
  gap:30px}
.fam-crumb .end .wm,.fam-crumb .end .b{color:var(--g)}
.fam-crumb .end h1{font-size:calc(var(--hs) * 1.05)}
.fam-crumb .end .cta{background:var(--a);color:var(--ai);
  box-shadow:8px 8px 0 var(--g)}
.fam-crumb .handle{font:800 34px var(--fd);color:var(--a)}
.fam-crumb .story{padding:250px 64px 340px}
.fam-crumb .story .card{margin-top:30px}
.fam-crumb.f2 .story{background:var(--a);color:var(--ai)}
.fam-crumb.f2 .story .k{background:var(--i);color:var(--g)}
.fam-crumb.f3 .story{background:var(--i);color:var(--g)}
.fam-crumb.f3 .story .wm{color:var(--g)}
.fam-crumb.f3 .story .cta{background:var(--a);color:var(--ai);
  box-shadow:8px 8px 0 var(--g)}
`;

const post = `<div class="s grain"><div class="row"><span class="k"
data-if="kicker">{kicker}</span>{brand}</div>
<h1 data-fit style="margin-top:34px">{headline}</h1>
<div class="card"><i class="tape"></i><span class="badge"
data-if="stat">{stat}</span>
<div class="ph" style="{bg}"></div></div>
<p class="b" data-fit data-if="body">{body}</p></div>`;

const cover = `<div class="s cover grain"><div class="row"><span class="k"
data-if="kicker">{kicker}</span>{brand}</div><div class="big">
<div class="disc" style="{bg}"></div>
<h1 data-fit>{headline}</h1></div>
<span class="cta" style="background:var(--i);color:var(--g);
align-self:flex-start;margin-top:30px">{icon:swipe}{total}</span></div>`;

const inner = `<div class="s grain"><div class="row">
<span class="num">{n}</span>
{brand}</div><h1 data-fit style="margin-top:30px">{headline}</h1>
<p class="b" data-fit data-if="body">{body}</p>
<div class="card" style="margin-top:40px"><i class="tape"></i>
<span class="badge" data-if="stat">{stat}</span>
<div class="ph" style="{bg}"></div></div></div>`;

const closing = `<div class="s end grain"><div>{brand}</div>
<span class="k" data-if="kicker">{kicker}</span>
<h1 data-fit>{headline}</h1><p class="b" data-fit data-if="body">{body}</p>
<span class="cta" data-if="cta">{cta}{icon:arrow}</span>
<span class="handle" data-if="handle">{handle}</span></div>`;

const story = `<div class="s grain story"><div class="row"><span class="k"
data-if="kicker">{kicker}</span>{brand}</div>
<h1 data-fit style="margin-top:34px">{headline}</h1>
<div class="card"><i class="tape"></i><span class="badge"
data-if="stat">{stat}</span><div class="ph" style="{bg}"></div></div>
<p class="b" data-fit data-if="body">{body}</p>
<span class="cta" data-if="cta">{cta}{icon:arrow}</span></div>`;

export const CRUMB: FamilyDef = { id: "crumb", sector: "hospitality",
  look: "loud sticker, heavy type, offset shadow", latin: "bricolage",
  arabic: "kufi", css,
  boxes: { post: { w: 950, lines: 3, max: 104, min: 56 },
    cover: { w: 900, lines: 4, max: 130, min: 64 },
    inner: { w: 950, lines: 3, max: 92, min: 54 },
    closing: { w: 900, lines: 4, max: 140, min: 60 },
    story: { w: 950, lines: 3, max: 108, min: 58 } },
  html: { post, cover, inner, closing, story } };
