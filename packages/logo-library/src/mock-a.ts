// Application mock-ups drawn in code (1 of 2): card, bag, carton, jar,
// bottle. Each is a vector scene in its own box, lit from the top left.
import { shift } from "./colour";
import { lin, rrect, shadow, uid, type Mock } from "./mock-kit";

export const CARD: Mock = { id: "card", w: 560, h: 380, draw: (c) => {
  const g = uid("cg"), p = c.pal;
  const back = `<g transform="rotate(-7 200 220)">${shadow(200, 330, 190, 12,
    0.25)}${rrect(40, 90, 330, 200, 14, p.ground, 'stroke="#00000014"')}`
    + `${rrect(64, 120, 120, 8, 4, shift(p.ink, 0.6))}`
    + `${rrect(64, 140, 90, 6, 3, shift(p.ink, 0.7))}`
    + `${rrect(64, 236, 160, 6, 3, shift(p.ink, 0.7))}`
    + `${rrect(64, 252, 130, 6, 3, shift(p.ink, 0.7))}</g>`;
  const front = `<defs>${lin(g, [[0, shift(p.primary, 0.06)],
    [1, shift(p.primary, -0.08)]], 1, 1)}</defs>`
    + `<g transform="rotate(4 360 220)">`
    + `${shadow(360, 345, 200, 12, 0.3)}${rrect(190, 120, 340, 210, 14,
      `url(#${g})`)}${c.logo("reverse", 220, 150, 280, 150)}`
    + `${rrect(190, 120, 340, 210, 14, "none", 'stroke="#ffffff22"')}</g>`;
  return back + front;
} };

export const BAG: Mock = { id: "bag", w: 400, h: 500, draw: (c) => {
  const g = uid("bg"), p = c.pal;
  return `<defs>${lin(g, [[0, shift(p.ground, 0.02)], [0.7, p.ground],
    [1, shift(p.ground, -0.08)]])}</defs>${shadow(200, 470, 150, 14, 0.3)}`
    + `<path d="M120 120C120 40 280 40 280 120" fill="none" `
    + `stroke="${shift(p.ink, 0.35)}" stroke-width="7" stroke-linecap="round"/>`
    + `${rrect(70, 110, 260, 340, 8, `url(#${g})`)}`
    + `<path d="M300 110L330 110L330 450L300 440Z" fill="#00000012"/>`
    + `${rrect(70, 110, 260, 18, 6, "#00000010")}`
    + c.logo("stack", 110, 190, 180, 190);
} };

export const CARTON: Mock = { id: "carton", w: 440, h: 520, draw: (c) => {
  const f = uid("cf"), s = uid("cs"), p = c.pal;
  return `<defs>${lin(f, [[0, p.primary], [1, shift(p.primary, -0.07)]], 0,
    1)}${lin(s, [[0, shift(p.primary, -0.12)], [1, shift(p.primary, -0.2)]],
    0, 1)}</defs>${shadow(210, 490, 170, 14, 0.3)}`
    + `<path d="M70 120L300 120L300 470L70 470Z" fill="url(#${f})"/>`
    + `<path d="M300 120L370 90L370 440L300 470Z" fill="url(#${s})"/>`
    + `<path d="M70 120L300 120L370 90L140 90Z" `
    + `fill="${shift(p.primary, 0.1)}"/>`
    + c.logo("reverse-stack", 100, 190, 170, 190)
    + rrect(100, 410, 110, 6, 3, "#ffffff55")
    + rrect(100, 424, 80, 6, 3, "#ffffff33");
} };

export const JAR: Mock = { id: "jar", w: 360, h: 340, draw: (c) => {
  const b = uid("jb"), l = uid("jl"), p = c.pal;
  return `<defs>${lin(b, [[0, shift(p.ground, 0.03)], [0.5, p.ground],
    [1, shift(p.ground, -0.1)]])}${lin(l, [[0, shift(p.primary, 0.12)],
    [0.5, p.primary], [1, shift(p.primary, -0.15)]])}</defs>`
    + shadow(180, 305, 130, 12, 0.3)
    + rrect(50, 110, 260, 190, 26, `url(#${b})`, 'stroke="#00000014"')
    + rrect(44, 60, 272, 70, 14, `url(#${l})`)
    + rrect(44, 60, 272, 10, 6, "#ffffff55")
    + c.logo("stack", 100, 150, 160, 120)
    + rrect(64, 120, 14, 160, 7, "#ffffff66");
} };

export const BOTTLE: Mock = { id: "bottle", w: 240, h: 520, draw: (c) => {
  const g = uid("bt"), p = c.pal;
  return `<defs>${lin(g, [[0, shift(p.secondary, 0.1)], [0.45, p.secondary],
    [1, shift(p.secondary, -0.16)]])}</defs>${shadow(120, 492, 80, 10, 0.3)}`
    + rrect(104, 30, 70, 22, 10, shift(p.ink, 0.1))
    + rrect(110, 46, 20, 60, 6, shift(p.ink, 0.1))
    + rrect(92, 100, 56, 38, 8, p.accent)
    + rrect(100, 134, 40, 24, 4, shift(p.secondary, -0.1))
    + `<path d="M60 170Q60 150 100 150L140 150Q180 150 180 170L180 470Q180 `
    + `486 164 486L76 486Q60 486 60 470Z" fill="url(#${g})"/>`
    + rrect(76, 230, 88, 190, 6, p.ground, 'opacity=".95"')
    + c.logo("stack", 80, 250, 80, 150)
    + rrect(72, 176, 10, 290, 5, "#ffffff55");
} };

export const MOCKS_A: Mock[] = [CARD, BAG, CARTON, JAR, BOTTLE];

