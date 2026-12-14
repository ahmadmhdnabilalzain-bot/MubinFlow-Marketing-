// Landed check for U-org-6: the org gaps closed before exam 3.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { routeOf } from './lib/routes.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const flat = (p) => read(p).replace(/\s+/g, ' ');
const json = (f) => JSON.parse(read(`org/${f}`));
const services = json('services.json');
const route = (id) => routeOf(services.routes, id);

test('the logo route names the logo designer for both (1)', () => {
  const p = route('logo').roles.producers;
  assert.equal(p['design-deliverable'], 'logo-designer');
  assert.equal(p['brand-guidelines'], 'logo-designer');
});

test('the calendar level and the reply record agree (2, 10)', () => {
  const st = json('release-policy/standing.json').standingReleases;
  assert.equal(st.find((s) => s.id === 'released-content-calendar')
    .fromLevel, 1);
  assert.match(st.find((s) => s.id === 'reply-rules').name, /moderation/);
  assert.match(flat('skills/creative-director/SKILL.md'),
    /record stands from level 1; your own creative is covered at level 2/);
  assert.match(flat('skills/community-manager/SKILL.md'),
    /\(replies and moderation\)/);
});

test('ad spend is on no quotation or sheet (8)', () => {
  const pack = flat('skills/costing-analyst/SKILL.md');
  assert.doesNotMatch(pack, /Ad spend,\s+permits/);
  assert.match(pack, /ad spend is the client's own, never on a sheet/);
  assert.doesNotMatch(read('agents/costing-analyst/agent.md'),
    /Ad spend, permits, third-party licences and printing are listed apart/);
  const apart = flat('skills/costing-analyst/frameworks/'
    + 'pass-through-lines.md');
  assert.match(apart, /Ad spend is not here/);
  assert.match(apart, /planned ad budget as information/);
  assert.doesNotMatch(apart, /The client's ad spend, paid by/);
});

test('the protocol names the alarm tool and the fix point (13, 14)', () => {
  const p = flat('protocol/operating-protocol.md');
  assert.match(p, /`escalate` \(`to` `managing-director`, reason `other`, a/);
  assert.match(p, /summary that starts "Alarm:"/);
  assert.match(p, /`point` is the id of the blocking point being fixed/);
});

test('five packs no longer send a matter to the operator (16)', () => {
  const files = ['business-kit-designer', 'logo-designer',
    'managing-director', 'media-generation', 'project-manager'];
  for (const f of files) {
    const text = read(`skills/${f}/SKILL.md`);
    assert.doesNotMatch(text, /\boperator\b/i, f);
    const lines = text.split('\n').length - 1; // what `wc -l` counts
    assert.ok(lines <= 249, `${f} is ${lines} lines`);
  }
  assert.match(flat('skills/media-generation/SKILL.md'),
    /your manager's decision, then the managing director's/);
});

test('gulf reader and alarm notes are in the role texts (9, 12, 13)', () => {
  const text = (id) => read(`agents/${id}/agent.md`).replace(/\s+/g, ' ');
  assert.match(text('gulf-reader'), /only where the piece holds Arabic/);
  assert.match(text('costing-analyst'), /say why in the `package` section/);
  assert.match(text('account-manager'), /summary that starts "Alarm:"/);
  assert.match(text('managing-director'), /Answer it with `alarm_answer`/);
  assert.match(text('social-media-manager'), /posting slots/);
});
