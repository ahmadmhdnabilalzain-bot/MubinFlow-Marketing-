// The policy map as Markdown: one readable listing of every action
// class, standing release, never-automatic item, screen, service and
// conditional need, built only from the org data.
const WIDTH = 80;
export const PAGE = 285;

export function wrap(text, first = '', rest = '') {
  const out = [];
  let line = first;
  let empty = true;
  for (const w of String(text).split(/\s+/).filter(Boolean)) {
    if (!empty && line.length + 1 + w.length > WIDTH) {
      out.push(line);
      line = rest + w;
    } else {
      line += (empty ? '' : ' ') + w;
    }
    empty = false;
  }
  out.push(line);
  return out;
}

const yes = (b) => (b ? 'yes' : 'no');
const none = (v) => (v === null || v === undefined ? 'none' : v);
// The host's `operator` release queue is the managing director's seat.
const SEAT = 'managing director (host queue `operator`)';
const whoName = (p) => (p === 'operator' ? SEAT : none(p));
const code = (id) => `\`${id}\``;

function classBlock(c) {
  return [`#### ${code(c.id)}`, ...wrap(c.what),
    `Agent: ${c.owner}. Kind: ${c.kind}. In product: ${yes(c.inProduct)}.`,
    `Cells: level 0 ${c.level0}, level 1 ${c.level1}, level 2 ${c.level2}.`,
    `Standing release: ${none(c.standing)}.`,
    `Person: ${whoName(c.person)}.`];
}

function standingBlock(s) {
  return [`#### ${code(s.id)}`, `${s.name}.`,
    `Agent: ${s.owner}. In product: ${yes(s.inProduct)}.`,
    `Based on: ${none(s.basedOn)}. From level ${s.fromLevel}.`,
    ...wrap(`Must state: ${s.mustState.join(', ')}.`)];
}

const NO_ONE = 'no-one (the product never does it, whoever asks)';

function neverBlock(n) {
  return [`#### ${code(n.id)}`, ...wrap(n.what),
    `Person: ${n.person === 'no-one' ? NO_ONE : whoName(n.person)}.`];
}

function whenBlocks(life) {
  const out = [];
  for (const [id, row] of Object.entries(life.artifacts)) {
    for (const n of row.needsWhen ?? []) {
      const h = n.holdsWhen === 'agent' ? 'the producing agent only'
        : n.holdsWhen === 'plan' ? 'the released plan says so'
          : n.holdsWhen === 'client' ? "the client's profile says so"
            : n.holdsWhen.join(', ');
      out.push([`#### ${code(n.whenId)}`,
        `Row: ${id} needs ${n.artifact} (${n.status}).`,
        ...wrap(`When: ${n.when}.`), ...wrap(`Holds when in scope: ${h}.`)]);
    }
  }
  return out;
}

function serviceBlock(s, all) {
  const names = s.artifacts.join(', ') || 'none';
  const state = s.available ? 'available' : 'not available yet';
  const parts = all.filter((x) => x.partOf === s.id).map((x) => x.id);
  return [`#### ${code(s.id)}`, `${s.name}: ${state}.`,
    ...(s.partOf ? [`Part of: ${s.partOf}.`] : []),
    ...(parts.length ? wrap(`In scope when any part is: ${parts.join(', ')}.`)
      : []),
    ...(s.inScopeWhenAny ? wrap('In scope when any of: '
      + `${s.inScopeWhenAny.join(', ')}.`) : []),
    ...wrap(`Documents: ${names}.`)];
}

const WHO = { client: 'the client',
  operator: 'the managing director (host queue `operator`)',
  'named-on-item': 'the person the held item names',
  'named-on-class': 'the person the class names',
  'named-on-grant': 'the person who makes the grant' };

function docs(list) {
  return list.map((d) => (d.when === 'always' ? d.artifact
    : `${d.artifact} (${d.when})`)).join(', ');
}

// One screen: each field it has, in a fixed order.
function screenBlock(id, s) {
  const lines = [`#### ${code(id)}`, `Performed by: ${WHO[s.person]}.`];
  if (s.verb) lines.push(`Gesture: ${s.verb}.`);
  const does = `${s.period ? 'Once a period. ' : ''}${s.gesture ?? ''}`;
  if (does) lines.push(...wrap(does));
  const add = (label, v) => v && lines.push(...wrap(`${label}: ${v}.`));
  add('Documents', s.documents && docs(s.documents));
  add('Actions', s.actions?.join(', '));
  add('Standing releases', s.standing?.join(', '));
  add('Grants', s.grants?.map((g) => `${g.standing} (${g.person})`)
    .join(', '));
  add('People', s.persons?.join(', '));
  add('Held by', s.holds?.join(', '));
  add('Charges', s.charges);
  add('Review', s.review);
  add('Shows', s.shows?.join(', '));
  add('Filters', s.filters?.join(', '));
  add('A piece leaves when', s.leaves);
  if (s.renews) lines.push(...wrap(`Renews: ${s.note}`));
  if (s.on !== undefined) {
    lines.push(`On is level ${s.on}, off is level ${s.off}; `
      + `default ${s.default}.`, ...wrap(`Level 0: ${s.level0}`));
  }
  if (id === 'plan') {
    lines.push(...wrap('A release is created only when its base document '
      + 'is on the screen for that client.'));
  }
  return lines;
}

