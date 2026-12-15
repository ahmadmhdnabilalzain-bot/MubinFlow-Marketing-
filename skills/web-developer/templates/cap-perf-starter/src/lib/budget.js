// Adaptive pixel ratio: hold a frame budget by trading resolution.
// Steps down fast (a janky frame is worse than a soft one) and up
// slowly, with a lock after repeated up/down flapping.
export function createBudget(stage, tier, opts = {}) {
  const o = { targetMs: 1000 / 60, slack: 1.3, window: 30, upWindow: 120,
    down: 0.85, up: 1.08, floor: 0.75, ...opts };
  const max = Math.max(o.floor, stage.max ?? stage.dpr);
  let dts = [], calm = 0, flaps = 0, locked = false, lastDir = 0;
  const trace = [];
  const apply = (v, why) => {
    const next = Math.min(max, Math.max(o.floor, v));
    if (Math.abs(next - stage.dpr) < 0.01) return;
    const dir = next < stage.dpr ? -1 : 1;
    if (lastDir === -1 && dir === 1) flaps += 1;
    lastDir = dir;
    if (flaps >= 3) locked = true;
    stage.setDpr(next);
    trace.push({ t: Math.round(performance.now()), dpr: +next.toFixed(2),
      why });
    dts = []; calm = 0;
  };
  const avg = () => dts.reduce((a, b) => a + b, 0) / dts.length;
  return {
    trace, get locked() { return locked; },
    // Call once per rendered frame with the frame delta in ms.
    tick(dt) {
      if (dt > 250) return;          // tab was away: not a real frame
      dts.push(dt);
      if (dts.length < o.window) return;
      const a = avg();
      dts.shift();
      if (a > o.targetMs * o.slack) {
        apply(stage.dpr * o.down, `slow ${a.toFixed(1)}ms`);
      }
      else if (a < o.targetMs * 1.1 && !locked && ++calm > o.upWindow) {
        apply(stage.dpr * o.up, `calm ${a.toFixed(1)}ms`);
      }
    },
    // After a hidden tab or stage pause the window is stale.
    reset() { dts = []; calm = 0; },
  };
}
