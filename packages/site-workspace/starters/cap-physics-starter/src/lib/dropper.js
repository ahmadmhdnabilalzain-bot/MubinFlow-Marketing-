// Cards fall into their layout slots under gravity. The DOM never moves:
// each card keeps its place in flow and only gets a transform offset, so
// the end state is the real layout. 1 world unit = 100 px, y up.
import { loadRapier, Sim } from './physics.js';

const PX = 100;

function measure(grid, cards) {
  const g = grid.getBoundingClientRect();
  return cards.map((c) => {
    const r = c.getBoundingClientRect();
    return { x: (r.left + r.width / 2 - g.left) / PX,
      y: -(r.top + r.height / 2 - g.top) / PX,
      w: r.width / PX, h: r.height / PX };
  });
}

function makeSpawner(sim, R, gp) {
  return (st) => {
    const { s } = st;
    const body = sim.world.createRigidBody(R.RigidBodyDesc.dynamic()
      .setTranslation(s.x + st.jx, s.y + s.h * 0.6 + 2.6, 0)
      .setRotation({ x: 0, y: 0, z: Math.sin(st.jx * 1.5),
        w: Math.cos(st.jx * 1.5) })
      .enabledTranslations(true, true, false)
      .enabledRotations(false, false, true).setAngularDamping(2));
    // No x padding: a tilted card must not wedge between lane walls.
    sim.world.createCollider(R.ColliderDesc.roundCuboid(
      s.w / 2 - 0.1, s.h / 2 + gp - 0.1, 0.2, 0.1)
      .setRestitution(0.25).setFriction(0.6), body);
    st.item = sim.add(body, null);
    st.el.classList.add('live');
  };
}

export async function dropCards(grid, cards, { seed = 1 } = {}) {
  const R = await loadRapier();
  const sim = new Sim({ gravity: -26, iterations: 8 });
  const slots = measure(grid, cards);
  const bottom = Math.min(...slots.map((s) => s.y - s.h / 2));
  // Pad each card by half the CSS gap so stacks land on the grid.
  const gap = parseFloat(getComputedStyle(grid).rowGap) || 16;
  const gp = gap / 2 / PX;
  addFloorAndLanes(sim, R, slots, bottom, gp);
  // Lowest row falls first so upper rows land on top of it.
  const order = [...slots.keys()].sort((a, b) => slots[a].y - slots[b].y);
  const state = cards.map((el, i) => ({
    el, s: slots[i], t: 0.08 * order.indexOf(i), item: null, done: false,
    jx: ((i * 37 + seed * 11) % 9 - 4) * 0.012,
  }));
  return { sim, state, spawn: makeSpawner(sim, R, gp), slots, PX };
}

function addFloorAndLanes(sim, R, slots, bottom, gp) {
  const floor = bottom - gp;
  sim.world.createCollider(R.ColliderDesc.cuboid(40, 1, 1)
    .setTranslation(0, floor - 1, 0));
  const xs = [...new Set(slots.map((s) => s.x.toFixed(2)))].map(Number);
  xs.sort((a, b) => a - b);
  const wallH = 30;
  const edges = xs.map((x, i) => (i === 0 ? null
    : (xs[i - 1] + x) / 2)).filter((v) => v !== null);
  const w = slots[0].w / 2 + gp;
  edges.unshift(xs[0] - w);
  edges.push(xs[xs.length - 1] + w);
  for (const e of edges) {
    sim.world.createCollider(R.ColliderDesc.cuboid(0.05, wallH, 1)
      .setTranslation(e, floor + wallH, 0));
  }
}
