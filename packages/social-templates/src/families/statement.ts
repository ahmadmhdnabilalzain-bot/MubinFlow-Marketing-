// Statement: a conversation. The picture runs full bleed and the
// headline is said in a speech bubble with a tail; the figure comes back
// as a small accent reply. Made for clinics and firms that explain.
import type { FamilyDef } from "../types";

const css = `
.fam-statement{--hw:700;--lh:1.04;--grain:.1}
.fam-statement .s{background:var(--i);color:var(--i)}
.fam-statement .full{position:absolute;inset:0;background-size:cover;
  background-position:center}
.fam-statement .top{position:relative;display:flex;gap:24px;
  justify-content:space-between;align-items:center;padding:56px 56px 0}
.fam-statement .pill{background:var(--g);color:var(--i);padding:14px 28px;
  border-radius:999px;font:800 30px var(--fb)}
.fam-statement .pill .wm{font-size:30px;color:var(--i)}
.fam-statement .k{background:var(--a);color:var(--ai);padding:14px 26px;
  border-radius:999px;font:800 28px var(--fb);letter-spacing:.1em;
  text-transform:uppercase}
.fam-statement .spacer{flex:1}
.fam-statement .reply{position:relative;align-self:flex-end;
  margin:0 64px 34px;background:var(--a);color:var(--ai);
  border-radius:48px 48px 12px 48px;padding:20px 44px;
  font:800 60px/1 var(--fd)}
[dir=rtl] .fam-statement .reply{border-radius:48px 48px 48px 12px}
.fam-statement .bubble{position:relative;margin:0 56px 84px;
  background:var(--g);border-radius:60px;padding:40px 54px}
.fam-statement .bubble::after{content:"";position:absolute;bottom:-30px;
  inset-inline-start:120px;width:64px;height:64px;background:var(--g);
  transform:rotate(45deg);border-radius:0 0 14px 0}
.fam-statement .bubble h1{color:var(--i);letter-spacing:-.02em;
  text-decoration:underline wavy var(--a) 6px;text-underline-offset:16px;
  text-decoration-skip-ink:none}
.fam-statement .zoom{position:absolute;top:150px;inset-inline-end:56px;
  width:290px;height:290px;border-radius:50%;border:12px solid #fff;
  background-size:240%;background-position:50% 40%;filter:none;
  box-shadow:0 20px 44px rgba(0,0,0,.35);z-index:1}
.fam-statement.role-story .zoom{top:330px}
.shape-1x1.fam-statement .zoom{display:none}
.fam-statement .bubble{border-radius:64px 64px 64px 10px}
[dir=rtl] .fam-statement .bubble{border-radius:64px 64px 10px 64px}
.fam-statement .reply{transform:rotate(-4deg);border:6px solid #fff;
  box-shadow:0 14px 30px rgba(0,0,0,.3)}
[dir=rtl] .fam-statement .reply{transform:rotate(4deg)}
.fam-statement .b{font:500 34px/1.4 var(--fb);color:var(--is);margin-top:16px}
.fam-statement .btn{display:inline-flex;gap:14px;align-items:center;
  background:var(--a);color:var(--ai);padding:24px 44px;border-radius:999px;
  font:800 36px var(--fb);margin-top:28px}
.fam-statement .pairchip{position:relative;align-self:flex-start;
  margin:0 56px 22px;color:#fff;font:800 30px var(--fb)}
.fam-statement .end{background:var(--a);color:var(--ai)}
.fam-statement .end .bubble{margin-top:auto}
.fam-statement .handle{font:700 32px var(--fb);color:var(--ai);
  margin:0 56px 70px;position:relative}
.fam-statement .story{padding:0}
.fam-statement .story .top{padding-top:260px}
.fam-statement .story .bubble{margin-bottom:380px}
.fam-statement .scrim-t{display:none}
`;

const photo = `<div class="full" style="{bg}"></div>
<i class="zoom ph" style="{bg}"></i>`;
const top = `<div class="top"><span class="k" data-if="kicker">{kicker}</span>
<span class="pill">{brand}</span></div><div class="spacer"></div>`;
const say = `<span class="reply" data-if="stat">{stat}</span>
<div class="bubble"><h1 data-fit>{headline}</h1><p class="b" data-fit
data-if="body">{body}</p><span class="btn" data-if="cta">{cta}
{icon:arrow}</span></div>`;

const post = `<div class="s grain">${photo}${top}${say}</div>`;
const cover = `<div class="s grain">${photo}${top}<span class="pairchip">
{pair}</span><div class="bubble"><h1 data-fit>{headline}</h1></div></div>`;
const inner = `<div class="s grain">${photo}${top}<span class="pairchip">
{pair}</span>${say}</div>`;
const closing = `<div class="s end grain"><div class="top"><span class="pill">
{brand}</span><span class="k" data-if="kicker" style="background:var(--g);
color:var(--i)">{kicker}</span></div><div class="spacer"></div>
<div class="bubble"><h1 data-fit>{headline}</h1><p class="b" data-fit
data-if="body">{body}</p><span class="btn" data-if="cta">{cta}
{icon:arrow}</span></div><span class="handle" data-if="handle">{handle}
</span></div>`;
const story = `<div class="s story grain">${photo}${top}${say}</div>`;

export const STATEMENT: FamilyDef = { id: "statement",
  sector: "professional", look: "full-bleed picture, speech bubble",
  latin: "bricolage", arabic: "kufi", css,
  boxes: { post: { w: 840, lines: 2, max: 96, min: 50 },
    cover: { w: 840, lines: 3, max: 112, min: 56 },
    inner: { w: 840, lines: 3, max: 96, min: 52 },
    closing: { w: 840, lines: 3, max: 112, min: 58 },
    story: { w: 840, lines: 3, max: 104, min: 54 } },
  html: { post, cover, inner, closing, story } };
