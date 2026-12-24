// LEDGER 4ok, 4ol: the makers are briefed from the judge's standards.
// The generated skill is current, every agent of a judged piece holds
// it, no instruction sends a maker to a file it cannot open, and every
// visual brief links the standards.
import { filmIds } from './lib/reference-index.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import {
  buildDoc, buildJudgeStandards, DOC, SKILL_DIR,
} from './lib/judge-standards.mjs';
import { judgedRoles, JUDGED_PACKS } from './build-agents.mjs';
import { readBrief } from './lib/cd-judge.mjs';

register();
const c = await import('../packages/contract/src/index.ts');
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const LINE = 'Standards: docs/standards/judge-standards.md';
const VISUAL_BRIEFS = [/^w-app-design-7$/, /^w-ui-floor$/, /^w-gap/,
  /^w-effects-fix/, /^w-social-templates$/, /^w-cd-judge$/,
  /^w-judge-loop$/];

test('4ok: the generated skill and the doc are current', () => {
  const files = buildJudgeStandards(ROOT);
  for (const [name, text] of Object.entries(files)) {
    assert.equal(read(path.join(SKILL_DIR, name)), text, name);
  }
  assert.equal(read(DOC), buildDoc(files));
  const onDisk = fs.readdirSync(path.join(ROOT, SKILL_DIR)).sort();
  assert.deepEqual(onDisk, Object.keys(files).sort());
});

