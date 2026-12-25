// No screen of a product appears on two pages: the home page, the
// product's own page and About each show their own.
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const DIR = new URL('../docs/briefs/site-v3-client/screens/',
  import.meta.url).pathname;

/** The app screen behind a story's picture id, in any size or language. */
export const screenOf = (s, id) => {
  const from = s.pieces?.[id]?.from ?? id;
  return s.of?.[from] ?? from.replace(/(-ar)?(-phone)?(-ar)?$/, '');
};

export function pagesOf(s) {
  const c = s.cover;
  return {
    home: [c.desk, ...c.phones ?? [], ...c.more ?? [],
      ...(s.records ?? []).flatMap((r) => r.views.map((v) => v.screen))],
    product: [c.own?.desk, c.own?.phone, ...c.own?.wall ?? [],
      ...s.flow?.steps ?? [], s.thread?.screen, s.thread?.phone,
      ...s.wall?.pieces ?? [], ...s.shelf?.screens ?? [],
      ...Object.values(s.small ?? {})],
    about: [c.about],
  };
}

export function twice(s) {
  const at = new Map();
  for (const [page, ids] of Object.entries(pagesOf(s))) {
    for (const id of ids.filter(Boolean)) {
      const screen = screenOf(s, id);
      at.set(screen, (at.get(screen) ?? new Set()).add(page));
    }
  }
  return [...at].filter(([, pages]) => pages.size > 1)
    .map(([screen, pages]) => `${screen}: ${[...pages].join(', ')}`);
}

// a second product's story, planted here: its own is not filed
const PLANTED = { cover: { desk: 'home', phones: ['home-phone'],
  about: 'team' }, flow: { steps: ['ideas', 'month'] } };

for (const name of ['insurance-brokers', 'marketing']) {
  test(`${name}: no screen appears on two pages`, () => {
    const story = name === 'marketing' ? PLANTED : JSON.parse(
      fs.readFileSync(path.join(DIR, name, 'story.json'), 'utf8'));
    assert.deepStrictEqual(twice(story), []);
  });
}

test('a repeated screen is found, cropped or on a phone', () => {
  const story = { cover: { desk: 'list', phones: ['list-phone'],
    own: { wall: ['part'] } }, pieces: { part: { from: 'list' } } };
  assert.deepStrictEqual(twice(story), ['list: home, product']);
});
