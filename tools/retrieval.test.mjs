// W-RETRIEVAL: the question set, the metadata filter, the free labels,
// the step record the reviewer shares with the maker (4vc), and the
// reranker decision.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Bm25, hashOf } from './lib/knowledge-search.mjs';
import { filterOf, labelOf, metaOf, passes } from './lib/knowledge-meta.mjs';
import { figures, loadCorpus, loadQuestions, retrieve, score, unknownIds }
  from './lib/retrieval-set.mjs';
import { reviewerBlock, sectionProblems, stepSearch, withSections }
  from './lib/step-sections.mjs';
import { doneProblems } from './lib/step-loop.mjs';

const docs = loadCorpus();
const questions = loadQuestions();
const meta = (o) => metaOf({ pack: 'p', rel: 'x.md', services: ['website'],
  segment: 'craft', ...o });

test('the question set: 120 or more, every subject, three kinds', () => {
  assert.ok(questions.length >= 120);
  const by = (k) => questions.reduce((m, q) => ({ ...m, [q[k]]:
    (m[q[k]] ?? 0) + 1 }), {});
  assert.equal(Object.keys(by('service')).length, 6);
  for (const n of Object.values(by('service'))) assert.ok(n >= 20);
  for (const t of ['exact', 'paraphrase', 'none']) {
    assert.ok(by('type')[t] >= 20, `${t} questions`);
  }
  assert.deepEqual(unknownIds(questions, docs), []);
  assert.equal(new Set(questions.map((q) => q.id)).size, questions.length);
});

test('every question asks UAE and names no client', () => {
  const text = questions.map((q) => q.q).join('\n');
  assert.doesNotMatch(text, /\b(india|london|new york|usa|uk)\b/i);
});

test('recall, rank and the mean of one question', () => {
  assert.deepEqual(figures(['a'], ['b', 'a', 'c']),
    { r3: 1, r5: 1, r10: 1, rr: 0.5 });
  assert.deepEqual(figures(['a', 'z'], ['b', 'c', 'd', 'a']),
    { r3: 0, r5: 0.5, r10: 0.5, rr: 0.25 });
  assert.deepEqual(figures(['a'], ['b']), { r3: 0, r5: 0, r10: 0, rr: 0 });
});

test('a filter keeps the service, the segments and what is general', () => {
  const m = meta({ headPath: ['Instagram reels'] });
  assert.deepEqual(m.channels, ['instagram']);
  assert.ok(passes(m, { service: 'website' }));
  assert.ok(!passes(m, { service: 'seo-geo' }));
  assert.ok(!passes(m, { segment: ['review-bar'] }));
  assert.ok(passes(m, { segment: ['craft', 'taste'] }));
  assert.ok(passes(m, { channel: 'instagram' }));
  assert.ok(!passes(m, { channel: 'tiktok' }), 'tagged with another');
  assert.ok(passes(meta({ headPath: ['Colour'] }), { channel: 'tiktok' }),
    'a general section passes any channel');
});

test('the filter an order and its step give', () => {
  assert.deepEqual(filterOf({ service: 'seo-geo', kind: 'review',
    channel: 'google', asset: 'report' }), { service: 'seo-geo',
    segment: ['review-bar', 'taste', 'studies', 'rules'],
    channel: 'google', kind: 'report' });
  assert.deepEqual(filterOf({}), {});
});

test('a pack name tags no channel, a heading does', () => {
  const ppc = metaOf({ pack: 'ppc-specialist', rel: 'a.md', services: [],
    headPath: ['Meta campaign build'] });
  assert.ok(!ppc.channels.includes('google'));
  assert.ok(ppc.channels.includes('facebook'));
});

test('a filtered search returns only sections that pass', () => {
  const q = questions.find((x) => x.service === 'logo-and-identity');
  for (const h of retrieve(q, docs, { filter: true, label: true })) {
    assert.ok(h.doc.meta.services.includes('logo-and-identity'), h.doc.id);
  }
});

test('every section has an id, metadata and a label', () => {
  for (const d of docs) {
    assert.ok(d.id.startsWith(`${d.path}#`));
    assert.ok(d.label.includes(d.meta.pack.replace(/-/g, ' ')));
    assert.ok(d.meta.services.length > 0 || d.meta.pack === 'my-role');
  }
  assert.equal(new Set(docs.map((d) => d.id)).size, docs.length);
});

