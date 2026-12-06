// Cross-checks that every artifact and agent has all of its files.
import fs from 'node:fs';
import path from 'node:path';
import { STATUS_WORDS } from './frame-lines.mjs';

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

function oneArtifact(root, a) {
  const at = `artifact ${a.id}`;
  const out = [];
  const need = (ok, what) => { if (!ok) out.push(`${at}: ${what}`); };
  need(has(root, `skills/${a.producer}/templates/${a.id}.md`),
    `no template skills/${a.producer}/templates/${a.id}.md`);
  const ex = exampleFor(root, a.producer, a.id);
  need(ex !== null, `no example in skills/${a.producer}/examples`);
  if (ex !== null) {
    need(finished(root, a.producer, a.id, ex),
      `example ${ex} is not a finished artifact (no standard Status)`);
  }
  need(has(root, `packages/contract/src/marketing-art-${a.id}.ts`),
    `no schema packages/contract/src/marketing-art-${a.id}.ts`);
  need(has(root,
    `packages/contract/tests/fixtures/marketing/${a.id}.json`),
  'no fixture packages/contract/tests/fixtures/marketing/' + `${a.id}.json`);
  return out;
}

/** Every artifact has its template, example, schema file and fixture. */
export const checkArtifactFiles = (root, arts) =>
  arts.flatMap((a) => oneArtifact(root, a));

/** Every agent has a pack, a definition and a model; no stray model. */
export function checkAgentFiles(root, agents, runtime) {
  const out = [];
  const ids = new Set(agents.map((a) => a.id));
  const models = runtime?.models ?? {};
  for (const a of agents) {
    if (!has(root, `skills/${a.id}/SKILL.md`)) {
      out.push(`agent ${a.id}: no pack skills/${a.id}/SKILL.md`);
    }
    if (!has(root, `agents/${a.id}/agent.md`)) {
      out.push(`agent ${a.id}: no definition agents/${a.id}/agent.md`);
    }
    if (typeof models[a.id] !== 'string' || models[a.id] === '') {
      out.push(`agent ${a.id}: no model in org/runtime.json`);
    }
  }
  for (const k of Object.keys(models).filter((x) => !ids.has(x))) {
    out.push(`org/runtime.json: "${k}" is not an agent`);
  }
  return out;
}