function settingBlocks(settings) {
  return Object.entries(settings).map(([id, r]) => {
    const dflt = r.default === null ? 'none chosen' : r.default;
    return [`#### ${code(id)}`,
      ...wrap(`Options: ${r.options.join(', ')}. Default: ${dflt}.`),
      ...wrap(`${r.note} ${r.also ?? ''}`),
      ...(r.creates ? wrap(`Creates ${r.creates} on the plan screen only `
        + `when the setting is "${r.when}".`) : [])];
  });
}

const STANDING_NOTE = wrap('A standing release with no base document is '
  + 'created only by the named person\'s own grant, never by the plan '
  + 'screen.');

function screensOf(id, screens) {
  return Object.entries(screens).filter(([, s]) =>
    (s.documents ?? []).some((x) => x.artifact === id)).map(([k]) => k);
}

function whereBlock(id, row, d, svc) {
  if (svc === 'agency-only') return 'not in the product';
  const on = screensOf(id, d.product.screens);
  if (on.length) return on.join(', ');
  if (row.releasedBy === 'show') return 'shown to the client';
  return row.release ? 'queue, with the action it feeds' : 'none';
}

function needsLine(row) {
  const plain = (row.needs ?? []).map((n) => n.artifact);
  const cond = (row.needsWhen ?? []).map((n) =>
    `${n.artifact} (${n.whenId})`);
  return [...plain, ...cond].join(', ') || 'none';
}

function approvalText(row) {
  return row.waivedBy?.length
    ? `${row.clientApproval}, waived by ${row.waivedBy.join(', ')}`
    : row.clientApproval;
}

function releaser(row) {
  return row.releaseSeat ? `${row.releasedBy} (${row.releaseSeat})`
    : row.releasedBy;
}

function lifeBlocks(d) {
  const out = [];
  for (const s of d.services) {
    for (const id of s.artifacts) {
      const row = d.life.artifacts[id];
      if (!row) continue;
      out.push([`#### ${code(id)}`,
        `Service: ${s.id}. Cadence: ${row.cadence}.`,
        ...wrap(`Client approval: ${approvalText(row)}. Release: `
          + `${row.release ? `yes, by ${releaser(row)}` : 'no'}.`),
        ...wrap(`Screen: ${whereBlock(id, row, d, s.id)}.`),
        ...wrap(`Needs: ${needsLine(row)}.`)]);
    }
  }
  return out;
}

const INTRO = [
  '# The product policy map', '',
  'Generated from `org/` by `tools/gen-product-policy.mjs`; do not edit.',
  'Each action class says who may carry it out at each level: `alone`,',
  '`standing` (inside a standing release the client made) or `person`.',
  '`Person` is who releases: `client` (the client\'s own user) or the',
  'managing director\'s seat, shown as host queue `operator`.',
  '`In product: no` is the agency\'s own sales, staffing, tooling and',
  'billing, which the product does not do.',
];

// Sections of blocks: [heading, blocks]. A heading stays with its block.
export function sections(d) {
  const order = ['all', ...d.agents];
  const byAgent = order.map((a) => [`### ${a}`,
    d.classes.filter((c) => c.owner === a).map(classBlock)])
    .filter(([, b]) => b.length);
  return [['## Action classes', byAgent],
    ['## Standing releases', [['', [STANDING_NOTE,
      ...d.standing.map(standingBlock)]]]],
    ['## Never automatic', [['', d.never.map(neverBlock)]]],
    ['## Settings', [['', settingBlocks(d.product.settings ?? {})]]],
    ['## Screens', [['', Object.entries(d.product.screens)
      .map(([id, x]) => screenBlock(id, x))]]],
    ['## Services', [['', d.services.map((s) =>
      serviceBlock(s, d.services))]]],
    ['## Conditional needs', [['', whenBlocks(d.life)]]],
    ['## Lifecycle', [['', lifeBlocks(d)]]]];
}

export function chunks(d) {
  const out = [];
  for (const [head, groups] of sections(d)) {
    let pending = [head];
    for (const [sub, blocks] of groups) {
      if (sub) pending.push(sub);
      for (const b of blocks) {
        out.push([...pending.flatMap((h) => [h, '']), ...b]);
        pending = [];
      }
    }
  }
  return out;
}

export function pages(d) {
  const files = [[]];
  for (const c of chunks(d)) {
    const cur = files[files.length - 1];
    const size = cur.reduce((n, x) => n + x.length + 1, 0);
    if (cur.length > 0 && size + c.length > PAGE) files.push([c]);
    else cur.push(c);
  }
  return files;
}

export function fileName(i) {
  return i === 0 ? 'product-policy.md' : `product-policy-${i + 1}.md`;
}

export function render(d) {
  const files = pages(d);
  return files.map((chs, i) => {
    const head = i === 0 ? INTRO : [`# The product policy map, part ${i + 1}`];
    const part = files.length > 1
      ? [`Part ${i + 1} of ${files.length}.`] : [];
    const lines = [...head, '', ...part, ...(part.length ? [''] : []),
      ...chs.flatMap((c) => [...c, ''])];
    return [fileName(i), lines.join('\n').replace(/\n+$/, '\n')];
  });
}
