// Deliverables drawn to canvases: post, ad, logo pack, site page, SEO.
const INK = '#10151c'; const PAPER = '#f4f6f8'; const VIR = '#0b6b57';
const MINT = '#4fbfa3'; const G7 = '#3a444f'; const G3 = '#b9c1ca';
const W = 512; const H = 640;

function rr(c, x, y, w, h, r) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
}
function text(c, t, x, y, size, color, weight, rtl) {
  const f = rtl ? '"Plex Arabic","Plex Sans"' : '"Plex Sans"';
  let z = size;
  do { c.font = `${weight || 600} ${z}px ${f}, sans-serif`; z -= 2; }
  while (c.measureText(t).width > W - 80 && z > 14);
  c.fillStyle = color; c.direction = rtl ? 'rtl' : 'ltr';
  c.textAlign = rtl ? 'right' : 'left';
  c.fillText(t, rtl ? W - x : x, y);
}
function base(c, fill) {
  c.fillStyle = fill; rr(c, 0, 0, W, H, 34); c.fill();
}
function post(c, L, rtl) {
  const g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, VIR); g.addColorStop(1, INK);
  base(c, g);
  c.fillStyle = 'rgba(244,246,248,.14)';
  c.beginPath(); c.arc(W * (rtl ? .25 : .75), 190, 150, 0, 7); c.fill();
  text(c, L[0], 40, 70, 28, MINT, 600, rtl);
  text(c, L[1], 40, 360, 62, PAPER, 600, rtl);
  c.fillStyle = PAPER; rr(c, rtl ? W - 200 : 40, 530, 160, 46, 23);
  c.fill();
}
function ad(c, L, rtl) {
  base(c, PAPER);
  text(c, L[0], 40, 70, 28, VIR, 600, rtl);
  text(c, L[1], 40, 140, 44, INK, 600, rtl);
  const hs = [120, 200, 160, 270, 340];
  hs.forEach((h, i) => {
    c.fillStyle = i === 4 ? VIR : MINT;
    c.fillRect(48 + i * 84, 560 - h, 56, h);
  });
}
function logo(c, L, rtl) {
  base(c, PAPER);
  text(c, L[0], 40, 70, 28, VIR, 600, rtl);
  c.fillStyle = VIR; rr(c, 60, 130, 150, 150, 36); c.fill();
  c.fillStyle = PAPER; c.beginPath(); c.arc(135, 205, 40, 0, 7);
  c.fill();
  c.strokeStyle = INK; c.lineWidth = 5;
  c.beginPath(); c.arc(370, 205, 66, 0, 7); c.stroke();
  c.beginPath(); c.arc(370, 205, 46, 0, 7); c.stroke();
  [[60, 340], [100, 430]].forEach(([x, y], i) => {
    c.fillStyle = i ? INK : G7; rr(c, x, y, 300, 150, 16); c.fill();
    c.fillStyle = MINT; c.fillRect(x + 28, y + 36, 70, 8);
    c.fillStyle = G3; c.fillRect(x + 28, y + 70, 160, 6);
  });
}
function site(c, L, rtl) {
  base(c, '#232b35');
  ['#7b8691', '#7b8691', '#7b8691'].forEach((k, i) => {
    c.fillStyle = k; c.beginPath(); c.arc(50 + i * 28, 50, 8, 0, 7);
    c.fill();
  });
  c.fillStyle = INK; rr(c, 30, 90, W - 60, 500, 18); c.fill();
  c.fillStyle = PAPER; c.fillRect(60, 130, 260, 22);
  c.fillRect(60, 166, 200, 22);
  c.fillStyle = MINT; rr(c, 60, 214, 120, 38, 19); c.fill();
  const g = c.createLinearGradient(60, 290, W - 60, 440);
  g.addColorStop(0, VIR); g.addColorStop(1, MINT);
  c.fillStyle = g; rr(c, 60, 290, W - 120, 150, 14); c.fill();
  c.fillStyle = G7;
  for (let i = 0; i < 3; i++) rr(c, 60 + i * 130, 470, 112, 84, 10), c.fill();
  text(c, L[0], 40, 622, 22, G3, 600, rtl);
}
function seo(c, L, rtl) {
  base(c, PAPER);
  text(c, L[0], 40, 90, 46, INK, 600, rtl);
  c.strokeStyle = VIR; c.lineWidth = 7; c.beginPath();
  [[50, 470], [150, 420], [240, 440], [330, 320], [450, 200]]
    .forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
  c.fillStyle = MINT; c.beginPath(); c.arc(450, 200, 14, 0, 7); c.fill();
  ['SEO', 'GEO'].forEach((t, i) => {
    c.fillStyle = i ? INK : VIR; rr(c, 50 + i * 130, 520, 110, 48, 24);
    c.fill(); text(c, t, 50 + i * 130 + 30, 553, 24, PAPER, 600, false);
  });
}
export const ART = [post, ad, logo, site, seo];
export const LABELS = [[0, 1], [2, 3], [4], [5], [6]];
export { W, H };
