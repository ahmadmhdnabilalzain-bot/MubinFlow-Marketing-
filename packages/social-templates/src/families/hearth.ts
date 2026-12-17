// Hearth: a warm paper page, a serif voice and the picture cut as an
// arched window, the way a tea house or a bakery would hang one.
import type { FamilyDef } from "../types";

const css = `
.fam-hearth{--grain:.22;--hw:600}
.fam-hearth .s{background:var(--g)}
.fam-hearth .k{font:700 28px/1 var(--fb);letter-spacing:.22em;
  text-transform:uppercase;color:var(--as)}
.fam-hearth .wm{font-weight:600;font-size:38px;font-style:italic}
.fam-hearth .top{display:flex;justify-content:space-between;
  align-items:center;padding:56px 64px 0}
.fam-hearth .arch{flex:1;margin:34px 64px 0;border-radius:999px 999px
  28px 28px;outline:2px solid var(--a);outline-offset:14px}
.fam-hearth .arch::after{content:"";position:absolute;inset:0;
  border-radius:inherit;box-shadow:inset 0 0 0 1px rgba(255,255,255,.25)}
.fam-hearth .foot{padding:44px 64px 56px;text-align:center}
.fam-hearth h1{font-variation-settings:"SOFT" 100,"opsz" 120}
.fam-hearth .b{font-size:33px;line-height:1.45;color:var(--is);
  margin-top:18px}
.fam-hearth .cover .plate,.fam-hearth .plate{position:absolute;left:0;
  right:0;bottom:0;background:var(--g);padding:90px 72px 60px;
  border-radius:520px 520px 0 0 / 120px 120px 0 0;text-align:center}
.fam-hearth .plate .k{display:block;margin-bottom:18px}
.fam-hearth .swipe{display:inline-flex;gap:10px;align-items:center;
  margin-top:26px;font:700 28px var(--fb);letter-spacing:.2em;
  text-transform:uppercase;color:var(--as)}
.fam-hearth .swipe .ic{font-size:30px}
.fam-hearth .inner{padding:84px 64px 64px;flex:1;display:flex;
  flex-direction:column}
.fam-hearth .num{font:italic 300 220px/0.8 var(--fd);color:var(--a);
  opacity:.9}
.fam-hearth .inner .arch{flex:none;height:44%;margin:40px 0 0;
  border-radius:999px 999px 28px 28px;outline-offset:12px}
.fam-hearth .inner h1{text-align:start;margin-top:18px}
.fam-hearth .inner .b{margin-top:16px}
.fam-hearth .end{background:var(--a);color:var(--ai);align-items:center;
  justify-content:center;text-align:center;padding:90px 80px;gap:30px}
.fam-hearth .end .k,.fam-hearth .end .wm{color:var(--ai)}
.fam-hearth .end .b{color:var(--ai);opacity:.85}
.fam-hearth .pill{display:inline-flex;gap:14px;align-items:center;
  background:var(--ai);color:var(--a);padding:24px 46px;
  border-radius:999px;font:700 34px var(--fb)}
.fam-hearth .handle{font:600 30px var(--fb);opacity:.9}
.fam-hearth .row{display:flex;gap:26px;font-size:46px;opacity:.9}
.fam-hearth .story{padding:250px 64px 340px}
.fam-hearth .story .arch{flex:1;margin:0}
.fam-hearth .story .foot{padding:40px 0 0}
.fam-hearth .story>*:not(.bgp){position:relative}
.fam-hearth .bgp{display:none}
.fam-hearth.f1 .bgp{display:block;position:absolute;inset:0}
.fam-hearth.f1 .story .arch{display:none}
.fam-hearth.f1 .story{justify-content:flex-end;color:#fff}
.fam-hearth.f1 .top2{margin-bottom:auto!important}
.fam-hearth .sct{display:none}
.fam-hearth.f1 .sct{display:block}
.fam-hearth.f1 .story .k,.fam-hearth.f1 .story .wm,
.fam-hearth.f1 .story .b{color:#fff}
.fam-hearth.f1 .story .foot{background:var(--g);color:var(--i);
  border-radius:520px 520px 28px 28px / 140px 140px 28px 28px;
  padding:110px 56px 56px;margin:0 -64px -340px;padding-bottom:396px}
.fam-hearth.f1 .story .b{color:var(--is)}
.fam-hearth.f3 .story{background:var(--a);color:var(--ai)}
.fam-hearth.f3 .story .k,.fam-hearth.f3 .story .wm,
.fam-hearth.f3 .story .b{color:var(--ai)}
.fam-hearth.f3 .story .pill{background:var(--ai);color:var(--a)}
.fam-hearth .rings{position:absolute;inset:auto -200px -260px auto;
  width:760px;height:760px;border-radius:50%;opacity:.35;
  background:repeating-radial-gradient(circle,transparent 0 46px,
  var(--ai) 46px 48px)}
`;

const post = `<div class="s grain">
<div class="top"><span class="k" data-if="kicker">{kicker}</span>{brand}</div>
<div class="arch ph" style="{bg}"></div>
<div class="foot"><h1 data-fit>{headline}</h1>
<p class="b" data-fit data-if="body">{body}</p></div></div>`;

const cover = `<div class="s cover"><div class="ph" style="{bg};position:
absolute;inset:0"></div><div class="scrim-t"></div>
<div class="top" style="position:relative;color:#fff">
<span class="k" data-if="kicker" style="color:#fff">{kicker}</span>
<span style="color:#fff">{brand}</span></div>
<div class="plate"><h1 data-fit>{headline}</h1>
<span class="swipe">{icon:swipe}{total}</span></div></div>`;

const inner = `<div class="s grain inner"><span class="num">{n}</span>
<h1 data-fit>{headline}</h1><p class="b" data-fit data-if="body">{body}</p>
<div class="arch ph" style="{bg}"></div></div>`;

const closing = `<div class="s end grain"><i class="rings"></i>{brand}
<span class="k" data-if="kicker">{kicker}</span>
<h1 data-fit>{headline}</h1><p class="b" data-fit data-if="body">{body}</p>
<span class="pill" data-if="cta">{cta}{icon:arrow}</span>
<span class="handle" data-if="handle">{handle}</span>
<div class="row">{icon:heart}{icon:send}{icon:save}</div></div>`;

const story = `<div class="s grain story"><div class="bgp ph" style="{bg}">
</div><div class="scrim-t sct"></div><div class="top2"
style="display:flex;justify-content:space-between;align-items:center;
margin-bottom:34px"><span class="k" data-if="kicker">{kicker}</span>
{brand}</div><div class="arch ph" style="{bg}"></div>
<div class="foot"><h1 data-fit>{headline}</h1>
<p class="b" data-fit data-if="body">{body}</p>
<span class="pill" data-if="cta" style="margin-top:30px">{cta}{icon:arrow}
</span></div></div>`;

export const HEARTH: FamilyDef = { id: "hearth", sector: "hospitality",
  look: "warm paper, serif, arched window", latin: "fraunces",
  arabic: "kufi", css,
  boxes: { post: { w: 950, lines: 3, max: 116, min: 52 },
    cover: { w: 900, lines: 3, max: 130, min: 56 },
    inner: { w: 950, lines: 3, max: 104, min: 50 },
    closing: { w: 880, lines: 4, max: 134, min: 54 },
    story: { w: 950, lines: 4, max: 148, min: 58 } },
  html: { post, cover, inner, closing, story } };
