// A scripted walk of the lifecycle: starts every artifact whose needs
// are met, signs it off at once, and repeats. It uses no model and no
// order: only org/lifecycle data (needs, and needsWhen rows whose
// condition holds). The walk proves an order of work exists.
const list = (x) => (Array.isArray(x) ? x : []);

/** The artifacts an artifact waits for, given the conditions held. */
export function waitsFor(row, conditions = []) {
  const held = (n) => n.whenId !== undefined && conditions.includes(n.whenId);
  return [...list(row.needs), ...list(row.needsWhen).filter(held)]
    .map((n) => n.artifact);
}

/** Walks the lifecycle: rounds of artifacts that can start together.
 * `stuck` lists the artifacts that never can (a cycle or a missing one). */
export function walk(artifacts, conditions = []) {
  const done = new Set();
  const rounds = [];
  let left = Object.keys(artifacts);
  while (left.length > 0) {
    const ready = left.filter((id) =>
      waitsFor(artifacts[id], conditions).every((d) => done.has(d)));
    if (ready.length === 0) break;
    rounds.push(ready);
    ready.forEach((id) => done.add(id));
    left = left.filter((id) => !done.has(id));
  }
  return { rounds, order: rounds.flat(), stuck: left };
}
