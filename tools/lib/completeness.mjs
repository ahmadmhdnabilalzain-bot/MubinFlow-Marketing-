// Cross-checks that every artifact and agent has all of its files.
import fs from 'node:fs';
import path from 'node:path';
import { STATUS_WORDS } from './frame-lines.mjs';
import { templatePack } from './held-packs.mjs';

const has = (root, rel) => fs.existsSync(path.join(root, rel));

function readText(root, rel) {
  try {
    return fs.readFileSync(path.join(root, rel), 'utf8');
  } catch {
    return '';
  }
}

// Example files of a producer: the title line names the artifact in
// backticks, or the file name holds its id between hyphens.
function exampleFor(root, producer, id) {
  const dir = `skills/${producer}/examples`;
  if (!has(root, dir)) return null;
  const names = fs.readdirSync(path.join(root, dir))
    .filter((n) => n.endsWith('.md'));
  return names.find((n) => {
    const text = readText(root, `${dir}/${n}`);
    const title = text.split('\n').find((l) => /^# /.test(l)) ?? '';
    return title.includes(`\`${id}\``)
      || `-${n.slice(0, -3)}-`.includes(`-${id}-`);
  }) ?? null;
}

function finished(root, producer, id, name) {
  const text = readText(root, `skills/${producer}/examples/${name}`);
  const line = text.split('\n').find((l) => l.startsWith('- Status:'));
  const word = line?.replace('- Status:', '').trim().toLowerCase();
  return STATUS_WORDS.includes(word ?? '');
}

/** Whether an agent's pack is not written yet (org/packs.json). */
export const awaiting = (packs, id) => packs?.[id]?.awaitingPack === true;

function oneArtifact(root, a, packs) {
  const at = `artifact ${a.id}`;
  const out = [];
  const need = (ok, what) => { if (!ok) out.push(`${at}: ${what}`); };
  if (!awaiting(packs, a.producer)) {
    const pack = templatePack(root, packs, a.producer, a.id);
    need(has(root, `skills/${pack}/templates/${a.id}.md`),
      `no template skills/${pack}/templates/${a.id}.md`);
    const ex = exampleFor(root, pack, a.id);
    need(ex !== null, `no example in skills/${pack}/examples`);
    if (ex !== null) {
      need(finished(root, pack, a.id, ex),
        `example ${ex} is not a finished artifact (no standard Status)`);
    }
  }
  need(has(root, `packages/contract/src/marketing-art-${a.id}.ts`),
    `no schema packages/contract/src/marketing-art-${a.id}.ts`);
  need(has(root,
    `packages/contract/tests/fixtures/marketing/${a.id}.json`),
  'no fixture packages/contract/tests/fixtures/marketing/' + `${a.id}.json`);
  return out;
}

/** Every artifact has its template, example, schema file and fixture;
 * the template and example wait for a pack that is not written yet. */
export const checkArtifactFiles = (root, arts, packs = {}) =>
  arts.flatMap((a) => oneArtifact(root, a, packs));

// A pack that is not written yet has no pack and no definition, and its
// row says so; once the pack exists the row must stop saying it.
function packProblems(root, a, packs) {
  const out = [];
  const pack = has(root, `skills/${a.id}/SKILL.md`);
  const wait = awaiting(packs, a.id);
  if (wait && pack) {
    out.push(`agent ${a.id}: its pack exists; remove awaitingPack from `
      + 'org/packs.json');
  }
  if (!pack && !wait) {
    out.push(`agent ${a.id}: no pack skills/${a.id}/SKILL.md`);
  }
  const def = has(root, `agents/${a.id}/agent.md`);
  if (wait && def) {
    out.push(`agent ${a.id}: awaits its pack, so it has no definition`);
  }
  if (!wait && !def) {
    out.push(`agent ${a.id}: no definition agents/${a.id}/agent.md`);
  }
  return out;
}

/** Every agent has a pack, a definition and a model; no stray model. */
export function checkAgentFiles(root, agents, runtime, packs = {}) {
  const out = [];
  const ids = new Set(agents.map((a) => a.id));
  const models = runtime?.models ?? {};
  for (const a of agents) {
    out.push(...packProblems(root, a, packs));
    if (typeof models[a.id] !== 'string' || models[a.id] === '') {
      out.push(`agent ${a.id}: no model in org/runtime.json`);
    }
  }
  for (const k of Object.keys(models).filter((x) => !ids.has(x))) {
    out.push(`org/runtime.json: "${k}" is not an agent`);
  }
  return out;
}

/** A document whose maker changed keeps its template and example with
 * the old maker until the new maker's pack takes them: `handedOver` on
 * the old maker's row names it and the new maker. */
export function checkHandedOver(root, arts, packs) {
  const out = [];
  for (const [old, row] of Object.entries(packs)) {
    for (const h of row.handedOver ?? []) {
      const at = `packs ${old}: handedOver ${h.artifact}`;
      const art = arts.find((a) => a.id === h.artifact);
      if (!art) out.push(`${at} is not an artifact`);
      else if (art.producer !== h.to) {
        out.push(`${at} names ${h.to}, but ${art.producer} makes it`);
      } else if (!awaiting(packs, h.to)) {
        out.push(`${at}: ${h.to} has its pack; move the template and `
          + 'example there and remove the row');
      }
      if (!has(root, `skills/${old}/templates/${h.artifact}.md`)) {
        out.push(`${at}: no template left in skills/${old}/templates`);
      }
    }
  }
  return out;
}
