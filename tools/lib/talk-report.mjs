// The call table as written: totals per order, then each row.
const PHASES = ['all', 'round', 'most'];
const usd = (v) => `$${v.toFixed(2)}`;
const code = (by) => ({ compositor: 'cmp', copywriter: 'cw' }[by]
  ?? by.split('-').map((w) => w[0]).join(''));
const short = (m) => (m ?? '').replace('claude-', '')
  .replace(/-(\d)-(\d)$/, ' $1.$2');

/** A row's figures by phase: the talk's own calls, the step's own calls
 * made while it was open, the money of the talk's own, and its source. */
function figures(r, price) {
  if (r.max === null || r.max === undefined) return null;
  if (!r.calls) {
    // no call counted: every turn past the opening, all the talk's own
    const by = r.far.slice(r.had).map((t) => t.by);
    const each = by.reduce((a, b) => a + price.byRecords(b), 0)
      / (by.length || 1);
    const own = [r.all, Math.min(r.max, r.all + r.round), r.max];
    return { own, step: [0, 0, 0], usd: own.map((n) => n * each),
      source: 'records' };
  }
  const split = PHASES.map((p) => r.calls[p]);
  split[1] = [...split[0], ...split[1]];
  const mine = split.map((c) => c.filter((x) => x.talk));
  const real = price.real(mine.flat());
  return { own: mine.map((c) => c.length),
    step: split.map((c, i) => c.length - mine[i].length),
    usd: mine.map((c) => c.reduce((a, x) => a + (real ? price.bySize(x)
      : price.byRecords(x.by)), 0)),
    source: real ? 'own size' : 'records' };
}

function sum(list, by) {
  const out = { own: [0, 0, 0], step: [0, 0, 0], usd: [0, 0, 0] };
  for (const [id, n] of list) {
    const f = by.get(id);
    if (!f) continue;
    for (const k of Object.keys(out)) {
      f[k].forEach((v, i) => { out[k][i] += v * n; });
    }
  }
  return out;
}

const totalLine = (name, s) => `| ${name} | ${[0, 1, 2].map((i) =>
  `${s.own[i]} (${usd(s.usd[i])})`).join(' | ')} | ${s.step.join('/')} |`;
const HEAD = '| Order | All well | Every talk 1 round | Every talk, most '
  + '| Rework |\n'
  + '|---|---|---|---|---|';

function orderPart(orders, by) {
  const totals = [], why = [];
  for (const [name, order] of Object.entries(orders.book.orders)) {
    const { made, out } = orders.rows(order);
    const list = [...out].filter(([, v]) => v.n > 0);
    totals.push(totalLine(name, sum(list.map(([id, v]) => [id, v.n]), by)));
    const missing = list.filter(([id]) => !by.get(id)).map(([id]) => id);
    why.push(`### ${name}`, '', `${made.length} documents in the lifecycle.`
      + (missing.length ? ` Not counted: ${missing.join(', ')}.` : ''), '',
    ...list.map(([id, v]) => wrap(`- ${id}${v.shown ? '' : ' (?)'} x${v.n}: `
      + `${[...new Set(v.on)].join(', ')}`)), '');
  }
  return { totals, why };
}

function wrap(line) {
  return (line.match(/.{1,76}(?:\s|$)/g) ?? [line])
    .map((l, i) => `${i ? '  ' : ''}${l.trimEnd()}`).join('\n');
}

export function report({ rows, head, ran, models, price, orders, intro }) {
  const by = new Map(rows.map((r) => [r.id, figures(r, price)]));
  const { totals, why } = orderPart(orders, by);
  const app = Object.entries(orders.book.app.rows);
  const apps = [...app.map(([id, n]) => totalLine(id, sum([[id, n]], by))),
    totalLine('all of them', sum(app, by))];
  const seats = new Set();
  const table = rows.map((r) => {
    const f = by.get(r.id);
    const who = [...new Set([...r.good, ...r.far].slice(1).map((t) => t.by))];
    who.forEach((s) => seats.add(s));
    const cell = (k) => (f ? f[k].join('/') : '?');
    return `| ${r.id} | ${r.kind ?? '?'} | ${cell('own')} | ${
      r.calls ? cell('step') : '-'} | ${
      f ? (r.calls ? f.source[0] : 't') : '?'} |\n`;
  }).join('');
  const who = rows.map((r) => wrap(`- ${r.id}: ${[...new Set([...r.good,
    ...r.far].slice(1).map((t) => code(t.by)))].join(' ')}`));
  const legend = [...seats].sort().map((s) => `- ${code(s)} ${s} (${
    models[s] ? short(models[s]) : 'stand-in seat'})`);
  const text = `${intro}
Counted at ${head}. ${ran} of ${rows.length} rows ran.

## Extra calls per order

The talk's own calls, with their money. "All well" is what an order costs
when nobody disagrees. The next two columns multiply a disagreement into
EVERY talk: "if every talk goes one round", and "the most possible, every
talk to its end". "Rework" is the step's own calls
made while those talks were open (all well/one round/most): made today
too, so not in the extra.

${HEAD}
${totals.join('\n')}

## The app's own channels, one talk each

Apart from the orders. Turns, not calls; money from usage records.

${HEAD}
${apps.join('\n')}

## Which rows each order passes

The documents and how often each is made are from org/lifecycle (a month:
weekly x4, on-event x0). Which talk a document's step runs is listed in
tools/lib/talk-orders.json. (?) marks a link the channel's code does not
name: that one is a reading of what the channel is for. Sign-off rows run
on every document that org/approvals.json has signed.

${why.join('\n')}
## Rows

"Opens": work (a talk every time), ask (on a question), refusal. Figures
are all well/one round/most. Priced from: o the call's own input and
output size in the probe, r usage records, t turns only (records).

| Row | Opens | Talk | Rework | Priced |
|---|---|---|---|---|
${table}
## Who speaks in each row

${who.join('\n')}

${legend.join('\n')}
`;
  return { text, totals };
}
