// Ledger build-out, unit U03, second file (LEDGER 4mx): 4af, 4ag, 4aj,
// 4ar, 4bv. Each test fails when its rule is broken; scanners are pure
// functions run on planted text too.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const read = (f) => fs.readFileSync(f, 'utf8');
const tracked = () => execFileSync('git', ['ls-files', '-z'],
  { encoding: 'utf8', maxBuffer: 1 << 28 }).split('\0').filter(Boolean);

// ---- 4af: the rule stays in CLAUDE.md and git ignores key files.
test('4af: CLAUDE.md keeps the public-repository rule', () => {
  const t = read('CLAUDE.md').replace(/\s+/g, ' ');
  assert.match(t, /repository is public until the owner says otherwise/);
  assert.match(t, /no client names, figures or secrets/);
});

test('4af: .gitignore covers key files, not only .env', () => {
  const ign = read('.gitignore').split('\n');
  for (const p of ['*.pem', '*.p12', 'id_rsa', 'id_ed25519',
    'credentials.json']) assert.ok(ign.includes(p), `${p} not ignored`);
});

// ---- 4ag: no password, key or token is asked for in chat. No pack or
// agent file tells a person to paste one into a conversation.
const ASK = new RegExp('(paste|send|share|give|type|enter|provide)[^.\\n]'
  + '{0,40}(password|api key|access token|secret key|passcode)[^.\\n]'
  + '{0,30}(here|in (the )?chat|in this (chat|message|conversation)'
  + '|below|to me)', 'i');

/** Lines of [{ path, text }] that ask for a secret in a chat. */
export function secretAsks(files) {
  return files.flatMap(({ path, text }) => text.split('\n')
    .map((l, i) => (ASK.test(l) ? `${path}:${i + 1}` : null))
    .filter(Boolean));
}

test('4ag: no pack or agent file asks for a secret in chat', () => {
  const files = tracked().filter((f) => /^(skills|agents)\/.*\.md$/
    .test(f) && !f.startsWith('skills/external/'))
    .map((f) => ({ path: f, text: read(f) }));
  assert.ok(files.length > 100);
  assert.deepEqual(secretAsks(files), []);
});

test('4ag: a planted request for a key in chat is found', () => {
  const f = (text) => secretAsks([{ path: 'a.md', text }]);
  assert.deepEqual(f('Ask the client to paste the API key here.'),
    ['a.md:1']);
  assert.deepEqual(f('Please type your password in the chat.'),
    ['a.md:1']);
  assert.deepEqual(f('Keys are saved in the secret form, never chat.'),
    []);
});

// ---- 4aj: skills attached by data reach exactly the agents named, and
// the trail has no hand door in shipped code.
const ext = () => JSON.parse(read('org/external-skills.json')).skills;

/** Faults: [agent, skill, 'missing'|'extra'] between data and files. */
export function attachFaults(skills, agentText) {
  const out = [];
  for (const [agent, text] of Object.entries(agentText)) {
    const held = new Set([...text.matchAll(/skills\/external\/([\w-]+)/g)]
      .map((m) => m[1]));
    for (const s of skills) {
      const want = (s.agents ?? []).includes(agent);
      if (want && !held.has(s.name)) out.push([agent, s.name, 'missing']);
      if (!want && held.has(s.name)) out.push([agent, s.name, 'extra']);
    }
  }
  return out;
}

test('4aj: every agent file holds the external skills of the data', () => {
  const ids = fs.readdirSync('agents', { withFileTypes: true })
    .filter((e) => e.isDirectory()).map((e) => e.name);
  const text = Object.fromEntries(ids.map((a) => [a,
    read(`agents/${a}/agent.md`)]));
  assert.deepEqual(attachFaults(ext(), text), []);
});

test('4aj: a skill missing from, or extra in, an agent file is found', () => {
  const s = [{ name: 'k', agents: ['a'] }];
  assert.deepEqual(attachFaults(s, { a: 'x', b: 'x' }),
    [['a', 'k', 'missing']]);
  assert.deepEqual(attachFaults(s, { a: '../../skills/external/k',
    b: '../../skills/external/k' }), [['b', 'k', 'extra']]);
});

const DOORS = ['packages/host-pg/src/host.ts',
  'packages/marketing/src/marketing/memory/host.ts',
  'packages/marketing/src/marketing/memory/audit.ts'];

/** Shipped source files that name the tamper hand. */
export function tamperUses(files) {
  return files.filter(({ text }) => /\btamper\b/.test(text))
    .map((f) => f.path);
}

