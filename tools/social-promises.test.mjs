// The social service says only what the code does (LEDGER 4ul): posts
// are scheduled once approved, stories go where takesStory sends them,
// no time is promised, and nothing asks for a number no code takes.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { takesStory } from '../packages/connect-zernio/src/rules.ts';

const read = (f) => fs.readFileSync(f, 'utf8');
const lines = (g) => JSON.parse(read(`org/client-arabic/groups/${g}.json`));
const text = (v) => [v].flat().join('');
// a line not yet judged in Arabic is held, in English, in held.json (4wa)
const line = (g, id) => text(lines(g).en[id]
  ?? JSON.parse(read('org/client-arabic/held.json')).lines[g]?.[id]);
const SAID = ['org/client-arabic/held.json',
  'org/client-arabic/groups/social.json',
  'org/client-arabic/groups/social-report-roi.json',
  'org/client-arabic/groups/app-start-social.json',
  'apps/web/src/server/content-zip.ts',
  'apps/web/src/app/start/social/page.tsx',
  'packages/worker-service/src/social-report-roi.ts'];
const BROKEN = [/do not post/i, /minutes after/i, /we will add it/i,
  /ولا ننشره|لا ننشره/, /بعد دقائق/];
const broken = (s) => BROKEN.filter((r) => r.test(s)).map(String);

test('no old promise is left, and the check catches one', () => {
  for (const f of SAID) {
    assert.deepEqual(broken(read(f).replace(/"\s*(\+|,)\s*"/g, '')), [], f);
  }
  assert.equal(broken('we do not post it; minutes after payment').length, 2);
});

test('the story words name exactly the platforms that get one', () => {
  const named = ['instagram', 'facebook', 'tiktok', 'linkedin', 'x',
    'snapchat', 'youtube', 'threads'].filter(takesStory);
  assert.deepEqual(named, ['instagram', 'facebook']);
  const said = line('app-start-social', 'tick-where-you-want-to-post');
  assert.match(said, /On Instagram and Facebook, each post is also shared/);
  const page = read('apps/web/src/app/start/social/page.tsx')
    .replace(/"\s*\+\s*"/g, '');
  assert.match(page, /Instagram and Facebook, each post is also shared/);
});

test('delivery says the approved posts are scheduled', () => {
  assert.match(line('social', 'lines.delivery'),
    /schedule each one on the acc/);
  assert.match(line('social', 'guide.own'), /Once you approve a post, we sche/);
});
