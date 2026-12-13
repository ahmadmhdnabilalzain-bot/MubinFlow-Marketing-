// A small comparison set of plain generic marks, drawn here from
// basic shapes; nothing is copied from any brand. Ink is black on a
// 100 by 100 box.
export type Generic = { id: string; svg: string };

const wrap = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">`
  + `<g fill="#000">${body}</g></svg>`;

export const GENERIC_MARKS: Generic[] = [
  { id: "circle", svg: wrap(`<circle cx="50" cy="50" r="40"/>`) },
  { id: "shield", svg: wrap(`<path d="M50 8 L86 20 V50 C86 74 70 88 `
    + `50 94 C30 88 14 74 14 50 V20 Z"/>`) },
  { id: "leaf", svg: wrap(`<path d="M16 84 C16 40 42 14 86 14 `
    + `C86 58 60 86 16 84 Z"/>`) },
  { id: "wave", svg: wrap(`<path d="M6 46 C22 26 38 26 50 46 `
    + `S78 66 94 46 V68 C78 88 62 88 50 68 S22 48 6 68 Z"/>`) },
  { id: "letter-in-box", svg: wrap(`<rect x="10" y="10" width="80" `
    + `height="80" rx="8"/><path fill="#fff" d="M30 28 H70 V40 `
    + `H56 V74 H44 V40 H30 Z"/>`) },
];
