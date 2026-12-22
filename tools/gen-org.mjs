#!/usr/bin/env node
// Writes packages/contract/src/marketing-org.ts from the org data.
// `--check` writes nothing and exits 1 when the file on disk differs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const OUT_PATH = 'packages/contract/src/marketing-org.ts';
export const INDEX_PATH = 'packages/contract/src/index.ts';
const WIDTH = 80;
const IDENT = /^[A-Za-z_][A-Za-z0-9_]*$/;

// Renders a JSON value as TypeScript, wrapping at 80 columns. `indent`
// is the indent of the current line, `used` the columns already taken on
// it, `tail` what follows. `force` breaks the first level.
function render(v, indent, used, tail, force = false) {
  if (v === null || typeof v !== 'object') return JSON.stringify(v);
  const arr = Array.isArray(v);
  const entries = arr ? v.map((x) => [null, x]) : Object.entries(v);
  if (entries.length === 0) return arr ? '[]' : '{}';
  const parts = entries.map(([k, x]) => item(k, x, 0, 0, ''));
  const flat = arr ? `[${parts.join(', ')}]` : `{ ${parts.join(', ')} }`;
  if (!force && used + flat.length + tail.length <= WIDTH) return flat;
  const pad = ' '.repeat(indent + 2);
  const body = entries.map(([k, x]) =>
    pad + item(k, x, indent + 2, indent + 2, ',') + ',');
  const end = ' '.repeat(indent) + (arr ? ']' : '}');
  return `${arr ? '[' : '{'}\n${body.join('\n')}\n${end}`;
}

function item(key, x, indent, used, tail) {
  const name = key === null ? ''
    : `${IDENT.test(key) ? key : JSON.stringify(key)}: `;
  return name + render(x, indent, used + name.length, tail);
}

function constant(name, rows) {
  const body = render(rows, 0, 0, ' as const;', true);
  return `export const ${name} = ${body} as const;\n`;
}

function zodEnum(name, ids, doc) {
  if (ids.length === 0) {
    return `/** ${doc} */\nexport const ${name} = z.never();\n`
      + `export type ${name} = z.infer<typeof ${name}>;\n`;
  }
  const lines = ids.map((id) => `  ${JSON.stringify(id)},`).join('\n');
  return `/** ${doc} */\nexport const ${name} = z.enum([\n${lines}\n]);\n`
    + `export type ${name} = z.infer<typeof ${name}>;\n`;
}

function need(ok, what) {
  if (!ok) throw new Error(`org data: ${what}`);
}

function agentRow(a) {
  return { id: a.id, title: a.title, group: a.group,
    reportsTo: a.reportsTo ?? null, manages: a.manages ?? [] };
}

function artifactRow(a) {
  const consumers = a.consumers?.length === 1 && a.consumers[0] === 'all'
    ? 'all' : a.consumers ?? [];
  return { id: a.id, name: a.name, stage: a.stage, producer: a.producer,
    inProduct: a.inProduct, consumers, reviewers: a.reviewers ?? [],
    signOff: a.signOff ?? null,
    ...(a.settledBy ? { settledBy: a.settledBy } : {}),
    approval: a.approval ? { by: a.approval.by, when: a.approval.when }
      : null };
}

/** The client acts that close a record, and the records the client
 * picks among: no other artifact may name one. */
const SETTLED_BY = ['client-pick'];
const CLIENT_PICKED = ['concept-cards', 'card-preview'];

function checkSettled(a) {
  if (a.settledBy === undefined) return;
  need(SETTLED_BY.includes(a.settledBy),
    `${a.id}: unknown settledBy ${a.settledBy}`);
  need(CLIENT_PICKED.includes(a.id), `${a.id}: the client does not pick it`);
  need(a.signOff === null, `${a.id}: a sign-off seat and settledBy`);
}

const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// Refuses an id that is not kebab-case and an id used twice.
function checkIds(kind, ids) {
  const seen = new Set();
  for (const id of ids) {
    need(KEBAB.test(id), `${kind} id "${id}" is not kebab-case`);
    need(!seen.has(id), `duplicate ${kind} id "${id}"`);
    seen.add(id);
  }
}

// The stage file of the contract package that holds an artifact.
const REACH = new Set(['social-media-manager', 'seo-specialist',
  'community-manager', 'trend-analyst']);
const RESULTS = new Set(['optimisation', 'reporting', 'operations']);
export function stageFile(a) {
  if (a.stage === 'execution') return REACH.has(a.producer) ? 'reach'
    : 'convert';
  return RESULTS.has(a.stage) ? 'results' : a.stage;
}

function checkRefs(agents, stages, arts) {
  const ids = new Set(agents.map((a) => a.id));
  const known = (id, what) =>
    need(ids.has(id), `${what}: ${id} is not an agent`);
  for (const a of agents) {
    if (a.reportsTo) known(a.reportsTo, `${a.id} reportsTo`);
    a.manages.forEach((m) => known(m, `${a.id} manages`));
  }
  for (const x of arts) {
    need(stages.includes(x.stage), `${x.id}: unknown stage ${x.stage}`);
    known(x.producer, `${x.id} producer`);
    if (x.consumers !== 'all') {
      x.consumers.forEach((c) => known(c, `${x.id} consumer`));
    }
    x.reviewers.forEach((r) => known(r, `${x.id} reviewer`));
    if (x.signOff) known(x.signOff, `${x.id} signOff`);
    if (x.approval) known(x.approval.by, `${x.id} approval`);
    checkSettled(x);
  }
}

