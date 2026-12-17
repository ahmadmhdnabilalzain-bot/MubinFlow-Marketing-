// Draws the graph of flow.json as inline SVG (LEDGER 4lx): rectangles
// for steps, diamonds for decisions, pills for approvals, arrows for
// next, yes, no and loop; anything without proof is drawn red.
import { layout, linesOf, wrap, joinText, W, APPW }
  from './flow-graph-layout.mjs';

const esc = (v) => joinText(v).replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const cls = (n) => (n.state === 'proven' ? 'ok' : 'bad');

function text(x, y, lines, c, anchor = 'middle', lh = 15) {
  return lines.map((l, i) => `<text x="${x}" y="${y + i * lh}" ` +
    `class="${c}" text-anchor="${anchor}">${esc(l)}</text>`).join('');
}

function box(n, p) {
  const l = linesOf(n);
  const cx = p.x + p.w / 2;
  const shape = n.kind === 'decision'
    ? `<polygon class="shape ${cls(n)}" points="${cx},${p.y} ` +
      `${p.x + p.w},${p.y + p.h / 2} ${cx},${p.y + p.h} ` +
      `${p.x},${p.y + p.h / 2}"/>`
    : `<rect class="shape ${cls(n)}" x="${p.x}" y="${p.y}" ` +
      `width="${p.w}" height="${p.h}" rx="${n.kind === 'end' ? 24 : 8}"/>`;
  const used = l.title.length * 16 + l.who.length * 13 + l.proof.length
    * 15;
  const top = p.y + (p.h - used) / 2 + 12;
  return `<g id="n-${esc(n.id)}">${shape}` +
    text(cx, top, l.title, 't', 'middle', 16) +
    text(cx, top + l.title.length * 16 - 2, l.who, 's', 'middle', 13) +
    text(cx, top + l.title.length * 16 + l.who.length * 13 + 2,
      l.proof, `p ${cls(n)}`, 'middle', 15) + '</g>';
}

function pill(n, p) {
  const miss = n.proof.filter((q) => !q.proven).map((q) => q.id);
  const sub = n.state === 'proven' ? `approval: ${n.by}`
    : `missing: ${miss.join(', ')}`;
  return `<g id="n-${esc(n.id)}"><rect class="shape pill ${cls(n)}" ` +
    `x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="25"/>` +
    text(p.x + p.w / 2, p.y + 17, wrap(n.label, 24), 't small',
      'middle', 13) + text(p.x + p.w / 2, p.y + 17 + 13 * wrap(n.label,
      24).length + 3, wrap(sub, 28), `p ${cls(n)}`, 'middle', 13)
    + '</g>';
}

const anchor = (p) => ({ top: [p.x + p.w / 2, p.y],
  bottom: [p.x + p.w / 2, p.y + p.h], left: [p.x, p.y + p.h / 2],
  right: [p.x + p.w, p.y + p.h / 2] });

/** An arrow between two placed nodes, by its kind: the path and where
 * its label goes. */
function route(e, from, to, ctx) {
  const a = anchor(from);
  const b = anchor(to);
  const [fx, fy] = a.bottom;
  const [tx, ty] = b.top;
  const at = (d, lx, ly, side = 'start') => ({ d, lx, ly, side });
  if (e.kind === 'approval') return at(`M${a.right} H${b.left[0] - 7} `
    + `V${b.left[1]} H${b.left[0]}`, 0, 0);
  if (e.kind === 'loop') return loop(e, from, to, ctx);
  if (to.layer === from.layer) return at(`M${a.right} H${b.left[0]}`,
    a.right[0] + 8, a.right[1] - 6);
  if (to.col > from.col) return at(`M${a.right} H${tx} V${ty}`,
    a.right[0] + 8, a.right[1] - 6);
  if (to.col < from.col) {
    const via = ctx.channel;
    const side = e.kind === 'next' ? `M${fx},${fy} V${ty - 18}`
      : `M${a.left} H${via} V${ty - 18}`;
    return at(`${side} H${tx} V${ty}`, via - 6, a.left[1] - 6, 'end');
  }
  return at(`M${fx},${fy} V${ty}`, fx + 8, fy + 16);
}

function loop(e, from, to, ctx) {
  const a = anchor(from);
  const b = anchor(to);
  if (from.col > to.col) {
    const x = ctx.channel + 8 - 8 * ctx.lanes.get(e);
    const y = b.right[1] + 16 + 6 * ctx.lanes.get(e);
    return { d: `M${a.left} H${x} V${y} H${b.right[0]}`,
      lx: x - 4, ly: (a.left[1] + y) / 2, side: 'end' };
  }
  if (from.col !== to.col) {
    const up = Math.min(a.top[1], b.top[1]) - 22;
    return { d: `M${a.top} V${up} H${b.top[0] + 30} V${b.top[1]}`,
      lx: b.top[0] + 36, ly: up - 8, side: 'start' };
  }
  const x = from.x - 26 - 18 * ctx.lanes.get(e);
  return { d: `M${a.left} H${x} V${b.left[1]} H${b.left[0]}`,
    lx: x - 8, ly: (a.left[1] + b.left[1]) / 2 - 6, side: 'end' };
}

/** Back-arrows in a column share the left side: nested ranges take
 * the next lane out. */
function lanesOf(edges, pos) {
  const out = new Map();
  const taken = [];
  for (const e of edges.filter((x) => x.kind === 'loop')) {
    const lo = Math.min(pos[e.from].y, pos[e.to].y);
    const hi = Math.max(pos[e.from].y, pos[e.to].y);
    let k = 0;
    while (taken.some((t) => t.k === k && t.col === pos[e.from].col
      && t.lo < hi && lo < t.hi)) k += 1;
    taken.push({ k, lo, hi, col: pos[e.from].col });
    out.set(e, k);
  }
  return out;
}

function label(e, r) {
  if (!e.label) return '';
  const lines = e.kind === 'loop' ? wrap(e.label, 22) : [joinText(e.label)];
  return text(r.lx, r.ly - (lines.length - 1) * 12 / 2, lines,
    `l ${e.state === 'proven' ? 'ok' : 'bad'}`, r.side, 12);
}

/** The whole chart as one inline SVG string. */
export function chartSvg(graph) {
  const { pos, width, height } = layout(graph);
  const ctx = { channel: 685, lanes: lanesOf(graph.edges, pos) };
  const arrows = graph.edges.map((e) => {
    const r = route(e, pos[e.from], pos[e.to], ctx);
    const c = e.state === 'proven' ? 'ok' : 'bad';
    return `<path class="edge ${e.kind} ${c}" d="${r.d}" ` +
      `marker-end="url(#arrow-${c})"/>${label(e, r)}`;
  }).join('');
  const shapes = graph.nodes.map((n) => (n.kind === 'approval'
    ? pill(n, pos[n.id]) : box(n, pos[n.id]))).join('');
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" ` +
    'role="img" aria-label="Flowchart of the website job">' +
    '<defs>' + ['ok', 'bad'].map((c) => `<marker id="arrow-${c}" ` +
    'viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" ' +
    `markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 ` +
    `10z" class="head ${c}"/></marker>`).join('') + `</defs>${arrows}` +
    `${shapes}</svg>`;
}

export { W, APPW };