test('4ok: it holds every kind, the rubric, the guidelines, the refs', () => {
  const files = buildJudgeStandards(ROOT);
  for (const kind of c.MARKETING_FLOOR_PIECE_KINDS) {
    const f = files[`standards-${kind}.md`];
    assert.ok(f, kind);
    for (const a of c.marketingAspectsOf(kind)) assert.match(f, new RegExp(a));
    const n = c.marketingReferencesOf(kind, undefined, JSON.parse(
      read('org/visual-evidence.json'))).length;
    assert.match(f, new RegExp(`${n} references are judged beside`));
    assert.doesNotMatch(f, /^- granola\.ai$/m, 'no bulk list of ids');
    // a bare logo is judged by its own bar: no picture rule
    assert.equal(f.includes(c.MARKETING_PICTURE_FIT_RULE.slice(0, 40)),
      kind !== 'logo', kind);
  }
  assert.match(files['standards-post.md'], /creative director's rubric/);
  assert.match(files['standards-post.md'], /hook \(/);
  const twin = JSON.parse(read('org/floor-guidelines.json'));
  for (const x of [...twin.general, ...twin.sectors.flatMap(
    (s) => s.guidelines)]) assert.ok(files['guidelines.md'].includes(x.id));
  const live = JSON.parse(read('org/visual-evidence.json')).entries
    .filter((e) => !e.retired).map((e) => e.id);
  for (const r of c.MARKETING_REFERENCES.filter((x) =>
    live.includes(x.id) || filmIds.has(x.id))) {
    assert.ok(files['reference-notes.md'].includes(r.id), r.id);
  }
  assert.match(files['reference-notes.md'],
    /^## Owner films: video floor for every order$/m);
  assert.doesNotMatch(files['reference-notes.md'], /^## General$/mi);
});

test('4ok: every maker, reviewer and signer of a judged piece holds it',
  () => {
    const roles = judgedRoles(ROOT);
    assert.ok(roles.includes('graphic-designer'));
    assert.ok(roles.includes('web-developer'));
    assert.ok(roles.includes('creative-director'));
    for (const id of roles) {
      const a = read(`agents/${id}/agent.md`);
      for (const p of JUDGED_PACKS) {
        assert.ok(a.includes(`"../../skills/${p}"`), `${id} lacks ${p}`);
      }
    }
  });

test('4ok: no instruction sends a maker to a file it cannot open', () => {
  const t = read('skills/taste/reference-first.md');
  assert.doesNotMatch(t, /org\/[a-z-]+\.json/);
  assert.match(t, /judge-standards\/reference-notes\.md/);
});

test('4ok: every visual brief links the standards, and they exist', () => {
  assert.ok(fs.existsSync(path.join(ROOT, DOC)));
  for (const f of fs.readdirSync(path.join(ROOT, 'docs/briefs'))
    .filter((n) => n.endsWith('.md'))) {
    const id = f.replace(/\.md$/, '');
    const text = read(`docs/briefs/${f}`);
    const must = VISUAL_BRIEFS.some((r) => r.test(id));
    const has = text.split('\n').includes(LINE);
    if (must) assert.ok(has, `${f} lacks "${LINE}"`);
    if (has) assert.ok(fs.existsSync(path.join(ROOT, DOC)), f);
  }
});

test('4ol: the judge and the makers read the brief one way', () => {
  const body = { snapshot: { tradeName: 'Leaf & Ember',
    business: 'A tea house in Al Quoz.', serviceLines: ['Tea'],
    markets: ['Dubai'] }, channelsAndHistory: {
    claimedResults: 'Rated 4.8 by 300 guests' } };
  const file = path.join(fs.mkdtempSync(path.join(
    process.env.TMPDIR ?? '/tmp', 'brief-')), 'brief.json');
  fs.writeFileSync(file, JSON.stringify(body));
  assert.deepEqual(readBrief(file), c.marketingBriefFacts(body));
});

test('4pg: reference notes are grouped by sector, no General group',
  async () => {
    const { buildJudgeStandards: build } = await import(
      './lib/judge-standards.mjs');
    const root = fs.mkdtempSync(path.join(process.env.TMPDIR ?? '/tmp',
      'jsroot-'));
    for (const f of ['org/floor-guidelines.json', 'org/reference-floor.json',
      'org/cd-rubric.json']) {
      fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true });
      fs.copyFileSync(path.join(ROOT, f), path.join(root, f));
    }
    const ev = JSON.parse(read('org/visual-evidence.json'));
    ev.entries[0].sectors = ['food-drink'];
    ev.entries[1].sectors = ['law'];
    ev.entries.forEach((e, i) => { if (i > 1) e.sectors = ['law']; });
    fs.writeFileSync(path.join(root, 'org/visual-evidence.json'),
      JSON.stringify(ev));
    // the study files the guidelines' hash is read from
    fs.cpSync(path.join(ROOT, 'skills/web-developer/library/floor'),
      path.join(root, 'skills/web-developer/library/floor'),
      { recursive: true });
    const notes = build(root)['reference-notes.md'];
    assert.doesNotMatch(notes, /^## General$/mi);
    assert.match(notes, /^## food-drink$/m);
    assert.match(notes, /^## law$/m);
    const food = notes.split('## food-drink')[1].split('\n## ')[0];
    assert.ok(food.includes(ev.entries[0].id));
    assert.ok(!food.includes(ev.entries[1].id));
    const law = notes.split('## law')[1].split('\n## ')[0];
    assert.ok(law.includes(ev.entries[2].id));
    // fault: an entry with no sector is refused, not filed as general
    delete ev.entries[2].sectors;
    fs.writeFileSync(path.join(root, 'org/visual-evidence.json'),
      JSON.stringify(ev));
    assert.throws(() => build(root), /no sectors on/);
  });

test('5az: the generated standards hold the settled limits', () => {
  const all = Object.values(buildJudgeStandards(ROOT)).join('\n')
    .replace(/\s+/g, ' ');
  assert.doesNotMatch(all, /1100 and 1420|more than seven entries/);
  assert.doesNotMatch(all, /intake pop-up or video widget/);
  assert.doesNotMatch(all, /Standards for a (ad|email)\b|\b1 sectors\b/);
  assert.match(all, /1200 px/);
  assert.match(all, /three or four links/);
  assert.match(all, /language the client asked for/);
  assert.match(all, /No pop-up, chat window or banner/);
});
