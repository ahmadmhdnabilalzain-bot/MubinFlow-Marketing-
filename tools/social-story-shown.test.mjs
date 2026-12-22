// Every word a story puts on screen is in the script the client approves
// and the wording checks read: each kind of moment, drawn and compared.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import './lib/ts-load.mjs';
import { shownLines } from './lib/social-story.mjs';
import { drawn, DRAWN_KINDS } from './lib/social-story-draw.mjs';
import { SHOW_KINDS } from './lib/social-story-rules.mjs';

const said = (side, text) => ({ side, text });
const row = (label, value) => ({ label, value });

// one moment of each kind with every field it may carry filled
const EVERY = {
  words: {}, picture: {},
  chat: { who: 'Client', messages: [said('them', 'Any news?')] },
  alerts: { cards: [{ from: 'Email', text: 'Renewal due', time: '09:00' }] },
  record: { title: 'Policy', rows: [row('Cover', 'Active')], flag: 0 },
  pile: { query: 'Which quote', items: ['one sheet', 'two sheet'] },
  clock: { time: '17:40', day: 'Monday' },
  end: { line: 'Acme Brokers', action: 'Book a demo' },
  systems: { systems: [{ name: 'Quote tool', note: 'Cheapest anywhere' },
    { name: 'CRM', note: 'Clients' }],
  one: { name: 'Acme', rows: [row('Sales', 'Leads')] } },
  app: { title: 'Your app', items: ['Start a claim'] },
};

// props that steer the drawing and are never read
const CONTROLS = new Set(['sides', 'at', 'wordmark']);
const texts = (v, key) => {
  if (CONTROLS.has(key)) return [];
  if (typeof v === 'string') return key === 'times' ? v.split(',') : [v];
  if (Array.isArray(v)) return v.flatMap((x) => texts(x, key));
  if (v && typeof v === 'object') return v.text ? [v.text] : [];
  return [];
};

test('every kind of moment is in this test', () => {
  assert.deepEqual(Object.keys(EVERY).sort(), [...SHOW_KINDS].sort());
  assert.ok(DRAWN_KINDS.every((k) => k in EVERY));
});

for (const [kind, fields] of Object.entries(EVERY)) {
  test(`${kind}: nothing is drawn that the script leaves out`, () => {
    const show = { kind, ...fields };
    const art = drawn(show, { at: [8, 20, 32], early: 0, before: [] },
      { look: { ground: '#101010' } });
    const lines = shownLines({ words: 'A headline.', show }).join('\n');
    const missing = Object.entries(art?.props ?? {})
      .flatMap(([k, v]) => texts(v, k)).filter((t) => !lines.includes(t));
    assert.deepEqual(missing, []);
  });
}
