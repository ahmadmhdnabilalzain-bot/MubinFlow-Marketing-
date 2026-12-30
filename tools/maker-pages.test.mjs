// The lead's ruling under LEDGER 5dt and 5dy: a step that calls a model
// keeps reading that model's guide, no other step does, and nothing of
// the old pool.
import test from 'node:test';
import { filmJudges, looksRealDoor, shotsLookMade }
  from './lib/social-genfilm-people.mjs';
import { tempDir } from './lib/cards-test-kit.mjs';
import { generateWith } from './lib/gen-loop-ports.mjs';
import { speakFilm } from './lib/social-genfilm-speech.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { doorOf, gatedCommand, withUsage, writeCap } from './lib/usage.mjs';
import { withActions, actionMap, ROOT } from './lib/actions.mjs';
import { recordFaults, requiredGuides } from './lib/prompt-record.mjs';
import { systemWith, messageOf } from './lib/prompt-cache.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'maker-pages-'));
/** Everything the call of a step is sent besides its own task. */
const sent = (step, more = {}) => {
  const k = doorOf({ role: 'creative-director', job: 'j', step,
    service: 'social-content', ...more }, dir);
  return { k, text: `${systemWith(k, 'role words')}\n${messageOf('task', k)}` };
};
const pages = (text) => [...new Set(text.match(
  /docs\/benchmarks\/makers\/[\w-]+\.md/g) ?? [])];

