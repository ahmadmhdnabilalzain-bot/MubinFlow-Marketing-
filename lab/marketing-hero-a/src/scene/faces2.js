// Faces of the work samples that sit beside each main piece.
import { C, makeCtx, text, rrect, bar, circle, grad, mx, lines, exTag }
  from './draw.js';

export function slideFace(t, rtl, n) {
  const c = makeCtx(768, 920);
  const { g } = c;
  g.fillStyle = n === 2 ? C.ink3 : C.paper; g.fillRect(0, 0, c.w, c.h);
  const fg = n === 2 ? C.paper : C.ink;
  circle(c, mx(c, rtl, 520), 300, 190, n === 2 ? C.vir : C.virD);
  circle(c, mx(c, rtl, 520), 300, 120, null, fg, 4);
  text(c, rtl, `${n} / 3`, 56, 90, { size: 44, color: C.g500 });
  lines(c, rtl, n === 2 ? t.postSub : t.brand, 56, 690, 84,
    { size: 72, color: fg });
  exTag(c, rtl, t.ex, 56, 800, n === 2);
  return c.cv;
}

export function chatFace(t, rtl) {
  const c = makeCtx(640, 1280);
  const { g } = c;
  g.fillStyle = '#0d1218'; g.fillRect(0, 0, c.w, c.h);
  rrect(c, 0, 0, c.w, 130, 0, C.ink2);
  circle(c, mx(c, rtl, 70), 66, 30, C.virD);
  text(c, rtl, t.brand, 120, 78, { size: 34, color: C.g100 });
  exTag(c, rtl, t.ex, 40, 1180, true);
  const row = (y, str, mine) => {
    const w = 440;
    const x = mine ? 640 - 40 - w : 40;
    rrect(c, mx(c, rtl, rtl ? 640 - x - w : x, w), y, w, 110, 28,
      mine ? C.virD : 'rgba(244,246,248,.12)');
    text(c, rtl, str, (rtl ? 640 - x - w : x) + 28, y + 66,
      { size: 32, weight: 400, color: mine ? C.ink : C.g100 });
  };
  row(190, t.adC1, false); row(340, t.adC2, true);
  row(490, t.adC1, false); row(640, t.adC2, true);
  return c.cv;
}

export function letterFace(t, rtl) {
  const c = makeCtx(640, 900);
  const { g } = c;
  g.fillStyle = C.paper; g.fillRect(0, 0, c.w, c.h);
  circle(c, mx(c, rtl, 90), 100, 40, C.ink);
  circle(c, mx(c, rtl, 104), 100, 30, C.virD);
  text(c, rtl, t.card, 150, 112, { size: 40, color: C.ink });
  text(c, rtl, t.cardUrl, 50, 230, { size: 30, weight: 400, color: C.vir });
  g.fillStyle = C.virD; g.fillRect(50, 190, c.w - 100, 5);
  text(c, rtl, t.aiT1, 50, 300, { size: 32, weight: 400, color: C.ink });
  text(c, rtl, t.aiT2, 50, 346, { size: 32, weight: 400, color: C.ink });
  for (let i = 0; i < 6; i++) bar(c, rtl, 50, 420 + i * 44,
    540 - (i % 3) * 90, 14, C.g300);
  exTag(c, rtl, t.ex, 50, 800);
  return c.cv;
}

export function answerFace(t, rtl) {
  const c = makeCtx(1024, 700);
  const { g } = c;
  g.fillStyle = grad(c, 0, 0, c.w, c.h, [[0, '#101820'], [1, '#0e3a31']]);
  g.fillRect(0, 0, c.w, c.h);
  circle(c, mx(c, rtl, 90), 90, 26, C.virD);
  text(c, rtl, t.ai, 140, 102, { size: 40, color: C.virD });
  text(c, rtl, t.aiT1, 60, 220, { size: 44, weight: 400, color: C.g100 });
  text(c, rtl, t.aiT2, 60, 276, { size: 44, weight: 400, color: C.g100 });
  rrect(c, mx(c, rtl, 60, 520), 420, 520, 110, 28, 'rgba(79,191,163,.2)',
    C.virD, 3);
  text(c, rtl, t.brand, 100, 490, { size: 50, color: C.paper });
  exTag(c, rtl, t.ex, 780, 40, true);
  return c.cv;
}

export function mobileWebFace(t, rtl) {
  const c = makeCtx(640, 1280);
  const { g } = c;
  g.fillStyle = grad(c, 0, 0, 0, c.h, [[0, '#13202a'], [1, '#0d4a3d']]);
  g.fillRect(0, 0, c.w, c.h);
  text(c, rtl, t.brand, 50, 150, { size: 34, weight: 400, color: C.virD });
  lines(c, rtl, t.webH, 50, 250, 80, { size: 66, color: C.paper });
  text(c, rtl, t.webCta, mx(c, rtl, 50, 260) + 130, 372,
    { size: 30, color: C.ink, align: 'center' });
  exTag(c, rtl, t.ex, 40, 1190, true);
  rrect(c, mx(c, rtl, 50, 260), 320, 260, 76, 38, C.virD);
  [0, 1].forEach((i) => {
    rrect(c, 50, 480 + i * 330, 540, 290, 24, C.ink3);
    circle(c, mx(c, rtl, 110), 550 + i * 340, 24, C.vir);
    bar(c, rtl, 80, 620 + i * 340, 380, 16, C.g500);
  });
  return c.cv;
}
