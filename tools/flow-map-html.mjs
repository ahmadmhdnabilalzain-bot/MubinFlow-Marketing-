#!/usr/bin/env node
// Renders docs/flow-map/flow.json as docs/flow-map/index.html (LEDGER
// 4ln): one lane per step, in order, with its agents and models, what
// it passes on, its gates, where the client is touched, and the gaps
// in red. It reads flow.json only and holds no sentence about the
// flow: plain HTML, CSS and inline SVG, no script, works offline.
//   node tools/flow-map-html.mjs           write the page
//   node tools/flow-map-html.mjs --check   fail if the page is stale
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CSS } from './lib/flow-map-css.mjs';
import { chartSvg } from './lib/flow-graph-svg.mjs';

const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
export const FLOW = 'docs/flow-map/flow.json';
export const PAGE = 'docs/flow-map/index.html';

/** flow.json breaks long text into lines; join them back. */
const join = (v) => (Array.isArray(v) ? v.reduce((a, l) => (a === ''
  || a.endsWith('/') ? a + l : `${a} ${l}`), '') : String(v ?? ''));
const esc = (v) => join(v).replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const short = (m) => (m ?? 'no model').replace(/^claude-/, '');
const chips = (xs) => xs.map((x) => `<span class="chip">${x}</span>`)
  .join('');

const ARROW = '<svg class="arrow" width="20" height="22" viewBox="0 0 20 ' +
  '22" aria-hidden="true"><path d="M10 0v16M4 10l6 8 6-8" fill="none" ' +
  'stroke="currentColor" stroke-width="2"/></svg>';

function requirement(r) {
  const code = r.probes.map((p) => `<code>${esc(p.label)}</code>`)
    .join(' ');
  const why = r.proven ? '' : ` &mdash; ${esc(r.gap)}`;
  return `<li class="${r.proven ? 'ok' : 'no'}">${esc(r.ledger)}: ` +
    `${esc(r.text)}${why}${r.proven ? `<br>${code}` : ''}</li>`;
}

function passes(s) {
  const out = s.passes.map((p) => `<div class="pass"><b>` +
    `${esc(p.artifact)}</b> &rarr; ${p.to.length ? esc(p.to.join(', '))
      : 'no later step needs it'}</div>`);
  const recs = s.records.map((r) => `needs record: ${esc(r)}`);
  return out.join('') + chips(recs);
}

function lane(s) {
  const gates = s.gates.map((g) => `<span class="chip">${esc(g.fn)}` +
    `${g.found ? '' : ' (MISSING)'}</span>`).join('');
  const agents = s.agents.map((a) => `<span class="chip">${esc(a.role)} ` +
    `<small>${esc(short(a.model))}</small></span>`).join('');
  const actors = s.actors.length ? `<div class="client">client: ` +
    `${esc(s.clientSees)}</div>` : `<div class="client">client sees: ` +
    `${esc(s.clientSees)}</div>`;
  return `<section class="lane ${s.status}"><h2><span class="n">` +
    `${s.order}</span>${esc(s.title)}<span class="badge ${s.status}">` +
    `${s.status}</span></h2>${actors}<div class="cols"><div>` +
    `<h3>Requirements</h3><ul>${s.requirements.map(requirement)
      .join('')}</ul></div><div><h3>Agents and models</h3>` +
    `${agents || '<span class="chip">none</span>'}<h3>Passes on</h3>` +
    `${passes(s) || '<span class="chip">nothing</span>'}` +
    `<h3>Gates in code</h3>${gates || '<span class="chip">none</span>'}` +
    '</div></div></section>';
}

function gapList(map) {
  const items = map.gaps.map((g) => `<li class="no">${esc(g.step ??
    g.pack ?? g.role)}: ${esc(g.gap)}</li>`).join('');
  return `<section class="gaps"><h2>Gaps the code reports ` +
    `(${map.gaps.length})</h2><ul>${items}</ul></section>`;
}