test('a step that writes for a picture model reads its guide', () => {
  const { k, text } = sent('social-direct');
  assert.ok(pages(text).includes(
    'docs/benchmarks/makers/picture-nano-banana-3.md'), pages(text).join());
  assert.ok(k.makerPages.length > 0);
  assert.deepEqual(k.makerPages.filter((f) => f.startsWith('skills/')), []);
  assert.doesNotMatch(text, /skills\//);
});

test('the guide follows the model the call renders with', () => {
  const { text } = withActions({ model: 'seedream-5.5' }, () =>
    sent('social-direct'));
  assert.ok(pages(text).includes(
    'docs/benchmarks/makers/picture-seedream-5-5.md'), pages(text).join());
});

test('a film step reads the video guide; a plain step reads none', () => {
  assert.ok(pages(sent('direct').text).some((f) => /video-/.test(f)));
  assert.deepEqual(pages(sent('write').text).filter((f) =>
    /picture-|video-/.test(f)), []);
});

test('a model with no guide never stops the step (4zo)', () => {
  const { k } = withActions({ model: 'no-such-model' }, () =>
    sent('social-direct'));
  assert.equal(k.agent, 'creative-director');
  assert.deepEqual(pages(k.guides ?? '').filter((f) =>
    /picture-|video-/.test(f)), []);
});

test('a task that already carries the pages is not sent them twice', () => {
  const first = sent('social-direct').k.guides;
  const again = sent('social-direct', { query: `${first}\ntask` }).k;
  assert.ok(!again.guides);
});

const json = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const ACTIONS = actionMap().actions;
const manual = (rows) => (rows ?? []).some(([f]) =>
  f.startsWith('docs/benchmarks/makers/'));
const workful = (ids) => ids.some((x) => {
  const a = ACTIONS[x.replace('judge:', '')];
  return a?.craft || manual(a?.guides);
});
const names = (o, of) => Object.entries(o)
  .filter(([, v]) => workful(of(v))).map(([k]) => k).sort();

// Every place a maker's page can come from. Each entry calls or judges a
// picture or film model; a new one is added here with that in view.
const STEPS = ['card-preview', 'cards-preview', 'direct', 'social-describe',
  'social-direct', 'social-lock', 'social-people-read',
  'social-people-rewrite', 'social-picture', 'website-visuals'];
const DOCS = ['generation-plan', 'sound-pass', 'website-concept-pictures',
  'website-visuals'];

test('only the listed steps get a maker page from the step table', () => {
  const t = json('org/action-steps.json');
  const rows = (r) => [...r.actions ?? [],
    ...Object.values(r.byRole ?? {}).flat()];
  assert.deepEqual(names(t.steps, rows), STEPS);
  assert.deepEqual(names(t.askSteps, rows), []);
  assert.deepEqual(names(t.pieces, (v) => v), []);
  // an unlisted step of the picture maker is picture work
  assert.deepEqual(names(t.roles, (v) => v), ['generation-specialist']);
  assert.deepEqual(names(json('org/artifact-actions.json').artifacts,
    (r) => r.actions), DOCS);
});

test('a talk about sites, a reference note or bare words get none', () => {
  for (const [step, more] of [['talk', {}], ['motion-notes', {}],
    ['no-such-step', { askStep: 'judge' }],
    ['no-such-step', { actionText: 'a photo of the team, people' }]]) {
    assert.deepEqual(sent(step, more).k.makerPages, undefined, step);
  }
});

test('the picture talk declares its work, so it keeps the page', () => {
  const { k } = sent('talk', { actions: ['picture-person', 'picture-edit'] });
  assert.ok(k.makerPages.some((f) => /picture-nano/.test(f)));
});

test('no render is paid without the model\'s page on its record', () => {
  for (const [, rows] of json('org/craft-handover.json').makers) {
    assert.ok(rows.length > 0);
  }
  for (const model of ['nano-banana', 'seedream-5', 'muse_video_2_0',
    'happy_wan', 'kling-4', 'veo-3', 'flux-3', 'eleven_music_v2']) {
    const why = recordFaults({ guides: [] }, 'p', model).join();
    assert.match(why, /lacks the guide docs\/benchmarks\/makers\//, model);
  }
  assert.throws(() => requiredGuides('a-new-model'), /no maker page/);
});

test('a maker guide named by an action reaches its step', () => {
  for (const [action, page] of [['music-sound', 'sound-elevenlabs'],
    ['picture-layers', 'finish-background']]) {
    const { k } = sent('no-such-step', { actions: [action] });
    assert.deepEqual(k.makerPages,
      [`docs/benchmarks/makers/${page}.md`], action);
  }
});

test('a rule page whose check refuses the call is told to the call', () => {
  const { modules } = json('org/model-door.json');
  const checked = modules.filter((m) => m.check
    && m.files.every((f) => f.endsWith('.md')));
  assert.ok(checked.length >= 2);
  assert.deepEqual(checked.filter((m) => m.inline !== 'whole')
    .map((m) => m.id), []);
  const { text } = sent('write');
  const page = fs.readFileSync(path.join(ROOT,
    'docs/standards/ambition-copy.md'), 'utf8').trim().split('\n');
  assert.ok(text.includes(page.at(-1)));
});

test('the step that orders a spoken line reads ElevenLabs, words kept',
  async () => {
    const key = process.env.ELEVENLABS_API_KEY;
    process.env.ELEVENLABS_API_KEY = 'test-only';
    const line = 'The first tray is out at six.';
    const seen = [];
    const loop = (kind, prompt, build, more) => generateWith({ kind,
      id: 'job:voice', service: 'social', madeBy: 'gateway', ...more,
      task: prompt }, async (c) => {
      seen.push(c.task);
      throw new Error('seen enough');
    }, { folder: { job: 'job', root: tempDir('voice-') } });
    try {
      await assert.rejects(speakFilm({ text: line, voice: 'v',
        language: 'en' }, { o: { via: 'loop' }, loop }), /seen enough/);
    } finally { process.env.ELEVENLABS_API_KEY = key ?? ''; }
    assert.match(seen[0], /### from docs\/benchmarks\/makers\/sound-elev/);
    assert.ok(seen[0].includes(line) && /Keep every word/.test(seen[0]));
  });

test('a film\'s judge reads the film model\'s guide, not the stills page',
  async () => {
    const root = tempDir('judge-');
    const dir = path.join(root, 'internal', 'INT-judge');
    fs.mkdirSync(dir, { recursive: true });
    writeCap(dir, 1);
    let got;
    const send = (c) => gatedCommand({ provider: 'anthropic',
      model: c.model, estimateUsd: 0.01 }, async (k) => {
      got = k;
      return { costUsd: 0.001, units: {}, requestId: 'r', text: '{}' };
    });
    const judge = (more) => withUsage({ job: 'INT-judge', root }, () =>
      filmJudges({ job: 'INT-judge', dir: root, send }).ask({
        channel: 'people-judge', step: 'judge', task: 'Judge.',
        files: [], ...more }));
    await judge({});
    assert.ok(got.makerPages.some((f) => /video-happy-wan/.test(f)));
    assert.ok(!got.makerPages.some((f) => /picture-/.test(f)), 'stills');
    await judge({ renderModels: ['muse_video_2_0', 'kling-4'] });
    assert.ok(got.makerPages.some((f) => /video-muse/.test(f)));
    assert.ok(got.makerPages.some((f) => /video-kling/.test(f)));
  });

test('a shot is judged with the guide of the model it was made on',
  async () => {
    const asked = [];
    const looks = looksRealDoor({ model: 'judge',
      watch: async () => ({ youngest: 30, seen: ['a baker at the door'] }),
      ask: async (c) => {
        asked.push(c);
        return { text: '{"believed": true}' };
      } });
    await shotsLookMade([{ id: 's1', file: import.meta.filename,
      seconds: 4, model: 'kling-4' }], { looksReal: looks }).catch(() => {});
    assert.deepEqual(asked[0].renderModels, ['kling-4']);
  });

// 4zn without the pool: a website picture, with people in it or not,
// reads the picture model's guides by its action, not by its words
test('a website picture step and a person action read the guides', () => {
  const guides = ['docs/benchmarks/makers/picture-nano-banana-3.md',
    'docs/benchmarks/makers/picture-nano-banana-3-road.md'];
  const web = { service: 'website' };
  const calls = [sent('website-visuals', web), withActions({ actions:
    ['picture-person'] }, () => sent('website-visuals', web))];
  for (const { k, text } of calls) {
    for (const g of guides) {
      assert.ok(k.makerPages.includes(g), g);
      assert.ok(pages(text).includes(g), g);
    }
    assert.doesNotMatch(text, /skills\//);
  }
});
