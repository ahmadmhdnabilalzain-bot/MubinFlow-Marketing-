// A route with its names drawn, for fixtures and sample runs: the kit
// refuses a route whose name is not drawn (5bd). These are plain
// drawings with no change, for geometry only: a real order never accepts
// them (lettering-route.mjs: lettered).
import { draw } from './lettering-draw.mjs';

const word = (face, name) => {
  const { svg, ...drawn } = draw(face, name, null);
  return drawn;
};

export function drawnSample(route, sheet) {
  const { en, ar } = sheet.tradeName;
  return { ...route, lettering: { en: word(route.font ?? 'inter', en),
    ...(ar ? { ar: word('arabic', ar) } : {}) } };
}
