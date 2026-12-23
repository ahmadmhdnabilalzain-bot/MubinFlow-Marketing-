// The style of a reflowed post and the check that no copy spills. The
// layout is fluid: the same pieces for every shape, the sizes read from
// custom properties the page sets from the shape and the brand.

/** One layout for every shape. Wide shapes put the words beside the
 * picture, the rest put them under it; the grid order flips by itself
 * in Arabic because the page is set right to left. */
export const REFLOW_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:var(--w);height:var(--h);overflow:hidden;
  background:var(--g);color:var(--i)}
body{font-family:var(--fb);-webkit-font-smoothing:antialiased}
.s{position:absolute;inset:0;display:grid;overflow:hidden;
  grid-template-columns:var(--cols);grid-template-rows:var(--rows)}
.pic{background-size:cover;background-position:var(--focus);
  background-repeat:no-repeat;min-width:0;min-height:0}
.txt{display:flex;flex-direction:column;justify-content:center;
  gap:var(--gap);padding:var(--pad);overflow:hidden;min-width:0;
  min-height:0;background:var(--g);border-block-start:var(--rule)}
h1{font-family:var(--fd);font-size:var(--hs);font-weight:700;
  line-height:1.08;text-wrap:balance}
[dir=rtl] h1{line-height:1.3;padding-block:.1em}
.k{font-size:28px;font-weight:700;color:var(--as);line-height:1.3}
.b{font-size:30px;line-height:1.4;color:var(--is);text-wrap:pretty}
[dir=rtl] .b{line-height:1.7}
[dir=rtl] *{letter-spacing:0!important;text-transform:none!important}
.act{display:flex;flex-wrap:wrap;align-items:center;gap:20px 28px}
.st{font-family:var(--fd);font-size:44px;font-weight:800;color:var(--as);
  line-height:1.2}
.cta{display:inline-flex;align-items:center;font-weight:700;
  font-size:30px;line-height:1.2;padding:12px 28px;border-radius:999px;
  background:var(--a);color:var(--ai)}
.wm{font-family:var(--fd);font-weight:800;font-size:30px;line-height:1.2}
.logo{display:inline-flex;height:48px;align-items:center}
.logo svg{height:100%;width:auto}
.hd{display:flex;align-items:center;gap:16px}
.hd:empty{display:none}
`;

/** How far the words stand past the text panel's padded box, in px:
 * above zero, they spill. Measured on the words, because a centred
 * column that is too tall overflows both ends and scrollHeight hides
 * the top. */
const USED_OVER = `(() => {
  const t = document.querySelector(".txt");
  if (!t || !t.firstElementChild) return 0;
  const p = parseFloat(getComputedStyle(t).paddingTop);
  const a = t.firstElementChild.getBoundingClientRect();
  const z = t.lastElementChild.getBoundingClientRect();
  return (z.bottom - a.top) - (t.clientHeight - 2 * p);
})()`;

/** What must hold in every reflowed post: text stays 24 px inside the
 * edge, no two text blocks overlap, nothing is set under 26 px (body
 * copy under 30), every word is on top, and the text panel holds all
 * its words. Returns what failed, by selector. */
export const REFLOW_AUDIT = `(() => {
  const out = [], M = 24;
  const W = innerWidth, H = document.documentElement.clientHeight;
  const name = (e) => e.tagName.toLowerCase() + (e.className ?
    "." + String(e.className).split(" ")[0] : "");
  const leaves = [...document.querySelectorAll(".s *")].filter((e) =>
    !e.closest("svg") && e.textContent && e.textContent.trim() &&
    !e.children.length);
  for (const e of leaves) {
    const r = e.getBoundingClientRect();
    if (!r.width) continue;
    if (r.left < M || r.right > W - M || r.top < M || r.bottom > H - M) {
      out.push(name(e) + " leaves the slide");
    }
    const t = document.elementFromPoint(Math.min(W - 1, Math.max(0,
      (r.left + r.right) / 2)), Math.min(H - 1, Math.max(0,
      (r.top + r.bottom) / 2)));
    if (t && !e.contains(t)) out.push(name(e) + " is hidden under " + name(t));
    const fs = parseFloat(getComputedStyle(e).fontSize);
    if (fs < 26) out.push(name(e) + " is set at " + Math.round(fs) + " px");
    if (e.classList.contains("b") && fs < 30) {
      out.push(name(e) + " (body) is set at " + Math.round(fs) + " px");
    }
  }
  for (let i = 0; i < leaves.length; i++) for (let j = i + 1;
    j < leaves.length; j++) {
    const a = leaves[i].getBoundingClientRect();
    const b = leaves[j].getBoundingClientRect();
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if (w > 6 && h > 6) {
      out.push(name(leaves[i]) + " overlaps " + name(leaves[j]));
    }
  }
  const over = ${USED_OVER};
  if (over > 0) out.push("txt spills by " + Math.round(over) + " px");
  for (const e of document.querySelectorAll(".txt *")) {
    if (e.scrollWidth > e.clientWidth + 2 && e.clientWidth) {
      out.push(name(e) + " is wider than its box");
    }
  }
  return out;
})()`;

/** Runs in the page before the picture is taken: the headline steps
 * down 2 px at a time to its floor of 36, then a stacked layout gives
 * the words the picture's height, 16 px at a time, to a quarter of the
 * slide. What still spills is left for the audit to name. */
export const REFLOW_FIT = `(() => {
  const root = document.documentElement.style;
  const cs = getComputedStyle(document.documentElement);
  let hs = parseFloat(cs.getPropertyValue("--hs"));
  let pic = Number(document.body.dataset.pic || 0);
  const floor = Math.round(document.documentElement.clientHeight * 0.26);
  const over = () => ${USED_OVER};
  while (over() > 0) {
    if (hs > 36) { hs -= 2; root.setProperty("--hs", hs + "px"); }
    else if (pic > floor) {
      pic -= 16; root.setProperty("--rows", pic + "px 1fr");
    } else break;
  }
  return { hs, pic };
})()`;