test('4aj: only the test hand of the memory store can edit a trail', () => {
  const src = tracked().filter((f) => /^packages\/[^/]+\/src\/.*\.ts$/
    .test(f)).map((f) => ({ path: f, text: read(f) }));
  assert.deepEqual(tamperUses(src).filter((p) => !DOORS.includes(p)), []);
  assert.match(read(DOORS[0]), /tamper there, in a test/);
  assert.deepEqual(tamperUses([{ path: 'x.ts', text: 'a.tamper(c)' }]),
    ['x.ts']);
});

// ---- 4ar: a dated blind record says who read; a model reading never
// stands for the native-reader bake-off; every call records its model.
const BLIND = 'lab/gaps/U17/blind';
const field = (t, k) => new RegExp(`^${k}: *(.+)$`, 'm').exec(t)?.[1];

/** Records that name no reader, or a model reader with no caveat. */
export function readerFaults(files) {
  return files.filter(({ text }) => !field(text, 'reader')
    || (!/^native/i.test(field(text, 'reader'))
      && !/does not meet the 4ar bake-off/.test(text)))
    .map((f) => f.path);
}

test('4ar: each blind record names its reader; models say not bake-off',
  () => {
    const files = fs.readdirSync(BLIND).filter((f) => f.endsWith('.md'))
      .map((f) => ({ path: f, text: read(`${BLIND}/${f}`) }));
    assert.ok(files.length >= 1);
    assert.deepEqual(readerFaults(files), []);
    assert.deepEqual(readerFaults([{ path: 'a', text: 'reader: blind' }]),
      ['a']);
    assert.deepEqual(readerFaults([{ path: 'a',
      text: 'reader: native Gulf panel' }]), []);
  });

test('4ar: the made-content record holds provider, model and version',
  () => {
    const src = read('packages/media-gen/src/provenance.ts');
    for (const k of ['provider', 'model', 'modelReported']) {
      assert.match(src, new RegExp(`\\b${k}: `), k);
    }
    for (const kind of ['picture', 'video']) {
      for (const m of JSON.parse(read('org/gen-models.json'))[kind]) {
        assert.ok(m.provider && m.why, `${m.id}: no provider or why`);
      }
    }
    assert.ok(fs.existsSync('docs/research/s4-sb.md'));
  });

// ---- 4bv: no claim that the editor is accepted before one proof film
// of each of the four types exists; the pod is always stopped.
const FILM = 'lab/gaps/U17/film';
const FILM_TYPES = ['live-action', 'creator-style', 'product', 'generated'];
const CLAIM = new RegExp('((blender|film editor|editing engine)[^.|\\n]'
  + '{0,40}\\b(is|are|was|now)\\s+accepted|\\baccepted\\s+(the\\s+)?'
  + '(blender|film editor|editing engine))', 'i');

/** Files that claim the editor accepted. */
export function acceptClaims(files) {
  return files.filter(({ text }) => CLAIM.test(text)).map((f) => f.path);
}
const proofsDone = () => FILM_TYPES.every((t) => fs.existsSync(
  `${FILM}/${t}.md`));

test('4bv: the editor is claimed accepted only with all four proofs', () => {
  const docs = tracked().filter((f) => /^(HANDOVER\.md|docs\/.*\.md)$/
    .test(f)).map((f) => ({ path: f, text: read(f) }));
  const claims = acceptClaims(docs);
  assert.ok(proofsDone() || claims.length === 0,
    `claimed with no four proof films: ${claims.join(', ')}`);
  assert.deepEqual(acceptClaims([{ path: 'a',
    text: 'The Blender editor is accepted.' }]), ['a']);
  assert.deepEqual(acceptClaims([{ path: 'a',
    text: 'Blender is not yet tested.' }]), []);
});

test('4bv: RunPod calls use api.runpod.io and a pod always ends', () => {
  const rp = read('packages/edit-remote/src/runpod.ts');
  assert.match(rp, /https:\/\/api\.runpod\.io\/v2/);
  assert.doesNotMatch(rp, /api\.runpod\.io\/v1/);
  assert.match(rp, /terminateOnExit: true/);
  const remote = read('packages/edit-remote/src/remote.ts');
  // the pod is ended when the wait fails and when it succeeds
  assert.match(remote, /catch \(e\) \{\s*const left = await end\(o, pod\.id\)/);
  assert.match(remote, /\n  const left = await end\(o, pod\.id\);/);
  assert.match(remote, /async function end\([\s\S]{0,120}await terminatePod\(/);
});
