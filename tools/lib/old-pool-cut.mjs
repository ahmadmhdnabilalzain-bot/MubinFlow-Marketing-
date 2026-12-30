// What the check of owner rule 5dt reads: the old pool's passages of
// eight words, each seat as it is really built, and the code's roads.
import fs from 'node:fs';
import path from 'node:path';
import { ownerLines, wordRuleLines } from './build-role.mjs';

const PASSAGE = 8;
/** Where the old pool lies. */
export const POOL = ['skills', 'knowledge-index'];
/** Texts that are not the old pool though a pack may quote them: the
 * owner's rules, the org data, and the code that writes an agent's file
 * (a pack's owner terms are copies of these, not their source). */
const OURS = ['LEDGER.md', 'org', 'clean-pool', 'tools/lib',
  'packages/contract/src', 'tools/build-agents.mjs'];

// a name in back ticks is an identifier, not a passage
const words = (text) => text.replace(/`[^`\n]*`/g, ' ').toLowerCase()
  .match(/[\p{L}\p{N}]+/gu) ?? [];

function grams(text) {
  const w = words(text);
  const out = [];
  for (let i = 0; i + PASSAGE <= w.length; i += 1) {
    out.push(w.slice(i, i + PASSAGE).join(' '));
  }
  return out;
}

function textsUnder(root, rel) {
  const abs = path.join(root, rel);
  if (!fs.existsSync(abs)) return [];
  if (fs.statSync(abs).isFile()) return [fs.readFileSync(abs, 'utf8')];
  return fs.readdirSync(abs).filter((n) => n !== 'node_modules')
    .filter((n) => !n.endsWith('.png') && !n.endsWith('.jpg'))
    .flatMap((n) => textsUnder(root, path.join(rel, n)));
}

/** The passages only the old pool holds. */
export function poolGrams(root) {
  const out = new Set();
  for (const dir of ['skills']) {
    for (const t of textsUnder(root, dir)) {
      for (const g of grams(t)) out.add(g);
    }
  }
  // the rules as they are rendered, their source split over lines
  const rendered = [...ownerLines(), ...wordRuleLines()].join('\n');
  for (const g of grams(rendered)) out.delete(g);
  for (const rel of OURS) {
    for (const t of textsUnder(root, rel)) {
      for (const g of grams(t)) out.delete(g);
    }
  }
  return out;
}

/** Sentences the generator writes from the org data that a pack also
 * happens to say. */
const OUR_SENTENCES = new Set(['when the piece is a video signed off']);

export const poolHits = (held, text) => grams(text)
  .filter((g) => held.has(g) && !OUR_SENTENCES.has(g));

export const agentIds = (root) => fs.readdirSync(path.join(root, 'agents'))
  .filter((id) => fs.existsSync(path.join(root, 'agents', id, 'agent.md')))
  .sort();

const RUNNER = 'packages/runner/src';

/** A seat's prompt and tool names, built by the runner's own code. */
export async function seatOf(root, id) {
  const at = (f) => path.join(root, RUNNER, f);
  const { readAgentFile } = await import(at('definition.ts'));
  const { buildSystemPrompt } = await import(at('prompt.ts'));
  const { sessionTools, nativeTools } = await import(at('tools.ts'));
  const a = readAgentFile(root, id);
  return { prompt: buildSystemPrompt(a),
    tools: [...sessionTools(a).map((t) => t.name), ...nativeTools(a)] };
}

// (`skills` beside `plugins` is a field of the client's start record)
const ROAD = new RegExp(['["\'`/]skills["\'`/](?!, "plugins")',
  'knowledge-index',
  'knowledge-pool\\.json', 'knowledge_search', 'SKILL\\.md',
  'from ["\']\\./(knowledge|packs|preload|pack-scope)["\']',
  '[Oo]pen (the|its) (service\'s )?pool', 'pool segments',
  // words that send a seat to a page it is not given
  '\\b(in|from) your pack\\b', '[Yy]our pack\'s', 'playbooks? named',
  'knowledge of your service'].join('|'));

/** The lines of one file that reach for the old pool. */
export const roadsIn = (file, text) => text.split('\n')
  .flatMap((l, i) => (ROAD.test(l) ? [`${file}:${i + 1}`] : []));

/** Every code file of the repository outside the pool: not its tests,
 * fixtures or comment lines. */
export function codeRoads(root, files) {
  const code = files.filter((f) => /\.(m?[jt]sx?|py|sh|ya?ml|md)$/.test(f)
    && !/(^|\/)(tests?|fixtures|golden|node_modules)\//.test(f)
    && !/\.test\.|(^|\/)test_/.test(f) && fs.existsSync(path.join(root, f)));
  const comment = /^\s*(\/\/|\*|\/\*|#)/;
  return Object.fromEntries(code.map((f) => {
    const text = fs.readFileSync(path.join(root, f), 'utf8').split('\n')
      .map((l) => (!f.endsWith('.md') && comment.test(l) ? '' : l));
    return [f, roadsIn(f, text.join('\n'))];
  }).filter(([, hits]) => hits.length));
}
