// Statement: one sentence on a dark ground, set huge, with an accent
// bar, a round lens for the picture and a figure that carries weight.
import type { FamilyDef } from "../types";

const css = `
.fam-statement{--hw:700;--lh:1.02;--grain:.18}
.fam-statement .s{background:var(--i);color:var(--g);padding:64px}
.fam-statement h1{letter-spacing:-.025em}
.fam-statement .k{font:700 28px var(--fb);letter-spacing:.2em;
  text-transform:uppercase;color:var(--a)}
.fam-statement .wm{color:var(--g);font-size:32px}
.fam-statement .row{display:flex;justify-content:space-between;
  align-items:center}
.fam-statement .bar{width:150px;height:14px;background:var(--a);
  margin:34px 0}
.fam-statement .lens{position:relative;width:420px;height:420px;
  margin-inline-start:auto;
  border-radius:50%;overflow:hidden;border:10px solid var(--a);
  flex:none}
.fam-statement .lens .ph{position:absolute;inset:0}
.fam-statement .main{flex:1;display:flex;flex-direction:column;
  justify-content:center}
.fam-statement .b{font:400 33px/1.45 var(--fb);color:var(--g);
  opacity:.82;margin-top:22px;max-width:820px}
.fam-statement .lower{display:flex;justify-content:space-between;
  align-items:flex-end;gap:30px}
.fam-statement h1{font-size:min(var(--hs),112px)}
.fam-statement .stat{font:800 104px/.9 var(--fd);color:var(--a);
  letter-spacing:-.05em}
.fam-statement .qm{display:block;font:800 200px/150px var(--fd);
  color:var(--a);height:110px;margin-top:20px}
.fam-statement .lt{background:var(--g);color:var(--i)}
.fam-statement .lt .wm,.fam-statement .lt .b{color:var(--i)}
.fam-statement .lt .k{color:var(--as)}
.fam-statement .lt .lens{border-color:var(--i)}
.fam-statement .full{position:absolute;inset:0;background-size:cover;
  background-position:center;filter:brightness(.5) contrast(1.1)}
.fam-statement .cv>*:not(.full){position:relative}
.fam-statement .cv .k{color:#fff}
.fam-statement .hero{outline:3px solid var(--a);outline-offset:14px}
.fam-statement .main{flex:none}
.fam-statement .hero{position:relative;flex:1;min-height:0;margin-top:34px;
  border-radius:40px;overflow:hidden;border:8px solid var(--a)}
.fam-statement .hero .ph{position:absolute;inset:0}
.fam-statement .chipstat{position:absolute;inset-inline-start:0;bottom:0;
  z-index:2;background:var(--a);color:var(--ai);font:800 64px/1 var(--fd);
  padding:22px 36px;border-start-end-radius:32px}
.fam-statement .lt .hero{border-color:var(--i)}
.fam-statement .btn{background:var(--a);color:var(--ai);padding:28px 50px;
  border-radius:999px;font:800 36px var(--fb);display:inline-flex;gap:16px;
  align-self:flex-start;margin-top:40px}
.fam-statement .handle{font:600 30px var(--fb);opacity:.8;margin-top:30px}
.shape-1x1 .fam-statement .lens,.shape-1x1.fam-statement .lens{
  width:340px;height:340px}
.shape-1x1.fam-statement .stat{font-size:96px}
.shape-1x1.fam-statement h1{font-size:min(var(--hs),108px)}
.fam-statement .story{padding:250px 64px 340px}
.fam-statement.f2 .story{background:var(--a);color:var(--ai)}
.fam-statement.f2 .story .k,.fam-statement.f2 .story .wm,
.fam-statement.f2 .story .b{color:var(--ai)}
.fam-statement.f2 .story .bar{background:var(--ai)}
.fam-statement.f2 .story .lens{border-color:var(--ai)}
.fam-statement.f2 .story .stat{color:var(--ai)}
`;

const post = `<div class="s grain"><div class="row"><span class="k"
data-if="kicker">{kicker}</span>{brand}</div><div class="main"><i
class="bar"></i><h1 data-fit>{headline}</h1><p class="b" data-fit
data-if="body">{body}</p></div><div class="hero"><div class="ph" style="{bg}">
</div><span class="chipstat"
data-if="stat">{stat}</span></div></div>`;

const cover = `<div class="s cv grain"><div class="full" style="{bg}"></div>
<div class="row"><span class="k" data-if="kicker">{kicker}</span>{brand}
</div><div class="main"><h1 data-fit>
{headline}</h1><i class="bar"></i></div><div class="row"><span class="k">
{pair}</span><span class="k">{icon:swipe}</span></div></div>`;

const inner = `<div class="s lt grain"><div class="row"><span class="k">
{pair}</span>{brand}</div><div class="main"><i class="bar"></i>
<h1 data-fit>{headline}</h1><p class="b" data-fit data-if="body">{body}
</p></div><div class="hero"><div class="ph" style="{bg}"></div>
<span class="chipstat"
data-if="stat">{stat}</span></div></div>`;

const closing = `<div class="s grain"><div class="row">{brand}<span class="k"
data-if="kicker">{kicker}</span></div><div class="main"><i class="bar"></i>
<h1 data-fit>{headline}</h1><p class="b" data-fit data-if="body">{body}</p>
<span class="btn" data-if="cta">{cta}{icon:arrow}</span>
<span class="handle" data-if="handle">{handle}</span></div>
<div class="hero" style="flex:none;height:30%"><div class="ph"
style="{bg}"></div></div></div>`;

const story = `<div class="s grain story"><div class="row"><span class="k"
data-if="kicker">{kicker}</span>{brand}</div><div class="main"><i
class="bar"></i><h1 data-fit>{headline}</h1><p class="b" data-fit
data-if="body">{body}</p><span class="btn" data-if="cta">{cta}{icon:arrow}
</span></div><div class="hero"><div class="ph" style="{bg}"></div>
<span class="chipstat"
data-if="stat">{stat}</span></div></div>`;

export const STATEMENT: FamilyDef = { id: "statement",
  sector: "professional", look: "one huge sentence on a dark ground",
  latin: "bricolage", arabic: "kufi", css,
  boxes: { post: { w: 950, lines: 4, max: 164, min: 58 },
    cover: { w: 950, lines: 5, max: 176, min: 60 },
    inner: { w: 950, lines: 4, max: 150, min: 56 },
    closing: { w: 950, lines: 4, max: 162, min: 64 },
    story: { w: 950, lines: 4, max: 156, min: 60 } },
  html: { post, cover, inner, closing, story } };