const probeLine = (p) => {
  const [, file, name] = /^(.*) (\S+)$/.exec(join(p.label)) ?? [];
  return `<code>${esc(file ?? join(p.label))}</code><br>` +
    `<code>export: ${esc(name ?? '')}</code><br>` +
    `<code>test: ${esc(p.test ?? '')}</code>`;
};

function proofItem(r) {
  const probes = r.probes.map(probeLine).join('<br>');
  return `<li class="${r.proven ? 'ok' : 'no'}">${esc(r.ledger ?? '')}: ` +
    `${esc(r.text ?? r.id)}${r.proven ? '' : ` &mdash; ${esc(r.gap)}`}` +
    `${probes ? `<br>${probes}` : ''}</li>`;
}

/** Per node, split, loop and approval: its proof, file:export:test. */
function proofs(graph) {
  const els = [...graph.nodes.map((n) => ({ name: n.label, kind: n.kind,
    state: n.state, proof: n.proof })), ...graph.edges.filter((e) =>
    e.proof.length > 0 && e.kind !== 'approval').map((e) => ({
    name: `${e.from} to ${e.to}: ${e.label ?? e.kind}`, kind: e.kind,
    state: e.state, proof: e.proof }))].filter((x) => x.proof.length);
  return '<div class="proofs"><h2>Proof for each element</h2>' +
    els.map((x) => `<details><summary class="${x.state === 'proven'
      ? '' : 'bad'}">${esc(x.kind)}: ${esc(x.name)} &mdash; ` +
      `${esc(x.state)}</summary><ul>${x.proof.map(proofItem).join('')}` +
      '</ul></details>').join('') + '</div>';
}

/** One tag or sentence per line, no line over 80 characters. */
function tidy(html) {
  return html.replace(/></g, '>\n<').split('\n').flatMap((l) => (l.length
    <= 80 ? [l] : l.match(/.{1,80}(\s|$)|\S+/g).map((x) => x.trimEnd())))
    .join('\n');
}

/** The page for a flow map object. */
export function renderPage(map) {
  const lanes = map.steps.map(lane).join(ARROW);
  const g = map.graph;
  const red = g.nodes.filter((n) => n.state !== 'proven').length
    + g.edges.filter((x) => x.state !== 'proven').length;
  const proven = map.steps.filter((s) => s.status === 'proven').length;
  return tidy(`<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Website job flow</title><style>${CSS}</style></head><body><main>
<h1>Website job flow</h1>
<p class="sub">${esc(map.source)}. ${proven} of ${map.steps.length} ` +
    `steps proven by code and tests. Generated from flow.json; ` +
    `nothing here is written by hand.</p>
<p class="key">Red and dashed: no proof (missing). Dotted back-arrows are
loops; pills are approvals. ${red} elements are red.</p>
${chartSvg(g)}
${proofs(g)}
<div class="steps"><h2>Steps, agents, hand-offs</h2>
<details><summary>Show the 15 steps</summary>${lanes}</details></div>
${gapList(map)}
</main></body></html>
`) + '\n';
}

export function pageProblems(root = HERE) {
  const map = JSON.parse(fs.readFileSync(path.join(root, FLOW), 'utf8'));
  const f = path.join(root, PAGE);
  const disk = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
  return disk === renderPage(map) ? [] : [`${PAGE} differs from ` +
    `${FLOW}: run node tools/flow-map-html.mjs`];
}

function main(argv) {
  if (argv.includes('--check')) {
    const bad = pageProblems();
    for (const b of bad) console.log(`PROBLEM ${b}`);
    if (bad.length === 0) console.log('flow map page is current');
    return bad.length === 0 ? 0 : 1;
  }
  const map = JSON.parse(fs.readFileSync(path.join(HERE, FLOW), 'utf8'));
  fs.writeFileSync(path.join(HERE, PAGE), renderPage(map));
  console.log(`wrote ${PAGE}`);
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1])
  === fileURLToPath(import.meta.url)) process.exitCode = main(
  process.argv.slice(2));
