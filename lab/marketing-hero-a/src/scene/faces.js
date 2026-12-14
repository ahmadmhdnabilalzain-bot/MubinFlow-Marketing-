// The printed faces of the five pieces: a made-up UAE coffee business.
import { C, makeCtx, text, rrect, bar, circle, grad, mx, lines, exTag }
  from './draw.js';

export function postFace(t, rtl) {
  const c = makeCtx(960, 1152);
  const { g } = c;
  g.fillStyle = C.paper; g.fillRect(0, 0, c.w, c.h);
  circle(c, mx(c, rtl, 86), 86, 38, C.ink);
  circle(c, mx(c, rtl, 86), 86, 38, null, C.virD, 5);
  text(c, rtl, t.brand, 146, 98, { size: 40, color: C.ink });
  exTag(c, rtl, t.ex, 48, 1060);
  const x0 = 48; const y0 = 150; const w = c.w - 96; const h = 780;
  rrect(c, x0, y0, w, h, 28, grad(c, 0, y0, w, y0 + h,
    [[0, C.ink3], [1, C.vir]]));
  g.save(); g.beginPath(); g.roundRect(x0, y0, w, h, 28); g.clip();
  const cx = mx(c, rtl, 600);
  circle(c, cx, 420, 230, 'rgba(244,246,248,.12)');
  rrect(c, cx - 105, 330, 210, 250, 30, C.paper);
  rrect(c, cx - 125, 300, 250, 70, 24, C.virD);
  g.fillStyle = C.ink; g.fillRect(cx - 105, 440, 210, 28);
  g.fillStyle = 'rgba(16,21,28,.6)'; g.fillRect(x0, y0 + h - 270, w, 270);
  g.restore();
  lines(c, rtl, t.post, 90, y0 + h - 196, 88, { size: 84, color: C.paper });
  text(c, rtl, t.postSub, 90, y0 + h - 34,
    { size: 40, weight: 400, color: C.virD });
  circle(c, mx(c, rtl, 78), 990, 20, null, C.ink, 5);
  circle(c, mx(c, rtl, 150), 990, 20, null, C.ink, 5);
  return c.cv;
}

export function adFace(t, rtl) {
  const c = makeCtx(1408, 800);
  const { g } = c;
  g.fillStyle = grad(c, 0, 0, c.w, c.h, [[0, '#0d1218'], [1, '#0f3d33']]);
  g.fillRect(0, 0, c.w, c.h);
  circle(c, mx(c, rtl, 1160), 230, 250, 'rgba(79,191,163,.16)');
  rrect(c, mx(c, rtl, 1060, 200), 110, 200, 260, 40, C.paper);
  rrect(c, mx(c, rtl, 1040, 240), 90, 240, 60, 22, C.virD);
  text(c, rtl, t.brand, 80, 120, { size: 40, weight: 400, color: C.virD });
  lines(c, rtl, t.ad, 80, 230, 112, { size: 100, color: C.paper });
  rrect(c, mx(c, rtl, 80, 340), 380, 340, 84, 42, C.paper);
  text(c, rtl, t.adCta, mx(c, rtl, 80, 340) + 170, 436,
    { size: 42, color: C.ink, align: 'center' });
  rrect(c, mx(c, rtl, 80, 620), 520, 620, 96, 30, 'rgba(244,246,248,.14)');
  text(c, rtl, t.adC1, 112, 582, { size: 38, weight: 400, color: C.g100 });
  rrect(c, mx(c, rtl, 280, 620), 640, 620, 96, 30, C.virD);
  text(c, rtl, t.adC2, 312, 702, { size: 38, color: C.ink });
  exTag(c, rtl, t.ex, 1180, 36, true);
  return c.cv;
}

export function searchFace(t, rtl) {
  const c = makeCtx(1344, 864);
  const { g } = c;
  g.fillStyle = C.paper; g.fillRect(0, 0, c.w, c.h);
  rrect(c, 56, 40, c.w - 112, 92, 46, C.g100);
  circle(c, mx(c, rtl, 120), 86, 20, null, C.g700, 6);
  text(c, rtl, t.q, 170, 100, { size: 44, weight: 400, color: C.ink });
  rrect(c, 56, 160, c.w - 112, 190, 28, 'rgba(11,107,87,.09)', C.vir, 3);
  circle(c, mx(c, rtl, 116), 214, 18, C.vir);
  text(c, rtl, t.ai, 150, 226, { size: 32, color: C.vir });
  text(c, rtl, t.aiT1, 96, 282, { size: 40, weight: 400, color: C.ink });
  text(c, rtl, t.aiT2, 96, 330, { size: 40, weight: 400, color: C.ink });
  text(c, rtl, t.r1, 60, 440, { size: 46, color: C.vir });
  text(c, rtl, t.r1u, 60, 484, { size: 30, weight: 400, color: C.g700 });
  text(c, rtl, t.r1d, 60, 534, { size: 34, weight: 400, color: C.ink });
  text(c, rtl, t.r2, 60, 640, { size: 40, weight: 400, color: C.g700 });
  bar(c, rtl, 60, 672, 900, 14, C.g100);
  text(c, rtl, t.r3, 60, 770, { size: 40, weight: 400, color: C.g700 });
  exTag(c, rtl, t.ex, 1130, 812);
  return c.cv;
}

