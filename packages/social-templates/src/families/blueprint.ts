// Blueprint: a dark sheet with hairline rules, the picture in its
// plate and a spec table for the figures. Made for builders, fit-out
// firms and developers.
import type { FamilyDef } from "../types";

const css = `
.fam-blueprint{--hw:700;--lh:1.04;--grain:.05}
.fam-blueprint .s{background-color:var(--i);color:var(--g);padding:56px}
.fam-blueprint h1{letter-spacing:-.02em;text-transform:uppercase}
.fam-blueprint .mono{font:500 28px var(--fb);letter-spacing:.14em;
  text-transform:uppercase;font-variant-numeric:tabular-nums}
.fam-blueprint .k{color:var(--a)}
.fam-blueprint .wm{color:var(--g);font-size:30px;letter-spacing:.02em}
.fam-blueprint .head{display:flex;justify-content:space-between;
  align-items:center;border-bottom:2px solid var(--g);padding-bottom:18px}
.fam-blueprint .marks{position:relative;flex:1;margin:34px 26px;min-height:0}
.fam-blueprint .marks .ph{position:absolute;inset:0}
.fam-blueprint .dim{position:absolute;left:0;right:0;bottom:-58px;
  display:flex;align-items:center;gap:12px;color:var(--a)}
.fam-blueprint .spec{display:grid;grid-template-columns:1fr auto;
  gap:0 30px;border-top:2px solid var(--g);margin-top:84px}
.fam-blueprint .spec div{padding:14px 0;border-bottom:1px solid
  rgba(255,255,255,.35)}
.fam-blueprint .b{font:400 33px/1.45 var(--fb);opacity:.85;margin-top:14px}
.fam-blueprint .stat{font:700 90px/1 var(--fd);color:var(--a)}
.fam-blueprint .cvr .full{position:absolute;inset:0;background-size:cover;
  background-position:center}
.fam-blueprint .cvr .head,.fam-blueprint .cvr h1{position:relative}
.fam-blueprint .cv .marks{margin:44px 26px 70px}
.fam-blueprint .btn{border:3px solid var(--a);color:var(--a);
  padding:22px 40px;font:700 30px var(--fb);letter-spacing:.1em;
  text-transform:uppercase;display:inline-flex;gap:14px;
  align-self:flex-start;margin-top:30px}
.fam-blueprint .end{background-color:var(--a);color:var(--ai);
  justify-content:center;gap:26px}
.fam-blueprint .end .wm,.fam-blueprint .end .k,.fam-blueprint .end .b{
  color:var(--ai)}
.fam-blueprint .end .btn{border-color:var(--ai);color:var(--ai)}
.fam-blueprint .end .head{border-color:var(--ai)}
.fam-blueprint .story{padding:250px 56px 340px}
`;

const head = `<div class="head"><span class="mono k" data-if="kicker">
{kicker}</span>{brand}<span class="mono">{pair}</span></div>`;
const marks = `<div class="marks"><div class="ph"
style="{bg}"></div><span class="dim mono">{stat}</span></div>`;

const post = `<div class="s">${head}${marks}<h1 data-fit style="margin-top:
60px">{headline}</h1><p class="b" data-fit data-if="body">{body}</p></div>`;

const cover = `<div class="s cvr"><div class="full" style="{bg}"></div>
<div class="scrim-b"></div>${head}<div style="margin-top:auto;
position:relative"><h1 data-fit>
{headline}</h1><span class="mono k">{icon:swipe}</span></div></div>`;

const inner = `<div class="s">${head}<h1 data-fit style="margin-top:44px">
{headline}</h1><p class="b" data-fit data-if="body">{body}</p>
${marks.replace('class="dim mono"',
  'class="dim mono" hidden').replace("<div class=\"marks\"",
  "<div class=\"marks\" style=\"margin-top:60px\"")}</div>`;

const closing = `<div class="s end">${head}<h1 data-fit>{headline}</h1>
<p class="b" data-fit data-if="body">{body}</p><span class="btn"
data-if="cta">{cta}{icon:arrow}</span><span class="mono" data-if="handle">
{handle}</span></div>`;

const story = `<div class="s story">${head}${marks}<h1 data-fit style="
margin-top:56px">{headline}</h1><p class="b" data-fit data-if="body">{body}
</p><span class="btn" data-if="cta">{cta}{icon:arrow}</span></div>`;

export const BLUEPRINT: FamilyDef = { id: "blueprint",
  sector: "property", look: "dark sheet, hairline rules, spec table",
  latin: "roboto", arabic: "kufi", em: 0.62, css,
  boxes: { post: { w: 950, lines: 2, max: 104, min: 48 },
    cover: { w: 950, lines: 3, max: 116, min: 50 },
    inner: { w: 950, lines: 3, max: 110, min: 50 },
    closing: { w: 950, lines: 4, max: 156, min: 58 },
    story: { w: 950, lines: 3, max: 110, min: 50 } },
  html: { post, cover, inner, closing, story } };
