// The creative director's review of named pages, in one call. A page
// under the floor goes back to its writer with the reasons, and the
// director reads it again (copy-review-talk) until it is confirmed.
import { fileHeld } from './held-file.mjs';
import { changeRows } from './held-rows.mjs';
/** Words compared without spaces, case and punctuation. */
const bare = (x) => String(x).toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

/** True where a page still says, word for word, what a finding of it
 * quoted: it stands without asking. */
const stillSays = (open, pages) => pages.some((p) => (open?.[p.name]?.faults
  ?? []).some((f) => [...String(f).matchAll(/"([^"]{3,})"/g)]
  .some(([, words]) => Object.values(p.en ?? {})
    .some((v) => bare(v).includes(bare(words))))));

/** True where all that holds the pages is work handed back, and each page
 * it was found on is another now, the refused words gone. */
function changedSince({ talks = [], open }, pages) {
  if (stillSays(open, pages)) return false;
  const back = talks.filter(sentBack);
  const other = (t) => JSON.parse(t.turns.find((x) => x.kind === 'answer')
    ?.text ?? '[]').every((p) => bare(JSON.stringify(p)) !== bare(
    JSON.stringify(pages.find((q) => q.name === p.name) ?? null)));
  return back.length > 0 && back.every(other)
    && talkProblems(talks.filter((t) => !sentBack(t))).length === 0;
}

const marked = (rows) => rows.some((r) => r.score < SCORE_FLOOR);
const rowOf = (t, order) => ({ kind: 'held', order, matter: t.id,
  seat: 'copywriter', to: 'account-manager',
  why: `replaced, not yet judged: ${t.id}. The page came back unchanged.` });

export async function reviewPages(pages, had, io) {
  const holding = stillHolds(had.talks);
  // handed back, and the pages it was found on are changed: judged fresh
  const fresh = changedSince(had, pages);
  if (!fresh && holding.some((t) => !t.replacedBy)) {
    return resumed(pages, had, io);
  }
  // only replaced talks hold: nobody has judged these pages, so they are
  // read anew, and nothing an old ruling settled stands. The pages' rounds
  // are kept: a fault seen a third time is the manager's again
  const anew = !fresh && holding.length > 0;
  // asked once since the release, and no new page came: it waits
  if (anew && !fresh && had.asked === JSON.stringify(pages)) {
    return { pages, said: '', record: had, baseline: had.baseline };
  }
  const said = await io.ask(pages);
  const rows = io.baseline ? verdictsOf(said, pages, io.baseline)
    : scoresIn(said, pages.map((p) => p.name));
  const scores = Object.fromEntries(rows.map((r) => [r.name, r.score]));
  const record = { scores, sentBack: [...had.sentBack ?? []],
    refused: {}, talks: [...had.talks ?? []], open: {},
    // the faults a ruling settled, and each page's rounds since its last
    settled: anew || fresh ? [] : [...had.settled ?? []],
    rounds: { ...had.rounds } };
  const next = [...pages];
  io.save?.(record, next);
  for (const [i, row] of rows.entries()) {
    // after a handed back finding only the judge's "mended" ends it
    if (row.score >= SCORE_FLOOR && !(fresh && row.open?.length)) continue;
    // a fault a ruling settled opens no talk; a new one reaches the writer
    const asked = askedOf(row, io.baseline);
    const faults = asked.faults.filter((f) => !isSettled(record, row.name, f));
    if (!faults.length) continue;
    record.open[row.name] = { ...asked, faults };
    record.rounds[row.name] = (record.rounds[row.name] ?? 0) + 1;
    const why = faults.length === asked.faults.length
      ? row.reasons : faults.join(' ');
    const got = await sendBack(next[i], why, io.rewrite);
    next[i] = got.page;
    record.sentBack.push(row.name);
    if (got.refused) record.refused[row.name] = got.refused;
    io.save?.(record, next);
  }
  if (fresh && Object.keys(record.open).length === 0) {
    closeSentBack(record.talks, () => true, 'the changed pages',
      io.home?.rows);
  }
  record.baseline = nextBaseline(rows, io.baseline);
  // the same pages again answer nothing: no talk opens on them, and the
  // replaced one still holds
  if (anew && marked(rows)
    && JSON.stringify(next) === JSON.stringify(pages)) {
    record.asked = JSON.stringify(pages);
    io.save?.(record, next);
    if (io.home) fileHeld(io.home.rows, rowOf(holding[0], io.home.job));
    return { pages: next, said, record, baseline: record.baseline };
  }
  if (Object.keys(record.open).length > 0) await copyTalk(record, next, io);
  else if (anew && !marked(rows)) {
    // new pages read with nothing to send back: judged, and the row goes
    for (const t of record.talks) {
      if (t.replacedBy) t.judged = true;
    }
    io.save?.(record, next);
    if (io.home) {
      for (const t of holding) {
        changeRows(io.home.rows, io.home.job, t.id, () => null);
      }
    }
  }
  return { pages: next, said, record, baseline: record.baseline };
}
