// Keepsake: a photograph kept like a card on warm paper. A rounded card
// with a soft shadow holds the picture; the caption sits under it, the
// way a printed keepsake or a boxed card carries its line.
import type { FamilyDef } from "../types";

const css = `
.fam-keepsake{--hw:560;--lh:1.1;--grain:.2}
.fam-keepsake .s{background:var(--g)}
.fam-keepsake .k{font:700 27px/1 var(--fb);letter-spacing:.2em;
  text-transform:uppercase;color:var(--as)}
.fam-keepsake .wm{font-weight:600;font-size:36px;font-style:italic}
.fam-keepsake .top{display:flex;justify-content:space-between;
  align-items:center;gap:24px;padding:54px 64px 0}
.fam-keepsake h1{font-variation-settings:"SOFT" 100,"opsz" 100}
.fam-keepsake .card{flex:1;min-height:0;margin:34px 64px 0;
  background:var(--gs);border-radius:38px;padding:26px 26px 0;
  display:flex;flex-direction:column;
  box-shadow:0 34px 70px -18px rgba(30,20,10,.34),
  0 4px 14px rgba(30,20,10,.12)}
.fam-keepsake .card .ph{flex:1;min-height:0;border-radius:24px}
.fam-keepsake .cap{padding:30px 18px 36px}
.fam-keepsake .cap .b{font-size:32px;line-height:1.42;color:var(--is);
  margin-top:14px}
.fam-keepsake .tape{position:absolute;top:-14px;inset-inline-start:50%;
  width:150px;height:38px;background:var(--a);opacity:.85;
  transform:translateX(-50%) rotate(-2deg);border-radius:4px;z-index:2}
.fam-keepsake .card{position:relative}
.fam-keepsake .row{display:flex;justify-content:space-between;
  align-items:center;gap:20px;padding:26px 64px 54px}
.fam-keepsake .pill{display:inline-flex;gap:14px;align-items:center;
  background:var(--a);color:var(--ai);padding:20px 40px;
  border-radius:999px;font:700 32px var(--fb)}
.fam-keepsake .num{display:inline-flex;align-items:center;
  justify-content:center;width:84px;height:84px;border-radius:50%;
  background:var(--a);color:var(--ai);font:600 38px var(--fd);
  margin-bottom:16px}
.fam-keepsake .swipe{display:inline-flex;gap:10px;align-items:center;
  font:700 27px var(--fb);letter-spacing:.2em;color:var(--as);
  margin-top:16px}
.fam-keepsake .swipe .ic{font-size:30px}
.fam-keepsake .end{align-items:center;justify-content:center;
  padding:90px 64px}
.fam-keepsake .note{background:var(--gs);border-radius:38px;
  padding:80px 64px;text-align:center;display:flex;
  flex-direction:column;align-items:center;gap:28px;
  box-shadow:0 34px 70px -18px rgba(30,20,10,.34);width:100%}
.fam-keepsake .note .b{font-size:32px;color:var(--is)}
.fam-keepsake .handle{font:600 30px var(--fb);color:var(--as)}
.fam-keepsake .story{padding:250px 0 340px}
.fam-keepsake .story .top{padding-top:0}
.fam-keepsake .story .card{margin-top:30px}
.fam-keepsake .story .cap{padding-bottom:30px}
`;

const post = `<div class="s grain">
<div class="top"><span class="k" data-if="kicker">{kicker}</span>{brand}</div>
<div class="card"><i class="tape"></i><div class="ph" style="{bg}"></div>
<div class="cap"><h1 data-fit>{headline}</h1>
<p class="b" data-fit data-if="body">{body}</p></div></div>
<div class="row"><span class="handle" data-if="handle">{handle}</span>
<span class="pill" data-if="cta">{cta}{icon:arrow}</span></div></div>`;

const cover = `<div class="s grain">
<div class="top"><span class="k" data-if="kicker">{kicker}</span>{brand}</div>
<div class="card"><i class="tape"></i><div class="ph" style="{bg}"></div>
<div class="cap"><h1 data-fit>{headline}</h1>
<span class="swipe">{icon:swipe}{total}</span></div></div>
<div class="row"></div></div>`;

const inner = `<div class="s grain">
<div class="top"><span class="k" data-if="kicker">{kicker}</span>{brand}</div>
<div class="card"><div class="ph" style="{bg}"></div>
<div class="cap"><span class="num">{n}</span><h1 data-fit>{headline}</h1>
<p class="b" data-fit data-if="body">{body}</p></div></div>
<div class="row"></div></div>`;

const closing = `<div class="s grain end"><div class="note">{brand}
<span class="k" data-if="kicker">{kicker}</span>
<h1 data-fit>{headline}</h1><p class="b" data-fit data-if="body">{body}</p>
<span class="pill" data-if="cta">{cta}{icon:arrow}</span>
<span class="handle" data-if="handle">{handle}</span></div></div>`;

const story = `<div class="s grain story">
<div class="top"><span class="k" data-if="kicker">{kicker}</span>{brand}</div>
<div class="card"><i class="tape"></i><div class="ph" style="{bg}"></div>
<div class="cap"><h1 data-fit>{headline}</h1>
<p class="b" data-fit data-if="body">{body}</p></div></div>
<div class="row"><span class="handle" data-if="handle">{handle}</span>
<span class="pill" data-if="cta">{cta}{icon:arrow}</span></div></div>`;

export const KEEPSAKE: FamilyDef = { id: "keepsake", sector: "retail",
  look: "photo card on warm paper, soft shadow, caption block",
  latin: "fraunces", arabic: "kufi", css,
  boxes: { post: { w: 840, lines: 2, max: 76, min: 44 },
    cover: { w: 840, lines: 3, max: 92, min: 48 },
    inner: { w: 840, lines: 2, max: 70, min: 42 },
    closing: { w: 840, lines: 4, max: 108, min: 50 },
    story: { w: 900, lines: 3, max: 92, min: 48 } },
  html: { post, cover, inner, closing, story } };