export function cardFace(t, rtl) {
  const c = makeCtx(1088, 640);
  const { g } = c;
  g.fillStyle = grad(c, 0, 0, c.w, c.h, [[0, '#18212c'], [1, '#0f151c']]);
  g.fillRect(0, 0, c.w, c.h);
  const cx = mx(c, rtl, 150);
  circle(c, cx, 190, 70, C.virD);
  g.fillStyle = '#131a22'; g.beginPath();
  g.arc(cx + (rtl ? -22 : 22), 190, 52, 0, Math.PI * 2); g.fill();
  circle(c, cx, 190, 100, null, 'rgba(79,191,163,.4)', 3);
  text(c, rtl, t.card, 100, 410, { size: 80, color: C.paper });
  text(c, rtl, t.cardSub, 100, 470, { size: 38, weight: 400, color: C.g300 });
  text(c, rtl, t.cardUrl, 100, 530, { size: 36, weight: 400, color: C.virD });
  bar(c, rtl, 100, 580, 220, 6, C.virD);
  exTag(c, rtl, t.ex, 860, 40, true);
  return c.cv;
}

export function webFace(t, rtl) {
  const c = makeCtx(1600, 992);
  const { g } = c;
  g.fillStyle = '#0d1218'; g.fillRect(0, 0, c.w, c.h);
  g.fillStyle = C.ink2; g.fillRect(0, 0, c.w, 84);
  [0, 1, 2].forEach((i) => circle(c, mx(c, rtl, 54 + i * 40), 42, 11, C.g700));
  rrect(c, 300, 20, c.w - 600, 44, 22, C.ink3);
  text(c, rtl, t.web, 330, 52, { size: 26, weight: 400, color: C.g300 });
  g.fillStyle = grad(c, 0, 84, c.w, 560, [[0, '#13202a'], [1, '#0d4a3d']]);
  g.fillRect(0, 84, c.w, 480);
  text(c, rtl, t.brand, 90, 170, { size: 38, weight: 400, color: C.virD });
  lines(c, rtl, t.webH, 90, 300, 116, { size: 108, color: C.paper });
  rrect(c, mx(c, rtl, 90, 320), 440, 320, 80, 40, C.virD);
  text(c, rtl, t.webCta, mx(c, rtl, 90, 320) + 160, 492,
    { size: 38, color: C.ink, align: 'center' });
  t.webC.forEach((k, i) => {
    const x = 90 + i * 480;
    rrect(c, mx(c, rtl, x, 440), 620, 440, 290, 24, C.ink3);
    circle(c, mx(c, rtl, x + 60), 690, 26, C.vir);
    text(c, rtl, k, x + 30, 800, { size: 46, color: C.paper });
    bar(c, rtl, x + 30, 836, 300, 14, C.g500);
  });
  exTag(c, rtl, t.ex, 1420, 900, true);
  return c.cv;
}

// A round company stamp imprint, ink on transparent.
export function stampImprint() {
  const c = makeCtx(512, 512);
  const { g } = c;
  circle(c, 256, 256, 236, null, 'rgba(244,246,248,.85)', 10);
  circle(c, 256, 256, 206, null, 'rgba(244,246,248,.85)', 4);
  circle(c, 256, 256, 70, null, 'rgba(244,246,248,.85)', 8);
  g.fillStyle = 'rgba(244,246,248,.85)';
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    g.beginPath();
    g.arc(256 + Math.cos(a) * 150, 256 + Math.sin(a) * 150, 9, 0, 7);
    g.fill();
  }
  return c.cv;
}

// The approve mark that the press leaves behind.
export function markFace(label, rtl, dark) {
  const c = makeCtx(512, 512);
  const { g } = c;
  const col = dark ? C.virD : C.vir;
  circle(c, 256, 256, 238, null, col, 14);
  circle(c, 256, 256, 206, null, col, 5);
  g.strokeStyle = col; g.lineWidth = 26; g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath(); g.moveTo(180, 205); g.lineTo(236, 262);
  g.lineTo(336, 138); g.stroke();
  g.fillStyle = col; g.fillRect(96, 300, 320, 6);
  text(c, rtl, label, 256, 378, { size: 58, color: col, align: 'center' });
  g.fillRect(96, 410, 320, 6);
  return c.cv;
}

// A paper note on the desk: what the piece is and what it costs.
export function labelFace(tag, ex, rtl) {
  const c = makeCtx(832, 352);
  const { g } = c;
  g.fillStyle = C.paper; g.fillRect(0, 0, c.w, c.h);
  g.fillStyle = C.virD; g.fillRect(0, 0, c.w, 10);
  const [what, price] = tag.split('|');
  exTag(c, rtl, ex, 40, 40);
  text(c, rtl, what, 40, 170, { size: 46, color: C.ink });
  text(c, rtl, price, 40, 250, { size: 42, weight: 400, color: C.vir });
  return c.cv;
}
