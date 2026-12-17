// Collage: the picture runs to the edge, with frosted chips and a
// frosted card laid on it, like the interface of the app it is read in.
import type { FamilyDef } from "../types";

const css = `
.fam-collage{--hw:700;--lh:1.04;--grain:.08}
.fam-collage .s{color:#fff;background:var(--i)}
.fam-collage .full{position:absolute;inset:0;background-size:cover;
  background-position:center}
.fam-collage .chips{position:relative;display:flex;gap:14px;
  padding:52px 52px 0;align-items:center;justify-content:space-between}
.fam-collage .chip{display:inline-flex;gap:10px;align-items:center;
  background:rgba(255,255,255,.2);border:1.5px solid rgba(255,255,255,.55);
  backdrop-filter:blur(18px);color:#fff;font:700 28px var(--fb);
  letter-spacing:.14em;text-transform:uppercase;padding:14px 24px;
  border-radius:999px}
.fam-collage .chip .wm{font-size:28px;letter-spacing:0;text-transform:none}
.fam-collage .pola{position:absolute!important;top:190px;
  inset-inline-end:52px;width:240px;height:300px;border:10px solid #fff;
  border-radius:10px;transform:rotate(6deg);filter:none;
  box-shadow:0 18px 40px rgba(0,0,0,.35);background-size:300%;
  background-position:30% 55%}
.fam-collage.role-story .pola{top:300px}
[dir=rtl] .fam-collage .pola{transform:rotate(-6deg)}
.fam-collage .glass{position:relative;margin:auto 40px 40px;
  background:rgba(14,14,18,.46);backdrop-filter:blur(26px) saturate(1.3);
  border:1.5px solid rgba(255,255,255,.35);border-radius:44px;
  padding:48px 52px}
.fam-collage .glass h1{color:#fff}
.fam-collage .b{font:500 33px/1.45 var(--fb);color:rgba(255,255,255,.92);
  margin-top:16px}
.fam-collage .go{display:flex;justify-content:space-between;
  align-items:center;margin-top:30px}
.fam-collage .btn{background:var(--a);color:var(--ai);padding:20px 38px;
  border-radius:999px;font:800 30px var(--fb);display:inline-flex;gap:12px}
.fam-collage .dots{display:flex;gap:10px}
.fam-collage .dots i{width:14px;height:14px;border-radius:50%;
  background:rgba(255,255,255,.45)}
.fam-collage .dots i.on{background:#fff;width:40px;border-radius:99px}
.fam-collage .top{position:relative;height:56%;border-radius:0 0 56px 56px;
  overflow:hidden;flex:none}
.fam-collage .top .full{inset:0}
.fam-collage .lt{background:var(--g);color:var(--i)}
.fam-collage .lt h1{color:var(--i)}
.fam-collage .lt .b{color:var(--is)}
.fam-collage .lt .txt{padding:46px 56px 52px;flex:1;display:flex;
  flex-direction:column}
.fam-collage .lt .go{margin-top:auto}
.fam-collage .lt .dots i{background:var(--is);opacity:.4}
.fam-collage .lt .dots i.on{background:var(--a);opacity:1}
.fam-collage .big{font:800 140px/1 var(--fd);color:var(--a)}
.fam-collage .end{background:var(--a);justify-content:center;gap:28px;
  padding:80px 64px}
.fam-collage .end .full{opacity:.28;mix-blend-mode:multiply}
.fam-collage .end>*{position:relative}
.fam-collage .end .btn{background:var(--ai);color:var(--a);
  align-self:flex-start}
.fam-collage .end h1,.fam-collage .end .b{color:var(--ai)}
.fam-collage .story{padding:0}
.fam-collage .story .chips{padding-top:250px}
.fam-collage .story .glass{margin-bottom:340px}
`;

const bar = `<div class="dots"><i class="on"></i><i></i><i></i></div>`;

const post = `<div class="s"><div class="full" style="{bg}"></div>
<div class="scrim-b"></div><i class="pola ph" style="{bg}"></i>
<div class="chips"><span class="chip"
data-if="kicker">{kicker}</span><span class="chip">{brand}</span></div>
<div class="glass"><h1 data-fit>{headline}</h1><p class="b" data-fit
data-if="body">{body}</p><div class="go"><span class="btn" data-if="cta">
{cta}{icon:arrow}</span>${bar}</div></div></div>`;

const cover = `<div class="s"><div class="full" style="{bg}"></div>
<div class="scrim-b"></div><div class="chips"><span class="chip"
data-if="kicker">{kicker}</span><span class="chip">{brand}</span></div>
<div class="glass"><h1 data-fit>{headline}</h1><div class="go"><span
class="btn">{icon:swipe}{pair}</span>${bar}</div></div></div>`;

const inner = `<div class="s lt"><div class="top"><div class="full"
style="{bg}"></div><div class="chips"><span class="chip">{pair}
</span><span class="chip">{brand}</span></div></div><div class="txt">
<h1 data-fit>{headline}</h1><p class="b" data-fit data-if="body">{body}
</p><div class="go"><span class="btn" data-if="stat">{stat}</span>
${bar}</div></div></div>`;

const closing = `<div class="s end"><div class="full" style="{bg}"></div>
<span class="chip" style="align-self:flex-start;background:var(--ai);
color:var(--a)">{brand}</span><h1 data-fit>{headline}</h1><p class="b"
data-fit data-if="body">{body}</p><span class="btn" data-if="cta">{cta}
{icon:arrow}</span><span class="b" data-if="handle">{handle}</span></div>`;

const story = `<div class="s story"><div class="full" style="{bg}"></div>
<div class="scrim-b"></div><i class="pola ph" style="{bg}"></i>
<div class="chips"><span class="chip"
data-if="kicker">{kicker}</span><span class="chip">{brand}</span></div>
<div class="glass"><h1 data-fit>{headline}</h1><p class="b" data-fit
data-if="body">{body}</p><div class="go"><span class="btn" data-if="cta">
{cta}{icon:arrow}</span></div></div></div>`;

export const COLLAGE: FamilyDef = { id: "collage", sector: "retail",
  look: "full-bleed picture, frosted chips and card", latin: "bricolage",
  arabic: "kufi", css,
  boxes: { post: { w: 880, lines: 3, max: 112, min: 52 },
    cover: { w: 880, lines: 3, max: 138, min: 58 },
    inner: { w: 950, lines: 3, max: 104, min: 50 },
    closing: { w: 900, lines: 4, max: 156, min: 60 },
    story: { w: 880, lines: 4, max: 124, min: 56 } },
  html: { post, cover, inner, closing, story } };
