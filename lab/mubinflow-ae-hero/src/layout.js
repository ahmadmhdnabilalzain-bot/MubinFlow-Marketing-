// Where each sector stands on the ring. Pure maths, shared by the 3D
// scene and the static poster so both tell the same story.
// Live sectors take the front of the ring; the rest continue round.
// In right-to-left pages the ring is mirrored: the first sector is on
// the right, where an Arabic reader starts.

export const RING_RADIUS = 8.6;

export function ringLayout(sectors, rtl = false) {
  const n = sectors.length;
  const live = sectors.filter((s) => s.status === 'live').length;
  const step = (Math.PI * 2) / n;
  const sign = rtl ? 1 : -1;
  return sectors.map((s, i) => {
    const angle = Math.PI / 2 + sign * (i - (live - 1) / 2) * step;
    return {
      id: s.id,
      angle,
      x: Math.cos(angle) * RING_RADIUS,
      z: Math.sin(angle) * RING_RADIUS,
    };
  });
}

// Live sectors first, in the order they are written in the data.
export function ordered(sectors) {
  const live = sectors.filter((s) => s.status === 'live');
  const soon = sectors.filter((s) => s.status !== 'live');
  return [...live, ...soon];
}
