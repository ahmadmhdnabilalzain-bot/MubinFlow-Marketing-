// Mirror: every picture is seen in a hand mirror. A big round glass with
// an accent rim and a handle, bleeding off the page; the headline sits on
// the paper beside it. One idea, drawn the same on every slide.
import type { FamilyDef } from "../types";

const css = `
.fam-mirror{--hw:800;--lh:1.02;--grain:.1}
.fam-mirror .s{background:var(--g);color:var(--i);padding:56px;
  overflow:hidden}
.fam-mirror h1{letter-spacing:-.03em}
.fam-mirror .top{display:flex;justify-content:space-between;gap:24px;
  align-items:center}
.fam-mirror .k{background:var(--a);color:var(--ai);padding:14px 26px;
  border-radius:999px;font:800 28px var(--fb);letter-spacing:.08em;
  text-transform:uppercase}
.fam-mirror .wm{font-size:34px}
.fam-mirror .stage{position:relative;flex:1;min-height:0;margin-top:20px}
.fam-mirror .mir{position:absolute;height:max(104%,660px);
  aspect-ratio:1;inset-inline-end:-22%;bottom:-20px}
.fam-mirror .glass{position:absolute;inset:0;border-radius:50%;
  border:16px solid var(--a);overflow:hidden;
  box-shadow:0 0 0 10px var(--g),0 24px 60px rgba(0,0,0,.28)}
.fam-mirror .glass .ph{position:absolute;inset:0}
.fam-mirror .glass::after{content:"";position:absolute;inset:0;
  background:linear-gradient(135deg,rgba(255,255,255,.35) 0,
  rgba(255,255,255,0) 32%);pointer-events:none}
.fam-mirror .hdl{position:absolute;width:11%;height:44%;left:19%;top:84%;
  background:var(--a);border-radius:999px;transform-origin:50% 0;
  transform:rotate(34deg);z-index:-1}
[dir=rtl] .fam-mirror .hdl{left:auto;right:19%;transform:rotate(-34deg)}
.fam-mirror .num{position:absolute;inset-inline-start:56px;bottom:40px;
  font:800 170px/1 var(--fd);color:var(--a);opacity:.9;z-index:3}
.fam-mirror .num~.stage .stat{bottom:190px}
.fam-mirror .tx{position:relative;z-index:2;max-width:70%}
.fam-mirror .b{font:500 34px/1.4 var(--fb);color:var(--is);margin-top:16px}
.fam-mirror .btn{display:inline-flex;gap:14px;align-items:center;
  background:var(--i);color:var(--g);padding:24px 44px;border-radius:999px;
  font:800 36px var(--fb);margin-top:28px}
.fam-mirror .stat{position:absolute;z-index:3;bottom:0;inset-inline-start:0;
  background:var(--a);color:var(--ai);font:800 64px/1 var(--fd);
  padding:22px 36px;border-radius:40px}
.fam-mirror .cv .glass{border-width:20px}
.fam-mirror .end{background:var(--a);color:var(--ai)}
.fam-mirror .end .wm,.fam-mirror .end .b{color:var(--ai)}
.fam-mirror .end .k{background:var(--ai);color:var(--a)}
.fam-mirror .end .btn{background:var(--ai);color:var(--a)}
.fam-mirror .rings{position:absolute;inset-inline-end:-260px;bottom:-260px;
  width:900px;height:900px;border-radius:50%;opacity:.4;
  background:repeating-radial-gradient(circle,transparent 0 56px,
  var(--ai) 56px 60px)}
.fam-mirror .end>*{position:relative}
.fam-mirror .end .rings{position:absolute}
.fam-mirror .story{padding:0 56px 340px}
.fam-mirror .story .stage{flex:none;height:640px;margin-top:auto;
  margin-bottom:40px}
.fam-mirror .story .mir{height:100%;inset-inline-end:-18%;bottom:0}
`;

const mir = `<div class="stage"><div class="mir"><i class="hdl"></i>
<div class="glass"><div class="ph" style="{bg}"></div></div></div>
<span class="stat" data-if="stat">{stat}</span></div>`;
const head = `<div class="top"><span class="k" data-if="kicker">{kicker}</span>
{brand}</div>`;
const say = `<div class="tx"><h1 data-fit>{headline}</h1><p class="b"
data-fit data-if="body">{body}</p><span class="btn" data-if="cta">{cta}
{icon:arrow}</span></div>`;

const post = `<div class="s grain">${head}<div style="margin-top:34px">
${say}</div>${mir}</div>`;
const cover = `<div class="s grain cv">${head}<div style="margin-top:34px">
<div class="tx"><h1 data-fit>{headline}</h1></div></div>${mir}</div>`;
const inner = `<div class="s grain"><span class="num">{n}</span>${head}
<div style="margin-top:34px">
${say}</div>${mir}</div>`;
const closing = `<div class="s end grain"><i class="rings"></i>
<div class="top">{brand}<span class="k" data-if="kicker">{kicker}</span>
</div><div style="margin:auto 0"><div class="tx" style="max-width:90%">
<h1 data-fit>{headline}</h1><p class="b" data-fit data-if="body">{body}
</p><span class="btn" data-if="cta">{cta}{icon:arrow}</span>
<p class="b" data-if="handle">{handle}</p></div></div></div>`;
const story = `<div class="s grain story">${head}<div style="margin-top:34px">
${say}</div>${mir}</div>`;

export const MIRROR: FamilyDef = { id: "mirror", sector: "professional",
  look: "every picture seen in a hand mirror", latin: "bricolage",
  arabic: "kufi", css,
  boxes: { post: { w: 740, lines: 3, max: 112, min: 54 },
    cover: { w: 740, lines: 3, max: 120, min: 56 },
    inner: { w: 740, lines: 3, max: 104, min: 52 },
    closing: { w: 880, lines: 4, max: 128, min: 58 },
    story: { w: 740, lines: 3, max: 108, min: 54 } },
  html: { post, cover, inner, closing, story } };
