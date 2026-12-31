// Application mock-ups drawn in code (2 of 2): phone, cup, shopfront,
// payment card, book, hang tag.
import { shift } from "./colour";
import { lin, rrect, shadow, uid, type Mock } from "./mock-kit";

export const PHONE: Mock = { id: "phone", w: 300, h: 600, draw: (c) => {
  const g = uid("pg"), p = c.pal;
  return `<defs>${lin(g, [[0, shift(p.primary, 0.08)],
    [1, shift(p.primary, -0.1)]], 0.4, 1)}</defs>${shadow(150, 575, 100, 10,
    0.3)}${rrect(30, 20, 240, 540, 38, shift(p.ink, 0.04))}`
    + rrect(38, 28, 224, 524, 31, `url(#${g})`)
    + rrect(116, 38, 68, 18, 9, shift(p.ink, 0.04))
    + c.logo("reverse-stack", 70, 190, 160, 200)
    + rrect(94, 520, 112, 5, 2.5, "#ffffff77")
    + rrect(70, 440, 160, 10, 5, "#ffffff44");
} };

export const CUP: Mock = { id: "cup", w: 300, h: 460, draw: (c) => {
  const g = uid("cp"), p = c.pal;
  return `<defs>${lin(g, [[0, shift(p.ground, 0.02)], [0.6, p.ground],
    [1, shift(p.ground, -0.1)]])}</defs>${shadow(150, 440, 90, 10, 0.3)}`
    + `<path d="M62 110L238 110L214 430L86 430Z" fill="url(#${g})"/>`
    + `<path d="M70 190L230 190L222 300L78 300Z" fill="${p.primary}"/>`
    + rrect(52, 70, 196, 44, 12, shift(p.ink, 0.15))
    + rrect(64, 50, 172, 28, 10, shift(p.ink, 0.25))
    + c.logo("reverse", 92, 210, 116, 80)
    + `<path d="M78 120L96 428L108 428L90 120Z" fill="#ffffff55"/>`;
} };

export const SIGN: Mock = { id: "sign", w: 620, h: 420, draw: (c) => {
  const p = c.pal;
  const stripes = Array.from({ length: 8 }, (_, i) => `<path d="M${60 + i
    * 62.5} 110h62.5v40a31.25 31.25 0 0 1-62.5 0z" fill="${i % 2 ? p.ground
    : p.primary}"/>`).join("");
  return `${shadow(310, 396, 250, 14, 0.25)}${rrect(50, 40, 520, 70, 8,
    p.ink)}${c.logo("reverse", 150, 48, 320, 54)}${stripes}`
    + rrect(70, 190, 480, 200, 6, shift(p.ground, -0.04))
    + rrect(90, 210, 200, 160, 4, "#ffffff", 'opacity=".75"')
    + rrect(330, 210, 200, 160, 4, "#ffffff", 'opacity=".75"')
    + rrect(70, 380, 480, 12, 3, shift(p.ink, 0.15));
} };

export const PAYCARD: Mock = { id: "paycard", w: 560, h: 360, draw: (c) => {
  const g = uid("pc"), p = c.pal;
  return `<defs>${lin(g, [[0, shift(p.primary, 0.1)], [1, shift(p.ink, 0.04)]],
    1, 1)}</defs>${shadow(280, 330, 220, 12, 0.3)}`
    + rrect(40, 40, 480, 280, 20, `url(#${g})`)
    + c.logo("reverse", 70, 66, 220, 70)
    + rrect(70, 160, 56, 42, 8, p.accent, 'opacity=".9"')
    + [0, 1, 2, 3].map((i) => rrect(70 + i * 100, 240, 76, 10, 5,
      "#ffffffaa")).join("")
    + rrect(70, 280, 120, 8, 4, "#ffffff66")
    + `<circle cx="448" cy="276" r="22" fill="${p.accent}" opacity=".85"/>`
    + `<circle cx="472" cy="276" r="22" fill="#ffffff" opacity=".55"/>`;
} };

export const BOOK: Mock = { id: "book", w: 380, h: 500, draw: (c) => {
  const g = uid("bk"), p = c.pal;
  return `<defs>${lin(g, [[0, shift(p.primary, 0.05)],
    [1, shift(p.primary, -0.07)]], 1, 1)}</defs>${shadow(190, 475, 140, 12,
    0.3)}${rrect(70, 50, 250, 400, 6, shift(p.ground, -0.1))}`
    + rrect(62, 44, 250, 400, 6, `url(#${g})`)
    + `<path d="M62 44h18v400h-18z" fill="#00000026"/>`
    + c.logo("reverse-stack", 100, 120, 170, 210)
    + rrect(100, 370, 120, 6, 3, "#ffffff77")
    + rrect(100, 386, 80, 6, 3, "#ffffff44");
} };

export const TAG: Mock = { id: "tag", w: 260, h: 420, draw: (c) => {
  const p = c.pal;
  return `${shadow(130, 392, 80, 9, 0.25)}<path d="M130 6C60 40 150 90 130 `
    + `60" fill="none" stroke="${shift(p.ink, 0.4)}" stroke-width="3"/>`
    + rrect(40, 70, 180, 300, 18, p.ground, 'stroke="#00000018"')
    + `<circle cx="130" cy="106" r="11" fill="${shift(p.ground, -0.12)}"/>`
    + c.logo("stack", 66, 150, 128, 130)
    + rrect(80, 310, 100, 6, 3, shift(p.ink, 0.55))
    + rrect(94, 326, 72, 6, 3, shift(p.ink, 0.65));
} };

export const MOCKS_B: Mock[] = [PHONE, CUP, SIGN, PAYCARD, BOOK, TAG];
