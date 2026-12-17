// A layered layout computed from the graph of flow.json (LEDGER 4lx):
// the layer of a node is its longest path from the start, its column
// is its own `col` (the branch beside the main line) or the main
// line, and approvals sit to the right of what they approve. No
// coordinate is written anywhere; this reads nodes and edges only.
export const W = 250;
export const GAP = 60;
export const COLX = [250, 700, 1040];
export const APPW = 170;
const LH = { label: 16, small: 13, line: 15 };

/** flow.json breaks long text into lines; join them back (no space
 * after a line that ends in a slash). */
export const joinText = (v) => [].concat(v ?? '').reduce((a, l) => (
  a === '' || a.endsWith('/') ? a + l : `${a} ${l}`), '');

export const wrap = (text, n) => {
  const lines = [];
  for (const word of joinText(text).split(/\s+/)) {
    const cur = lines.at(-1);
    if (cur !== undefined && (cur + ' ' + word).length <= n) {
      lines[lines.length - 1] = `${cur} ${word}`;
    } else lines.push(word);
  }
  return lines;
};

const short = (m) => (m ?? 'no model').replace(/^claude-/, '');

/** The text lines of a node: title, who does it, its proof state. */
export function linesOf(n) {
  const who = [...n.agents.map((a) => `${a.role} (${short(a.model)})`),
    ...(n.actors ?? [])];
  const miss = n.proof.filter((p) => !p.proven).map((p) => p.id);
  const proof = n.state === 'proven' ? [n.kind === 'decision'
    ? `proven (${n.proof.length})` : 'proof: ' + n.proof.length
    + ' requirement' + (n.proof.length === 1 ? '' : 's') + ' proven']
    : wrap(`missing: ${miss.join(', ')}`, n.kind === 'decision' ? 24 : 40);
  const dec = n.kind === 'decision';
  return { title: wrap(n.label, dec ? 18 : 30),
    who: wrap(who.join(', '), dec ? 24 : 42),
    proof: n.kind === 'end' ? [] : proof };
}

const heightOf = (n) => {
  const l = linesOf(n);
  const h = 14 + l.title.length * LH.label + l.who.length * LH.small
    + l.proof.length * LH.line;
  return n.kind === 'decision' ? Math.max(140, h + 56) : h;
};

function layers(nodes, edges) {
  const main = nodes.filter((n) => n.kind !== 'approval');
  const layer = Object.fromEntries(main.map((n) => [n.id, 0]));
  const fwd = edges.filter((e) => e.kind !== 'loop'
    && e.kind !== 'approval' && layer[e.from] !== undefined
    && layer[e.to] !== undefined);
  const beside = main.filter((n) => n.beside);
  const isBeside = new Set(beside.map((n) => n.id));
  for (let i = 0; i < main.length; i += 1) {
    for (const n of beside) layer[n.id] = layer[n.beside];
    for (const e of fwd) {
      if (isBeside.has(e.to)) continue;
      layer[e.to] = Math.max(layer[e.to], layer[e.from] + 1);
    }
  }
  return layer;
}

/** Positions of every node: { id: { x, y, w, h, layer, col } }. */
export function layout(graph) {
  const { nodes, edges } = graph;
  const layer = layers(nodes, edges);
  const col = (n) => (n.beside ? (nodes.find((x) => x.id === n.beside).col
    ?? 0) + 1 : n.col ?? 0);
  const pos = {};
  const body = nodes.filter((n) => n.kind !== 'approval');
  const count = Math.max(...Object.values(layer)) + 1;
  const stack = (id) => nodes.filter((a) => a.parent === id);
  let y = 30;
  for (let l = 0; l < count; l += 1) {
    const row = body.filter((n) => layer[n.id] === l);
    const hs = row.map((n) => Math.max(heightOf(n),
      stack(n.id).length * 66));
    const top = y;
    row.forEach((n) => {
      const h = heightOf(n);
      pos[n.id] = { x: COLX[col(n)], y: top, w: W, h, layer: l,
        col: col(n) };
      stack(n.id).forEach((a, k) => {
        pos[a.id] = { x: COLX[col(n)] + W + 14, y: top + k * 66,
          w: APPW, h: 58, layer: l, col: col(n) };
      });
    });
    y = top + Math.max(...hs) + GAP;
  }
  const right = Math.max(...Object.values(pos).map((p) => p.x + p.w));
  return { pos, width: right + 40, height: y };
}
