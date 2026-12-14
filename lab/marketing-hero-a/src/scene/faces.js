// The printed faces of the five pieces, drawn once on 2D canvases.
import { C, makeCtx, text, rrect, bar, circle, grad, mx } from './draw.js';

export function postFace(t, rtl) {
  const c = makeCtx(960, 1152);
  const { g } = c;
  g.fillStyle = C.paper; g.fillRect(0, 0, c.w, c.h);
  circle(c, mx(c, rtl, 86), 86, 36, C.ink);
  circle(c, mx(c, rtl, 86), 86, 36, null, C.virD, 5);
  bar(c, rtl, 146, 66, 260, 18, C.g700);
  bar(c, rtl, 146, 96, 160, 14, C.g300);
  const x0 = 48, y0 = 150, w = c.w - 96, h = 760;
  rrect(c, x0, y0, w, h, 28, grad(c, 0, y0, w, y0 + h,
    [[0, C.ink3], [1, C.vir]]));
  g.save(); g.beginPath(); g.roundRect(x0, y0, w, h, 28); g.clip();
  circle(c, mx(c, rtl, 640), 360, 150, C.virD);
  circle(c, mx(c, rtl, 640), 360, 230, null, 'rgba(79,191,163,.45)', 3);
  circle(c, mx(c, rtl, 640), 360, 330, null, 'rgba(79,191,163,.25)', 3);
  g.fillStyle = 'rgba(16,21,28,.55)';
  g.fillRect(x0, y0 + h - 250, w, 250);
  g.restore();
  text(c, rtl, t.post, 96, y0 + h - 118, { size: 84, color: C.paper });
  text(c, rtl, t.postSub, 96, y0 + h - 50,
    { size: 40, weight: 400, color: C.virD });
  circle(c, mx(c, rtl, 78), 990, 20, null, C.ink, 5);
  circle(c, mx(c, rtl, 150), 990, 20, null, C.ink, 5);
  bar(c, rtl, 48, 1050, 700, 18, C.g300);
  bar(c, rtl, 48, 1086, 420, 18, C.g100);
  return c.cv;
}

export function adFace(t, rtl) {
  const c = makeCtx(1408, 800);
  const { g } = c;
  g.fillStyle = grad(c, 0, 0, c.w, c.h, [[0, '#0d1218'], [1, '#0f3d33']]);
  g.fillRect(0, 0, c.w, c.h);
  circle(c, mx(c, rtl, 1180), 200, 280, 'rgba(79,191,163,.14)');
  circle(c, mx(c, rtl, 1180), 200, 170, 'rgba(79,191,163,.22)');
  text(c, rtl, t.ad, 80, 230, { size: 110, color: C.paper });
  rrect(c, mx(c, rtl, 80, 340), 290, 340, 84, 42, C.paper);
  text(c, rtl, t.adCta, 80 + 170, 346,
    { size: 40, color: C.ink, align: 'center' });
  const bx = mx(c, rtl, 80, 560);
  rrect(c, bx, 470, 560, 96, 30, 'rgba(244,246,248,.12)');
  text(c, rtl, t.adC1, 112, 531, { size: 38, weight: 400, color: C.g100 });
  const rx = mx(c, rtl, 80 + 200, 560);
  rrect(c, rx, 590, 560, 96, 30, C.virD);
  text(c, rtl, t.adC2, 312, 651, { size: 38, weight: 600, color: C.ink });
  return c.cv;
}

export function searchFace(t, rtl) {
  const c = makeCtx(1344, 864);
  const { g } = c;
  g.fillStyle = C.paper; g.fillRect(0, 0, c.w, c.h);
  rrect(c, 56, 48, c.w - 112, 96, 48, C.g100);
  circle(c, mx(c, rtl, 120), 96, 20, null, C.g700, 6);
  text(c, rtl, t.q, 170, 110, { size: 42, weight: 400, color: C.ink });
  rrect(c, 56, 180, c.w - 112, 250, 28, 'rgba(11,107,87,.09)', C.vir, 3);
  circle(c, mx(c, rtl, 120), 240, 22, C.vir);
  text(c, rtl, t.ai, 160, 252, { size: 34, color: C.vir });
  bar(c, rtl, 96, 290, 1060, 20, C.g500);
  bar(c, rtl, 96, 334, 980, 20, C.g300);
  bar(c, rtl, 96, 378, 640, 20, C.g300);
  text(c, rtl, t.r1, 60, 500, { size: 46, color: C.vir });
  bar(c, rtl, 60, 530, 520, 14, C.g300);
  bar(c, rtl, 60, 566, 1100, 16, C.g100);
  text(c, rtl, t.r2, 60, 660, { size: 42, weight: 400, color: C.g700 });
  bar(c, rtl, 60, 690, 900, 14, C.g100);
  text(c, rtl, t.r3, 60, 790, { size: 42, weight: 400, color: C.g700 });
  return c.cv;
}

export function cardFace(t, rtl) {
  const c = makeCtx(1088, 640);
  const { g } = c;
  g.fillStyle = grad(c, 0, 0, c.w, c.h, [[0, '#18212c'], [1, '#0f151c']]);
  g.fillRect(0, 0, c.w, c.h);
  const cx = mx(c, rtl, 150);
  circle(c, cx, 190, 70, C.virD);
  g.fillStyle = C.ink; g.beginPath();
  g.arc(cx + (rtl ? -22 : 22), 190, 52, 0, Math.PI * 2); g.fill();
  circle(c, cx, 190, 100, null, 'rgba(79,191,163,.4)', 3);
  text(c, rtl, t.card, 100, 440, { size: 72, color: C.paper });
  text(c, rtl, t.cardSub, 100, 506,
    { size: 38, weight: 400, color: C.g300 });
  bar(c, rtl, 100, 560, 220, 6, C.virD);
  return c.cv;
}

export function webFace(t, rtl) {
  const c = makeCtx(1600, 992);
  const { g } = c;
  g.fillStyle = '#0d1218'; g.fillRect(0, 0, c.w, c.h);
  g.fillStyle = C.ink2; g.fillRect(0, 0, c.w, 84);
  [0, 1, 2].forEach((i) => circle(c, mx(c, rtl, 54 + i * 40), 42, 11, C.g700));
  rrect(c, 300, 20, c.w - 600, 44, 22, C.ink3);
  g.fillStyle = grad(c, 0, 84, c.w, 560, [[0, '#13202a'], [1, '#0d4a3d']]);
  g.fillRect(0, 84, c.w, 480);
  text(c, rtl, t.web, 90, 170, { size: 34, weight: 400, color: C.virD });
  text(c, rtl, t.webH, 90, 300, { size: 108, color: C.paper });
  rrect(c, mx(c, rtl, 90, 300), 360, 300, 80, 40, C.virD);
  [0, 1, 2].forEach((i) => {
    const x = 90 + i * 480;
    rrect(c, mx(c, rtl, x, 440), 620, 440, 290, 24, C.ink3);
    circle(c, mx(c, rtl, x + 60), 690, 26, C.vir);
    bar(c, rtl, x + 30, 760, 300, 16, C.g500);
    bar(c, rtl, x + 30, 800, 220, 12, C.g700);
  });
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
