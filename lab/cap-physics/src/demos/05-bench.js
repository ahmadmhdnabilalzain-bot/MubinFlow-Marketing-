// Median and worst world.step() time for piles of N bodies, main thread.
// Decides main thread vs worker: see cap-physics.md.
import { loadRapier, Sim } from '../lib/physics.js';
import { KINDS } from '../lib/items.js';

const R = await loadRapier();
const kinds = ['box', 'ball', 'pill', 'coin', 'ring'];

function pile(n) {
  const sim = new Sim({ gravity: -24 });
  sim.world.createCollider(R.ColliderDesc.cuboid(30, 1, 6)
    .setTranslation(0, -1, 0));
  for (let i = 0; i < n; i += 1) {
    const { col } = KINDS[kinds[i % 5]](0.5, R);
    const body = sim.world.createRigidBody(R.RigidBodyDesc.dynamic()
      .setTranslation((i % 20) * 1.1 - 11, 1 + Math.floor(i / 20) * 1.1,
        (i % 3) * 0.3));
    sim.world.createCollider(col, body);
    sim.add(body, null);
  }
  return sim;
}

function measure(n) {
  const sim = pile(n);
  const ts = [];
  for (let i = 0; i < 240; i += 1) {
    const t0 = performance.now();
    sim.world.step();
    ts.push(performance.now() - t0);
  }
  ts.sort((a, b) => a - b);
  sim.dispose();
  return { n, median: +ts[120].toFixed(2), p95: +ts[228].toFixed(2),
    worst: +ts[239].toFixed(2) };
}

const rows = [20, 50, 100, 200, 400].map(measure);
window.__bench = rows;
document.getElementById('out').textContent = rows
  .map((r) => `${r.n} bodies: median ${r.median} ms, p95 ${r.p95} ms,`
    + ` worst ${r.worst} ms`).join('\n');
window.__ready = true;