function rulesRow(org) {
  const r = org.rules ?? {};
  const major = r.majorStrategy ?? {};
  return {
    majorStrategy: { note: major.note ?? '', any: major.any ?? [] },
    defaultReleaseLevel: r.releaseLevels?.default ?? 1,
  };
}

const HEADER = [
  '// GENERATED by tools/gen-org.mjs from org/org.json and',
  '// org/artifacts.json. Do not edit: run `pnpm gen` instead.',
  '// This file may pass 300 lines: it is data, and is never split.',
  'import { z } from "zod";',
  '',
];

function assertWidth(text) {
  for (const l of text.split('\n')) {
    need(l.length <= WIDTH, `output line over ${WIDTH} characters: ${l}`);
  }
}

export function generate(org, catalogue) {
  const agents = org.agents.map(agentRow);
  const stageIds = [...org.stages, ...(org.supportStages ?? [])]
    .map((s) => s.id);
  const arts = catalogue.artifacts.map(artifactRow);
  checkIds('agent', agents.map((a) => a.id));
  checkIds('artifact', arts.map((a) => a.id));
  checkIds('stage', stageIds);
  checkRefs(agents, stageIds, arts);
  for (const a of arts) need(typeof a.inProduct === 'boolean',
    `${a.id}: inProduct is not true or false`);
  const files = Object.fromEntries(arts.map((a) => [a.id, stageFile(a)]));
  const whens = [...new Set(arts.flatMap((a) =>
    a.approval ? [a.approval.when] : []))].sort();
  const stages = org.stages.map((s) => ({ id: s.id, steps: s.steps ?? [] }));
  const support = (org.supportStages ?? [])
    .map((s) => ({ id: s.id, note: s.note ?? '' }));
  const text = [
    ...HEADER,
    zodEnum('MarketingAgentId', agents.map((a) => a.id),
      'The id of one of the agents.'),
    zodEnum('MarketingArtifactId', arts.map((a) => a.id),
      'The id of one hand-off artifact in the catalogue.'),
    zodEnum('MarketingStageId', stageIds,
      'A stage of the client lifecycle, support stages included.'),
    zodEnum('MarketingApprovalWhen', whens,
      'When the catalogue asks for an approval beyond the sign-off.'),
    zodEnum('MarketingSettledBy', SETTLED_BY,
      'The client act that closes a record no seat signs.'),
    '/** The agents: title, group and place in the org chart. */',
    constant('MARKETING_AGENTS', agents),
    '/** The catalogue of artifacts: who makes, reads, reviews, signs. */',
    constant('MARKETING_ARTIFACTS', arts),
    '/** The stages of a client, with the steps of each. */',
    constant('MARKETING_STAGES', stages),
    '/** Stages that run beside the client lifecycle. */',
    constant('MARKETING_SUPPORT_STAGES', support),
    '/** Rules kept as data: major strategies, default release level. */',
    constant('MARKETING_RULES', rulesRow(org)),
    '/** The contract stage file that holds each artifact\'s schema. */',
    constant('MARKETING_STAGE_FILE', files),
  ].join('\n');
  assertWidth(text);
  return text;
}

function parseRoot(argv) {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const i = argv.indexOf('--root');
  if (i < 0) return path.resolve(here, '..');
  if (!argv[i + 1]) throw new Error('--root needs a directory');
  return path.resolve(argv[i + 1]);
}

// The barrel file: primitives first, then every marketing-*.ts, sorted.
export function generateIndex(files) {
  const mods = files.filter((f) => /^marketing-.+\.ts$/.test(f)
    && !f.endsWith('.test.ts')).map((f) => f.replace(/\.ts$/, '')).sort();
  const names = files.includes('primitives.ts') ? ['primitives', ...mods]
    : mods;
  return [
    '// GENERATED by tools/gen-org.mjs from the files in this folder.',
    '// Do not edit: run `pnpm gen` instead.',
    ...names.map((n) => `export * from "./${n}";`),
    '',
  ].join('\n');
}

function srcFiles(root) {
  const dir = path.join(root, path.dirname(OUT_PATH));
  const have = fs.existsSync(dir) ? fs.readdirSync(dir) : [];
  return [...new Set([...have, path.basename(OUT_PATH)])];
}

export function main(argv) {
  const root = parseRoot(argv);
  const read = (f) => JSON.parse(
    fs.readFileSync(path.join(root, 'org', f), 'utf8'));
  let text;
  try {
    text = generate(read('org.json'), read('artifacts.json'));
  } catch (e) {
    console.error(e.message);
    return 1;
  }
  const outputs = [[OUT_PATH, text],
    [INDEX_PATH, generateIndex(srcFiles(root))]];
  if (argv.includes('--check')) return check(root, outputs);
  for (const [rel, body] of outputs) {
    const out = path.join(root, rel);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, body);
    console.log(`wrote ${rel}`);
  }
  return 0;
}

// Writes nothing; names every generated file that is stale.
function check(root, outputs) {
  let bad = 0;
  for (const [rel, body] of outputs) {
    const out = path.join(root, rel);
    const disk = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : null;
    if (disk === body) continue;
    const missing = rel === INDEX_PATH && disk !== null
      ? body.split('\n').filter((l) => l.startsWith('export')
        && !disk.includes(l)).map((l) => l.slice(17, -2)) : [];
    const more = missing.length ? ` (not exported: ${missing.join(', ')})`
      : '';
    console.error(`${rel} is out of date: run pnpm gen${more}`);
    bad += 1;
  }
  if (bad === 0) console.log('generated files are up to date');
  return bad === 0 ? 0 : 1;
}

if (process.argv[1]
  && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
