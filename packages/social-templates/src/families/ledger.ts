// Ledger: a Swiss grid for firms that sell judgement. Left-aligned
// grotesque, hairline rules, figure captions and a numbered margin.
import type { FamilyDef } from "../types";

const css = `
.fam-ledger{--hw:600;--lh:1.02;--grain:.06}
.fam-ledger .s{background:var(--g);padding:56px}
.fam-ledger h1{letter-spacing:-.03em}
.fam-ledger .rule{border-top:2px solid var(--i);padding-top:16px;
  display:flex;justify-content:space-between;align-items:baseline;
  font:600 28px var(--fb);letter-spacing:.12em;text-transform:uppercase}
.fam-ledger .rule .sq{display:inline-block;width:18px;height:18px;
  background:var(--a);margin-inline-end:14px}
.fam-ledger .wm{font-size:30px;letter-spacing:-.02em}
.fam-ledger .k{display:block;color:var(--as);font:700 28px var(--fb);
  letter-spacing:.16em;text-transform:uppercase}
.fam-ledger .body{flex:1;display:grid;grid-template-columns:1.15fr .85fr;
  gap:40px;padding-top:36px;min-height:0}
.fam-ledger .col{display:flex;flex-direction:column;min-height:0}
.fam-ledger .body{display:flex;flex-direction:column}
.fam-ledger .col:nth-child(2){order:-1;flex:none;height:50%;
  margin-bottom:30px}
.fam-ledger .col:first-child{flex:1}
.role-post.fam-ledger .b,.role-inner.fam-ledger .b,.fam-ledger .cap,
.role-post.fam-ledger .stat,.role-inner.fam-ledger .num{display:none}
.fam-ledger .fig{position:relative;min-height:0;flex:1}
.fam-ledger .fig .ph{position:absolute;inset:0}
.fam-ledger .fig::after{content:"";position:absolute;inset:0;
  pointer-events:none;opacity:.55;mix-blend-mode:multiply;
  background:radial-gradient(circle,var(--a) 2.2px,transparent 2.8px)
  0 0/16px 16px;-webkit-mask-image:linear-gradient(to top,#000,transparent
  55%);mask-image:linear-gradient(to top,#000,transparent 55%)}
.fam-ledger .pin{position:absolute;inset-inline-start:34%;top:36%;
  width:62px;height:62px;border-radius:50%;background:var(--a);
  color:var(--ai);border:5px solid #fff;font-size:34px;display:flex;
  align-items:center;justify-content:center;
  box-shadow:0 0 0 12px rgba(255,255,255,.35)}
.fam-ledger .lead{position:absolute;inset-inline-start:calc(34% + 62px);
  top:calc(36% + 29px);width:16%;border-top:4px solid #fff}
.fam-ledger .call{position:absolute;inset-inline-end:0;top:calc(36% - 14px);
  background:#fff;color:var(--i);font:800 44px/1 var(--fd);
  padding:18px 28px;border-start-start-radius:24px;
  border-end-start-radius:24px}
.fam-ledger .cap{font:600 28px var(--fb);letter-spacing:.14em;
  text-transform:uppercase;color:var(--is);padding-top:12px;
  border-top:1px solid var(--is);margin-top:12px}
.fam-ledger .b{font:400 33px/1.45 var(--fb);color:var(--is);margin-top:20px}
.fam-ledger .stat{display:block;font:700 84px/1.1 var(--fd);
  color:var(--a);letter-spacing:-.04em;margin-top:14px}
.fam-ledger .num{display:block;margin-top:44px;font:600 190px/230px var(--fd);
  color:var(--a);
  letter-spacing:-.06em}
.fam-ledger .foot{border-top:2px solid var(--i);padding-top:16px;
  display:flex;justify-content:space-between;font:600 28px var(--fb);
  letter-spacing:.12em;text-transform:uppercase;margin-top:30px}
.fam-ledger .cv{background:var(--i);color:var(--g)}
.fam-ledger .cv .rule,.fam-ledger .cv .foot{border-color:var(--g)}
.fam-ledger .cv .wm,.fam-ledger .cv .k{color:var(--g)}
.fam-ledger .cv .fig{flex:none;height:44%}
.fam-ledger .end{background:var(--a);color:var(--ai)}
.fam-ledger .end .rule,.fam-ledger .end .foot{border-color:var(--ai)}
.fam-ledger .end .k,.fam-ledger .end .b,.fam-ledger .end .wm{color:var(--ai)}
.fam-ledger .end .sq{background:var(--ai)}
.fam-ledger .btn{background:var(--ai);color:var(--a);padding:24px 44px;
  font:700 34px var(--fb);display:inline-flex;gap:14px;
  align-self:flex-start;margin-top:34px}
.shape-1x1.fam-ledger h1{font-size:min(var(--hs),84px)}
.shape-1x1.fam-ledger .stat{font-size:64px}
.shape-1x1.fam-ledger .col:nth-child(2){height:42%}
.fam-ledger .story{padding:250px 56px 340px}
.fam-ledger.f2 .story{background:var(--i);color:var(--g)}
.fam-ledger.f2 .story .rule,.fam-ledger.f2 .story .foot{border-color:var(--g)}
.fam-ledger.f2 .story .wm,.fam-ledger.f2 .story .b{color:var(--g)}
.fam-ledger.f3 .story{background:var(--a);color:var(--ai)}
.fam-ledger.f3 .story .rule,.fam-ledger.f3 .story .foot{
  border-color:var(--ai)}
.fam-ledger.f3 .story .wm,.fam-ledger.f3 .story .b,
.fam-ledger.f3 .story .k{color:var(--ai)}
.fam-ledger.f3 .story .btn{background:var(--ai);color:var(--a)}
`;

