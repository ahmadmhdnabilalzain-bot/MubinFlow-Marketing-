// Free dry run of results teaching the agents (LEDGER 4wl): no model, no
// paid call, no real order. Three INVENTED fixture clients, two reporting
// periods, the real lesson store and the real rules. Run:
//   node --import tsx tools/result-lessons-dry-run.mjs \
//     > docs/verification/result-lessons.txt
import { addPiece, attachResults } from './lib/client-record.mjs';
import { postsOf } from './lib/result-posts.mjs';
import { traitCandidates } from './lib/result-trait-export.mjs';

const M = '../packages/marketing/src/marketing/index.ts';
const m = await import(M);
const AT = (p) => `${p}-28T10:00:00.000Z`;
const say = (s = '') => console.log(s);
let seq = 0;

function post(rec, period, o) {
  const id = `px${++seq}`;
  const piece = { id, date: o.date ?? `${period}-08`, channel: 'instagram',
    format: o.format, idea: `fixture idea ${id}`, hook: `fixture hook ${id}`,
    ...(o.traits ? { traits: o.traits } : {}),
    ...(o.season ? { season: o.season } : {}) };
  return attachResults(addPiece(rec, piece), id, { period,
    impressions: o.imp ?? 5000, metrics: { ctr: o.ctr } });
}

function period(rec, p, spec) {
  let r = rec;
  for (const [format, n, ctr, extra] of spec) {
    for (let i = 0; i < n; i += 1) {
      r = post(r, p, { format, ctr, ...(extra ?? {}) });
    }
  }
  return r;
}

const P1 = '2026-10';
const P2 = '2026-11';
const EID = { season: 'eid', date: '2026-11-10' };
const clients = {
  'fixture-dates-one': { sector: 'dates',
    p1: [['reel-15s', 6, 0.024], ['carousel-5', 6, 0.012]],
    p2: [['reel-15s', 6, 0.018], ['carousel-5', 6, 0.018]] },
  'fixture-dates-two': { sector: 'dates',
    p1: [['reel-15s', 6, 0.026], ['carousel-5', 6, 0.013]],
    p2: [['reel-15s', 6, 0.03], ['carousel-5', 6, 0.012],
      ['story-9s', 3, 0.004]] },
  'fixture-dates-three': { sector: 'dates',
    p1: [['reel-15s', 6, 0.03], ['carousel-5', 6, 0.015]],
    p2: [['reel-15s', 6, 0.03], ['carousel-5', 12, 0.012],
      ['gift-story', 6, 0.04, EID]] },
};

const store = m.marketingMemoryLessonStore();
const names = (xs) => xs.map((l) => l.rule).join(' | ') || 'none';

function approveAll(client, lessons) {
  for (const l of lessons) {
    const why = m.marketingMayDecide('account-manager', l, 'approve');
    if (why) throw new Error(why);
    store.replace({ ...l, status: 'approved', decidedBy: 'account-manager',
      decidedAt: AT(P1), reason: 'the figures hold over enough posts' });
  }
}

function run(label, key, p, spec, sector) {
  const rec = period({ version: 1, pieces: [] }, p, spec);
  const posts = postsOf(rec, { periods: [p] });
  const out = m.marketingResultLessons(store, { client: key, sector,
    period: p, at: AT(p), posts });
  say(`${label} ${key} (${posts.length} posts read)`);
  say(`  proposed: ${names(out.proposed)}`);
  out.proposed.forEach((l) => say(`    figures kept as evidence: ${
    l.quotes[0]}`));
  say(`  refreshed: ${names(out.refreshed)}`);
  for (const t of out.thin) say(`  too thin, refused: ${t.trait}: ${t.why}`);
  for (const r of out.refused) say(`  refused: ${r.trait}: ${r.why}`);
  for (const r of out.retire) say(`  no longer holds: ${r.id.slice(0, 8)} `
    + `(${store.get(key, r.id).rule}): ${r.why}`);
  return out;
}

say('RESULT LESSONS DRY RUN: FIXTURE (invented, not clients)');
say('No model, no paid call, no real order. Three invented clients of the '
  + 'invented sector "dates", channel instagram. The period\'s own posts '
  + 'are read; ctr is the metric; the client\'s own median is the bar.');
say();
say(`== PERIOD ${P1} ==`);
for (const [k, c] of Object.entries(clients)) {
  const out = run('after the period:', k, P1, c.p1, c.sector);
  approveAll(k, out.proposed);
  say(`  decided by account-manager (lesson_decide rules): approved ${
    out.proposed.length}`);
}
const show = (title) => {
  const all = Object.keys(clients).flatMap((k) => store.list(k));
  const c = traitCandidates(all);
  say(`${title}: ${c.length} candidate(s)`);
  c.forEach((x) => say(`  ${JSON.stringify(x)}`));
  return all;
};
say();
show('agency candidates after period 1 (three clients, no client data)');
say();
say(`== PERIOD ${P2} ==`);
const retireBy = {};
for (const [k, c] of Object.entries(clients)) {
  retireBy[k] = run('after the period:', k, P2, c.p2, c.sector);
}
say();
for (const [k, o] of Object.entries(retireBy)) {
  if (o.retire.length === 0) continue;
  const bad = m.marketingRetireResultLessons(store, k, o.retire,
    'social-media-manager', AT(P2));
  say(`${k}: social-media-manager tries to retire: ${
    bad.retired.length} retired; ${bad.refused[0]?.why}`);
  const ok = m.marketingRetireResultLessons(store, k, o.retire,
    'account-manager', AT(P2));
  say(`${k}: account-manager retires ${ok.retired.length}`);
}
say();
const all = show('agency candidates after period 2 (one client dropped '
  + 'the trait)');
say();
const key = 'fixture-dates-two';
const ask = (client, role) => m.marketingLessonMatch(store.list(client),
  store.agency(), role, 'content-calendar').map((l) => l.rule);
say(`${key} maker reads:    ${ask(key, 'social-media-manager').join(' | ')}`);
say(`${key} reviewer reads: ${ask(key, 'creative-director').join(' | ')}`);
say(`a client with no lessons reads: ${ask('fixture-other',
  'social-media-manager').length} lesson(s)`);
const own = (c) => store.list(c).filter((l) => l.status === 'approved');
say(`approved lessons of fixture-dates-three: ${names(own(
  'fixture-dates-three'))}`);
say(`lessons held in total: ${all.length}`);
