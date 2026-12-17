// Monolith: a tall strip of picture down one side, a column of heavy
// numerals and capitals beside it, chips for the figures. Dark and
// architectural, for developers and large builds.
import type { FamilyDef } from "../types";

const css = `
.fam-monolith{--hw:800;--lh:.98;--grain:.14}
.fam-monolith .s{background:var(--i);color:var(--g);flex-direction:row}
.fam-monolith h1{letter-spacing:-.03em}
.fam-monolith .strip{position:relative;flex:none;width:46%}
.fam-monolith .strip .ph{position:absolute;inset:0}
.fam-monolith .strip::after{content:"";position:absolute;top:0;bottom:0;
  inset-inline-end:0;width:10px;background:var(--a)}
.fam-monolith .col{flex:1;display:flex;flex-direction:column;
  padding:60px 56px 56px 52px;min-width:0}
[dir=rtl] .fam-monolith .col{padding:60px 52px 56px 56px}
.fam-monolith .big{display:block;margin-top:22px;font:800 190px/210px var(--fd);
  color:var(--a);
  letter-spacing:-.07em}
.shape-1x1.fam-monolith .big{font-size:130px;line-height:150px}
.fam-monolith .k{display:block;font:700 28px var(--fb);letter-spacing:.2em;
  text-transform:uppercase;color:var(--a)}
.fam-monolith .wm{color:var(--g);font-size:30px}
.fam-monolith .b{font:400 33px/1.45 var(--fb);opacity:.82;margin-top:20px}
.fam-monolith .chips{display:flex;flex-wrap:wrap;gap:12px;margin-top:auto}
.fam-monolith .chip{border:2px solid var(--g);padding:12px 22px;
  border-radius:999px;font:700 28px var(--fb)}
.fam-monolith .chip.on{background:var(--a);border-color:var(--a);
  color:var(--ai)}
.fam-monolith .btn{background:var(--a);color:var(--ai);padding:24px 38px;
  font:800 30px var(--fb);display:inline-flex;gap:12px;margin-top:28px;
  align-self:flex-start}
.fam-monolith .cv .strip{width:100%;position:absolute;inset:0}
.fam-monolith .cv .strip::after{display:none}
.fam-monolith .cv .col{position:relative;justify-content:flex-end;
  background:linear-gradient(to top,rgba(0,0,0,.82),rgba(0,0,0,0) 70%)}
.fam-monolith .end{background:var(--a);color:var(--ai);flex-direction:column;
  justify-content:center;padding:80px 64px;gap:26px}
.fam-monolith .end .wm,.fam-monolith .end .k,.fam-monolith .end .b{
  color:var(--ai)}
.fam-monolith .end .btn{background:var(--ai);color:var(--a)}
.fam-monolith .end .big{color:var(--ai)}
.fam-monolith .story{flex-direction:column;padding:250px 0 340px}
.fam-monolith .story .strip{width:auto;height:34%;flex:none;margin:0 56px}
.fam-monolith .story .strip::after{inset:auto 0 0 0;width:auto;height:10px}
.fam-monolith .story .col{padding:36px 56px 0}
`;

const post = `<div class="s grain"><div class="strip"><div class="ph"
style="{bg}"></div></div><div class="col"><span class="k"
data-if="kicker">{kicker}</span><span class="big">{n}</span>
<h1 data-fit style="margin-top:24px">{headline}</h1><p class="b" data-fit
data-if="body">{body}</p><div class="chips"><span class="chip on"
data-if="stat">{stat}</span><span class="chip">{brand}</span></div></div>
</div>`;

const cover = `<div class="s cv"><div class="strip"><div class="ph"
style="{bg}"></div></div><div class="col"><span class="k"
data-if="kicker">{kicker}</span><h1 data-fit style="margin-top:20px">
{headline}</h1><div class="chips" style="margin-top:34px"><span
class="chip on">{icon:swipe}</span><span class="chip">{brand}</span></div>
</div></div>`;

const inner = `<div class="s grain"><div class="strip"><div class="ph"
style="{bg}"></div></div><div class="col"><span class="big">{n}</span>
<h1 data-fit style="margin-top:24px">{headline}</h1><p class="b" data-fit
data-if="body">{body}</p><div class="chips"><span class="chip on"
data-if="stat">{stat}</span><span class="chip">{pair}</span></div>
</div></div>`;

const closing = `<div class="s end grain">{brand}<span class="k"
data-if="kicker">{kicker}</span><h1 data-fit>{headline}</h1><p class="b"
data-fit data-if="body">{body}</p><span class="btn" data-if="cta">{cta}
{icon:arrow}</span><span class="b" data-if="handle">{handle}</span></div>`;

const story = `<div class="s grain story"><div class="strip"><div class="ph"
style="{bg}"></div></div><div class="col"><span class="k"
data-if="kicker">{kicker}</span><h1 data-fit style="margin-top:14px">
{headline}</h1><p class="b" data-fit data-if="body">{body}</p>
<span class="btn" data-if="cta">{cta}{icon:arrow}</span><div class="chips"
style="margin-top:30px"><span class="chip on" data-if="stat">{stat}</span>
<span class="chip">{brand}</span></div></div></div>`;

export const MONOLITH: FamilyDef = { id: "monolith", sector: "property",
  look: "tall picture strip, heavy numerals, figure chips",
  latin: "bricolage", arabic: "kufi", css,
  boxes: { post: { w: 560, lines: 4, max: 96, min: 42 },
    cover: { w: 900, lines: 4, max: 140, min: 56 },
    inner: { w: 560, lines: 4, max: 88, min: 40 },
    closing: { w: 920, lines: 4, max: 168, min: 60 },
    story: { w: 960, lines: 3, max: 116, min: 52 } },
  html: { post, cover, inner, closing, story } };
