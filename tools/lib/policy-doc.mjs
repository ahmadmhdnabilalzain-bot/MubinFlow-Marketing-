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
const code = (id) => `\`${id}\``;

function classBlock(c) {
  return [`#### ${code(c.id)}`, ...wrap(c.what),
    `Agent: ${c.owner}. Kind: ${c.kind}. In product: ${yes(c.inProduct)}.`,
    `Cells: level 0 ${c.level0}, level 1 ${c.level1}, level 2 ${c.level2}.`,
    `Standing release: ${none(c.standing)}. Person: ${none(c.person)}.`];
}

function standingBlock(s) {
  return [`#### ${code(s.id)}`, `${s.name}.`,
    `Agent: ${s.owner}. In product: ${yes(s.inProduct)}.`,
    `Based on: ${none(s.basedOn)}. From level ${s.fromLevel}.`,
    ...wrap(`Must state: ${s.mustState.join(', ')}.`)];
}

function neverBlock(n) {
  return [`#### ${code(n.id)}`, ...wrap(n.what), `Person: ${n.person}.`];
}

function whenBlocks(life) {
  const out = [];
  for (const [id, row] of Object.entries(life.artifacts)) {
    for (const n of row.needsWhen ?? []) {
      const h = n.holdsWhen === 'agent' ? 'the producing agent only'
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
    ...wrap(`Documents: ${names}.`)];
}

const WHO = { client: 'the client', 'named-on-item': 'the person the held '
  + 'item names' };

function docs(list) {
  return list.map((d) => (d.when === 'always' ? d.artifact
    : `${d.artifact} (${d.when})`)).join(', ');
}

function docScreen(id, s, lead = '') {
  return [`#### ${code(id)}`, `Performed by: ${WHO[s.person]}.`,
    ...wrap(`${lead}${s.gesture}`),
    ...wrap(`Documents: ${docs(s.documents)}.`)];
}

function screenBlocks(p) {
  const s = p.screens;
  const who = (id) => `Performed by: ${WHO[s[id].person]}.`;
  return [docScreen('intake', s.intake), docScreen('setup', s.setup),
    [...docScreen('plan', s.plan, 'Once a period. '),
      ...wrap(`Standing releases: ${s.plan.standing.join(', ')}.`),
      ...wrap('A release is created only when its base document is on the '
        + 'screen for that client.')],
    [...docScreen('batch', s.batch, 'Review on. '),
      ...wrap(`Actions: ${s.batch.actions.join(', ')}.`)],
    [`#### ${code('flagged')}`, who('flagged'), ...wrap(s.flagged.gesture),
      ...wrap(`Held by: ${s.flagged.holds.join(', ')}.`)],
    [`#### ${code('link')}`, who('link'), ...wrap(s.link.gesture)],
    [`#### ${code('switch')}`, who('switch'),
      `On is level ${s.switch.on}, off is level ${s.switch.off}; `
      + `default ${s.switch.default}.`,
    ...wrap(`Level 0: ${s.switch.level0}`)]];
}

const STANDING_NOTE = wrap('A standing release with no base document is '
  + 'created only by the named person\'s own grant, never by the plan '
  + 'screen.');

const INTRO = [
  '# The product policy map', '',
  'Generated from `org/` by `tools/gen-product-policy.mjs`; do not edit.',
  'Each action class says who may carry it out at each level: `alone`,',
  '`standing` (inside a standing release the client made) or `person`.',
  '`Person` is the kind of person who releases: `client` or `operator`.',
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
    ['## Screens', [['', screenBlocks(d.product)]]],
    ['## Services', [['', d.services.map((s) =>
      serviceBlock(s, d.services))]]],
    ['## Conditional needs', [['', whenBlocks(d.life)]]]];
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
