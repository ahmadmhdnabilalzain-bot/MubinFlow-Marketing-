// The lines that bind every seat reach the role files and the door, and
// the rules of our own site stay out of both (the lead, 2026-12-26).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { assemble } from './lib/model-door.mjs';
import { gateLines } from './lib/web-gate-rules.mjs';

const flat = (s) => s.replace(/\s+/g, ' ');
const LINES = [
  /complaint about our service goes to the support form.*\(4rt\)/,
  /A film's app screens are the client's own capture, never rebuilt/,
  /Never imitate a person's voice or a named style/,
  /No leader is named in anything a client sees/,
  /Arabic is composed as Arabic, never mirrored from the English/,
  /A library mark is never delivered twice/,
  /Particles form only the brand's word or mark/,
];
const OUR_SITE = ['4sw', '4pm', '4xe', '4xg', '4xh', '4xl', '4xu', '4ya',
  '4yf', '4yx', '4zc', '4zg', '5bi', '5bj'];
const agents = fs.readdirSync('agents').filter((d) =>
  fs.existsSync(`agents/${d}/agent.md`));
const role = (id) => flat(fs.readFileSync(`agents/${id}/agent.md`, 'utf8'));
const door = (id, step, service) =>
  flat(assemble(id, undefined, { step, service }).prefix);
const missing = (text) => LINES.filter((re) => !re.test(text)).map(String);

test('every agent file carries every seat line', () => {
  assert.ok(agents.length > 20);
  for (const id of agents) assert.deepEqual(missing(role(id)), [], id);
});

test('every door call of every service carries every seat line', () => {
  for (const s of ['website', 'logo-and-identity', 'social-content',
    'seo-geo', 'social-campaigns', 'pictures-and-video']) {
    assert.deepEqual(missing(door('copywriter', 'draft', s)), [], s);
  }
});

test('a talk reply is told where a complaint goes (4rt)', () => {
  assert.match(door('client-onboarding', 'intake-chat', 'social-content'),
    /complaint about our service goes to the support form/);
});

test('no agent is told the rules of our own site', () => {
  assert.ok(agents.length > 20);
  for (const id of agents) {
    assert.deepEqual(OUR_SITE.filter((r) => new RegExp(`\\b${r}\\b`)
      .test(role(id))), [], id);
  }
});

test('our own brand\'s positioning is told to no agent', () => {
  assert.ok(agents.length > 20);
  for (const id of agents) {
    assert.doesNotMatch(role(id), /brand site|Our own brand is all-in-one/, id);
  }
});

test('every website door call is told every page gate', () => {
  for (const id of ['web-developer', 'creative-director']) {
    const text = door(id, 'draft', 'website');
    for (const line of gateLines()) {
      assert.ok(text.includes(flat(line)), `${id}: ${line}`);
    }
  }
});

test('the seat record says the plain lines are ours, not the owner\'s', () => {
  const d = JSON.parse(fs.readFileSync('org/seat-rule-ids.json', 'utf8'));
  assert.match([].concat(d.ours).join(' '),
    /seat-lines\.mjs.*ours, not the owner's/);
  assert.equal(d.left['4sw'], 'about our own site only');
});