test('the label states service, pack, heading path and purpose', () => {
  const m = meta({ pack: 'logo-designer', services: ['logo-and-identity'],
    agents: ['logo-designer'], rel: 'playbooks/hand-over.md',
    headPath: ['Playbook', 'Hand over'], segment: 'order-steps' });
  const l = labelOf(m, ['Playbook', 'Hand over']);
  for (const w of ['logo-and-identity', 'logo designer',
    'logo-designer', 'Playbook > Hand over', 'a playbook on the steps of '
    + 'an order', 'order-steps']) assert.ok(l.includes(w), w);
  assert.ok(!labelOf(meta({ services: ['a', 'b', 'c', 'd'] })).includes(
    'a b c d'), 'a section for many services does not name them');
});

test('BM25 scores the label with the text', () => {
  const base = { tags: [], path: 'p/a.md', heading: 'Notes' };
  const set = [{ ...base, text: 'nothing relevant here at all',
    label: 'hot foil stamping for packaging' }, { ...base, path: 'p/b.md',
    text: 'other words entirely', label: 'colour palette' }];
  assert.equal(new Bm25(set).search('foil stamping')[0].doc.path, 'p/a.md');
  const bare = set.map((d) => ({ ...d, label: undefined }));
  assert.equal(new Bm25(bare).search('foil stamping').length, 0);
});

test('filter and labels do not lower the score (the set holds)', () => {
  const plain = score(questions, docs, {});
  const both = score(questions, docs, { filter: true, label: true });
  assert.ok(both.overall.r3 >= plain.overall.r3, 'recall at 3');
  assert.ok(both.overall.mrr > plain.overall.mrr, 'mean reciprocal rank');
});

test('4vc: the maker\'s sections go on its record, the reviewer gets '
  + 'the same', () => {
  const hits = stepSearch('how do I word a launch post with scarcity',
    { service: 'social-content', kind: 'make', channel: 'instagram' });
  assert.ok(hits.length >= 3);
  const rec = withSections({ artifact: 'social-post', role: 'maker',
    orderFileVersion: 1, points: [] }, hits);
  assert.deepEqual(rec.sections.map((s) => s.id),
    hits.map((h) => h.doc.id));
  assert.equal(rec.sections[0].sha, hashOf(hits[0].doc.text));
  const block = reviewerBlock(rec);
  for (const s of rec.sections) assert.ok(block.includes(`### ${s.id} (`));
  // a done step carries its talks; here none was opened
  const same = { ...rec, reviewSections: rec.sections, talks: [] };
  assert.deepEqual(doneProblems(same), []);
});

test('4vc: planted: a reviewer with other sections fails the step', () => {
  const hits = stepSearch('colour palette for a logo', { service:
    'logo-and-identity', kind: 'review' });
  const rec = withSections({ artifact: 'logo-routes', role: 'maker',
    orderFileVersion: 1, points: [] }, hits);
  for (const bad of [undefined, rec.sections.slice(1),
    [...rec.sections].reverse()]) {
    const p = doneProblems({ ...rec, reviewSections: bad });
    assert.ok(p.some((x) => /same sections as the maker/.test(x)), `${bad}`);
  }
  const stale = { ...rec, reviewSections: rec.sections,
    sections: rec.sections.map((s, i) => (i ? s : { ...s, sha: 'old' })) };
  assert.ok(sectionProblems({ ...stale, reviewSections: stale.sections })
    .some((x) => /changed or gone/.test(x)));
});

test('a record with no sections is not held to them (older steps)', () => {
  assert.deepEqual(doneProblems({ orderFileVersion: 1, points: [],
    talks: [] }), []);
});

test('the reranker decision: the gain clears the bar and it is kept '
  + '(the lead dropped the time bar: quality before speed)', () => {
  const d = JSON.parse(fs.readFileSync(
    'docs/verification/retrieval-rerank.json', 'utf8'));
  assert.ok(d.gainPoints >= d.minGainPoints);
  assert.equal(d.kept, true);
  assert.ok(fs.existsSync(d.script));
  assert.match(fs.readFileSync('packages/runner/src/knowledge.ts', 'utf8'),
    /agenticSearch/);
});