const rule = `<div class="rule"><span><i class="sq"></i>{brand}</span>
<span>{pair}</span></div>`;
const foot = `<div class="foot"><span>{handle}</span><span>{icon:arrow}
</span></div>`;

const post = `<div class="s">${rule}<div class="body"><div class="col">
<span class="k" data-if="kicker">{kicker}</span><h1 data-fit style="
margin-top:18px">{headline}</h1><p class="b" data-fit data-if="body">{body}
</p><span class="stat" data-if="stat">{stat}</span></div>
<div class="col"><div class="fig"><div class="ph" style="{bg}"></div>
<i class="pin">{icon:plus}</i><i class="lead" data-if="stat"></i>
<span class="call" data-if="stat">{stat}</span></div>
<span class="cap">{pair}</span></div></div>${foot}</div>`;

const cover = `<div class="s cv">${rule}<span class="k" data-if="kicker"
style="margin-top:36px">{kicker}</span><h1 data-fit style="margin-top:18px;
flex:1">{headline}</h1><div class="fig"><div class="ph" style="{bg}">
</div><i class="pin">{icon:plus}</i><i class="lead" data-if="stat"></i>
<span class="call" data-if="stat">{stat}</span></div>${foot}</div>`;

const inner = `<div class="s">${rule}<div class="body"><div class="col">
<span class="num">{n}</span><h1 data-fit>{headline}</h1><p class="b" data-fit
data-if="body">{body}</p></div><div class="col"><div class="fig"><div
class="ph" style="{bg}"></div><i class="pin">{icon:plus}</i>
<i class="lead" data-if="stat"></i>
<span class="call" data-if="stat">{stat}</span></div><span class="cap">
{pair}</span></div>
</div>${foot}</div>`;

const closing = `<div class="s end">${rule}<div style="flex:1;display:flex;
flex-direction:column;justify-content:center"><span class="k"
data-if="kicker">{kicker}</span><h1 data-fit style="margin-top:20px">
{headline}</h1><p class="b" data-fit data-if="body">{body}</p>
<span class="btn" data-if="cta">{cta}{icon:arrow}</span></div>${foot}</div>`;

const story = `<div class="s story">${rule}<span class="k" data-if="kicker"
style="margin-top:30px">{kicker}</span><h1 data-fit style="margin-top:16px">
{headline}</h1><div class="fig" style="margin-top:30px"><div class="ph"
style="{bg}"></div><i class="pin">{icon:plus}</i>
<i class="lead" data-if="stat"></i>
<span class="call" data-if="stat">{stat}</span></div>
<p class="b" data-fit data-if="body">{body}</p>
<span class="btn" data-if="cta">{cta}{icon:arrow}</span></div>`;

export const LEDGER: FamilyDef = { id: "ledger", sector: "professional",
  look: "Swiss grid, hairline rules, numbered figures", latin: "bricolage",
  arabic: "kufi", css,
  boxes: { post: { w: 560, lines: 5, max: 130, min: 46 },
    cover: { w: 960, lines: 2, max: 104, min: 56 },
    inner: { w: 560, lines: 5, max: 116, min: 42 },
    closing: { w: 960, lines: 3, max: 174, min: 60 },
    story: { w: 960, lines: 3, max: 130, min: 56 } },
  html: { post, cover, inner, closing, story } };
