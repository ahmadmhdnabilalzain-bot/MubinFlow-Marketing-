// The gate over the practice clients. The module may take real clients
// only when the last full round passed on the prompts, guides, tools and
// model as they are now.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { modelOfAgent } from './agent-model.mjs';

export const PASS_MARK = 90;
export const ROUND_SIZE = 20;
export const ROUND_DIR = 'docs/verification/practice-clients';
/** Transcripts and judgements: never pushed (the repository is public). */
export const PRIVATE_DIR = 'jobs/practice-clients/private';
/** The models the interview runs on: its two agents' own (5dh). A change
 * of either voids the round. */
export const INTERVIEW_MODELS = ['client-onboarding', 'account-manager']
  .map(modelOfAgent).join(' ');

const HERE = path.resolve(fileURLToPath(import.meta.url), '../../..');
const CONTRACT = 'packages/contract/src/marketing-intake-chat.ts';
export const SERVICES = [...readFileSync(path.join(HERE, CONTRACT), 'utf8')
  .match(/MARKETING_SIGNUP_SERVICES = \[([^\]]*)\]/)[1]
  .matchAll(/"([a-z-]+)"/g)].map((m) => m[1]);

/** Where the interview's words and code live: folder, names that count. */
const SOURCES = [
  ['packages/marketing/src/marketing/services', /^intake-chat.*\.ts$/],
  ['packages/runner/src',
    /^(intake-|positioning-seat|prompt\.|tool-rules).*\.ts$/],
  ['org/intake', /./],
  // the interview's tools (order_pictures and what it runs)
  ['packages/marketing/src/marketing/services',
    /^toolhost-(pictures|walk|stills|store|material)\.ts$/],
  ['packages/web-capture/src', /^(walk.*|store-page)\.ts$/],
  ['packages/video-tools/src', /^stills\.ts$/],
  ['packages/contract/src', /^marketing-tools-material\.ts$/],
  ['agents/client-onboarding', /./],
  ['agents/account-manager', /./],
];

function filesUnder(root, dir, name) {
  const at = path.join(root, dir);
  if (!existsSync(at)) return [];
  return readdirSync(at).flatMap((f) => {
    const rel = `${dir}/${f}`;
    if (statSync(path.join(root, rel)).isDirectory()) {
      return filesUnder(root, rel, name);
    }
    return name.test(f) ? [rel] : [];
  });
}

/** The packs the two agents' files name. */
function packsOf(root) {
  return ['client-onboarding', 'account-manager'].flatMap((id) => {
    const file = path.join(root, 'agents', id, 'agent.md');
    if (!existsSync(file)) return [];
    return [...readFileSync(file, 'utf8')
      .matchAll(/"\.\.\/\.\.\/(skills\/[a-z0-9-]+)"/g)].map((m) => m[1]);
  });
}

export function interviewFingerprint(root, model = INTERVIEW_MODELS) {
  const named = new Set([...packsOf(root), 'skills/client-onboarding']);
  const sources = [...SOURCES, ...[...named].map((d) => [d, /./])];
  const files = [...new Set(sources.flatMap(([d, n]) =>
    filesUnder(root, d, n)))].sort();
  const hash = createHash('sha256').update(model);
  for (const f of files) {
    hash.update(f).update(readFileSync(path.join(root, f)));
  }
  return hash.digest('hex').slice(0, 16);
}

/** 90 of 100, nothing that matters guessed in what was sold. */
export function conversationPass({ ending, score, guesses }) {
  if (ending === 'broke' || score < PASS_MARK) return false;
  return ending !== 'approved' || !guesses.some((g) => g.matters);
}

/** Why the last round does not open the module; empty when it does. */
export function roundProblems(round, fingerprint, keptIds) {
  if (!round) return ['no round has been run'];
  const out = [];
  if (round.fingerprint !== fingerprint) {
    out.push('the last round is old: the interview changed since');
  }
  const fresh = round.results.filter((r) => !r.kept);
  if (fresh.length < ROUND_SIZE) {
    out.push(`${fresh.length} new clients, ${ROUND_SIZE} are needed`);
  }
  for (const s of SERVICES) {
    if (!round.results.some((r) => r.service === s)) {
      out.push(`no client of service ${s}`);
    }
  }
  for (const id of keptIds) {
    if (!round.results.some((r) => r.clientId === id)) {
      out.push(`kept client ${id} was not run`);
    }
  }
  for (const r of round.results) {
    if (!conversationPass(r)) out.push(`${r.clientId} did not pass`);
  }
  return out;
}

/** A string's chunks, each short enough for one line of JSON. */
function chunks(text, max = 48) {
  const out = [''];
  for (const ch of text) {
    if (JSON.stringify(out.at(-1) + ch).length - 2 > max) out.push('');
    out[out.length - 1] += ch;
  }
  return out;
}

/** JSON within the 80-character rule: a long string is filed in parts. */
export function filedText(value) {
  return `${JSON.stringify(value, (_k, v) => typeof v === 'string'
    && JSON.stringify(v).length > 50 ? { '~': chunks(v) } : v, 2)}\n`;
}

export function unfiled(value) {
  if (Array.isArray(value)) return value.map(unfiled);
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value['~'])) return value['~'].join('');
  return Object.fromEntries(Object.entries(value)
    .map(([k, v]) => [k, unfiled(v)]));
}

const json = (f) => unfiled(JSON.parse(readFileSync(f, 'utf8')));

/** The filed clients, and the last full round, if any. */
export function readFiled(root, folder = ROUND_DIR) {
  const dir = path.resolve(root, folder);
  const at = path.join(dir, 'clients');
  const clients = existsSync(at) ? readdirSync(at)
    .filter((f) => f.endsWith('.json')).map((f) => json(path.join(at, f)))
    : [];
  const last = path.join(dir, 'last-round.json');
  return { clients, round: existsSync(last) ? json(last) : undefined };
}

/** What keeps the module from real clients, as the tree stands. */
export function releaseProblems(root, model = INTERVIEW_MODELS) {
  const { clients, round } = readFiled(root);
  return roundProblems(round, interviewFingerprint(root, model),
    clients.filter((c) => c.kept).map((c) => c.client.id));
}
