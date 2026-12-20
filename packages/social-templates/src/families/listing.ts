// Listing: a property strip. A "just listed" pill on the picture, the
// price and the address line under it, a four-cell icon row (the body
// reads "3 beds | 4 baths | 1,850 sq ft | 2 cars") and a contact
// footer: the call to action is the phone, the handle is the web page.
import type { FamilyDef } from "../types";

const css = `
.fam-listing{--hw:700;--lh:1.08;--grain:.1}
.fam-listing .s{background:var(--g)}
.fam-listing .pic{position:relative;flex:1;min-height:0}
.fam-listing .pic .ph{position:absolute;inset:0}
.fam-listing .badge{position:absolute;top:50px;inset-inline-start:56px;
  background:var(--a);color:var(--ai);padding:16px 36px;border-radius:999px;
  font:800 28px/1 var(--fb);letter-spacing:.14em;text-transform:uppercase}
.fam-listing .pic .wm,.fam-listing .pic .logo{position:absolute;top:50px;
  inset-inline-end:56px;color:#fff;
  text-shadow:0 2px 14px rgba(0,0,0,.5)}
.fam-listing .pic .wm{font-size:34px}
.fam-listing .panel{padding:34px 64px 30px}
.fam-listing .price{display:block;font:800 56px/1 var(--fd);
  color:var(--as);margin-bottom:12px}
.fam-listing .cells{margin-top:24px;display:grid;gap:8px;
  grid-template-columns:repeat(auto-fit,minmax(0,1fr));
  border-block:2px solid var(--a);padding:20px 0}
.fam-listing .cell{display:flex;flex-direction:column;align-items:center;
  gap:10px;text-align:center;font:600 28px/1.25 var(--fb);color:var(--i)}
.fam-listing .cell .ic{font-size:44px;color:var(--as)}
.fam-listing .foot{display:flex;justify-content:space-between;gap:20px;
  align-items:center;background:var(--a);color:var(--ai);
  padding:26px 64px}
.fam-listing .chip{display:inline-flex;gap:14px;align-items:center;
  font:700 32px var(--fb)}
.fam-listing .chip .ic{font-size:36px}
.fam-listing .cv{color:#fff}
.fam-listing .full{position:absolute;inset:0}
.fam-listing .cv .rl{display:flex;justify-content:space-between;
  align-items:center;padding:56px 56px 0;position:relative}
.fam-listing .cv .rl .badge{position:static}
.fam-listing .cv .low{margin-top:auto;padding:0 56px 70px;position:relative}
.fam-listing .cv .price{color:#fff}
.fam-listing .cv .swipe{display:inline-flex;gap:10px;align-items:center;
  margin-top:26px;font:700 28px var(--fb);letter-spacing:.2em}
.fam-listing .inner .pic{flex:0 0 44%}
.fam-listing .inner .badge{inset-inline-start:56px;width:76px;height:76px;
  padding:0;display:flex;align-items:center;justify-content:center;
  font-size:34px;letter-spacing:0}
.fam-listing .inner .b,.fam-listing .panel .b{font-size:32px;
  line-height:1.45;color:var(--is);margin-top:16px}
.fam-listing .end{background:var(--a);color:var(--ai);
  align-items:center;justify-content:center;text-align:center;
  padding:90px 70px;gap:30px}
.fam-listing .end .wm,.fam-listing .end .b{color:var(--ai)}
.fam-listing .end .b{font-size:32px;line-height:1.45}
.fam-listing .end .kic{font-size:76px}
.fam-listing .end .chip{background:var(--ai);color:var(--a);
  padding:22px 44px;border-radius:999px}
.fam-listing .end .chips{display:flex;flex-direction:column;gap:20px;
  align-items:center}
.fam-listing .story{padding:250px 56px 340px;gap:26px}
.fam-listing .story .top{display:flex;justify-content:space-between;
  align-items:center;gap:20px}
.fam-listing .story .badge{position:static}
.fam-listing .story .pic{border-radius:30px;overflow:hidden}
.fam-listing .story .panel{padding:0}
.fam-listing .story .chips{display:flex;justify-content:space-between;
  gap:16px}
.fam-listing .story .chip{color:var(--i)}
.fam-listing .story .chip .ic{color:var(--as)}
`;

const chips = `<span class="chip" data-if="cta">{icon:phone}<bdi dir="ltr">{cta}
</bdi></span><span class="chip" data-if="handle">{icon:web}{handle}</span>`;

const post = `<div class="s grain"><div class="pic"><div class="ph"
style="{bg}"></div><div class="scrim-t"></div>
<span class="badge" data-if="kicker">{kicker}</span>{brand}</div>
<div class="panel"><span class="price" data-if="stat">{stat}</span>
<h1 data-fit>{headline}</h1>
<div class="cells" data-if="cells">{cells}</div>
<p class="b" data-fit data-if="plain">{plain}</p></div>
<div class="foot">${chips}</div></div>`;

const cover = `<div class="s cv"><div class="full ph" style="{bg}"></div>
<div class="scrim-b"></div><div class="scrim-t"></div><div class="rl">
<span class="badge" data-if="kicker">{kicker}</span>{brand}</div>
<div class="low"><span class="price" data-if="stat">{stat}</span>
<h1 data-fit>{headline}</h1><span class="swipe">{icon:swipe}{total}</span>
</div></div>`;

const inner = `<div class="s grain inner"><div class="pic"><div class="ph"
style="{bg}"></div><span class="badge">{n}</span></div>
<div class="panel"><h1 data-fit>{headline}</h1>
<p class="b" data-fit data-if="body">{body}</p></div>
<div class="foot">${chips}</div></div>`;

const closing = `<div class="s end grain">{brand}
<span class="kic">{icon:key}</span><h1 data-fit>{headline}</h1>
<p class="b" data-fit data-if="body">{body}</p>
<div class="chips">${chips}</div></div>`;

const story = `<div class="s grain story"><div class="top">
<span class="badge" data-if="kicker">{kicker}</span>{brand}</div>
<div class="pic"><div class="ph" style="{bg}"></div></div>
<div class="panel"><span class="price" data-if="stat">{stat}</span>
<h1 data-fit>{headline}</h1>
<div class="cells" data-if="cells">{cells}</div>
<p class="b" data-fit data-if="plain">{plain}</p></div>
<div class="chips">${chips}</div></div>`;

export const LISTING: FamilyDef = { id: "listing", sector: "property",
  look: "just-listed pill, price, four-cell icon row, contact footer",
  latin: "bricolage", arabic: "kufi", css,
  boxes: { post: { w: 860, lines: 2, max: 62, min: 40 },
    cover: { w: 900, lines: 3, max: 116, min: 52 },
    inner: { w: 860, lines: 2, max: 66, min: 40 },
    closing: { w: 880, lines: 3, max: 108, min: 50 },
    story: { w: 900, lines: 2, max: 78, min: 44 } },
  html: { post, cover, inner, closing, story } };
