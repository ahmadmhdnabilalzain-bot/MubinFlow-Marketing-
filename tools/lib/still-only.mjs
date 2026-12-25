// A live-3d concept with real screens is pictured by its own opening: no
// picture maker is asked to redraw the screens, and the opening's still,
// named in `order.openingStill.file`, is filed in the picture's place.
const list = (v) => (Array.isArray(v) ? v : []);

export function stillOnly(concept, order) {
  const real = new Set(list(order?.screenAssets).map((a) => a.id));
  const ids = list(concept?.screenIds);
  return concept?.depth === 'live-3d' && ids.length > 0
    && ids.every((id) => real.has(id));
}

export const STILL_WAITS = 'the concept is live 3D with real screens: '
  + 'no maker redraws them; it waits for the opening\'s still '
  + '(`order.openingStill.file`)';
