// Media to plan (W-PLAN-TRACE, step 4): a per-shot sheet for the seat.
// For each planned shot: the plan item, what the film's written
// description says over that shot's seconds, match / partial / missing,
// and the measure where code has one (length, mouth against sound,
// face, colour, loudness). A shot marked missing returns the piece with
// that reason; the sheet goes on the record. The description is the
// timed one motion-gemini makes; nothing here makes a call.
import { coverage } from './plan-words.mjs';

export const MATCH = 0.5;
export const PARTIAL = 0.2;
const ROW = /^(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?) s: (.*?) Direction:/;

/** The timed entries of a description text: [{ start, end, what }]. */
export function entriesOf(text) {
  return String(text ?? '').split('\n').flatMap((l) => {
    const m = ROW.exec(l);
    return m ? [{ start: Number(m[1]), end: Number(m[2]), what: m[3] }]
      : [];
  });
}

const overlap = (a, b) => Math.min(a.to, b.end) - Math.max(a.from, b.start);
// an entry belongs to a shot when it mostly lies inside that shot's
// seconds (half of the shorter of the two, never under 0.3 s), so a
// long entry over a neighbour is not read as this shot's picture
const inside = (win, e) => overlap(win, e) >= Math.max(0.3, 0.5
  * Math.min(win.to - win.from, e.end - e.start));

/** Each shot's seconds window in the made film, in order. */
export function windowsOf(shots) {
  let at = 0;
  return shots.map((s) => {
    const w = { from: at, to: at + s.seconds };
    at = w.to;
    return w;
  });
}

function measuresOf(made, asked, checks) {
  const m = { length: { made: made.seconds, asked } };
  if (made.spoken && checks?.sync) m.sync = checks.sync.verdict;
  if (made.spoken && checks?.face) m.face = checks.face.verdict;
  return m;
}

function grade(status, m) {
  const bad = (m.sync && m.sync !== 'pass') || (m.face && m.face !== 'pass')
    || Math.abs(m.length.made - m.length.asked) > 1;
  return status === 'match' && bad ? 'partial' : status;
}

// a description with no timed entry cannot be held against the plan: the
// row says so, and nothing is returned on it (motion-gemini's always has)
function unchecked({ made, planned, checks }) {
  return { shot: made.id, plan: { scene: planned.look?.asked
    ?? planned.scene, seconds: planned.seconds ?? made.seconds },
  says: '', coverage: 0, status: 'unchecked', reason: 'the description '
    + 'has no timed entry to hold against the plan',
  measure: measuresOf(made, planned.seconds ?? made.seconds, checks) };
}

function rowOf({ made, planned, win, entries, checks }) {
  if (entries.length === 0) return unchecked({ made, planned, checks });
  const here = entries.filter((e) => inside(win, e));
  const says = here.map((e) => e.what).join(' ');
  const asked = planned.look?.asked ?? planned.scene;
  const cov = coverage(asked, says);
  const raw = here.length === 0 || cov < PARTIAL ? 'missing'
    : cov >= MATCH ? 'match' : 'partial';
  const m = measuresOf(made, planned.seconds ?? made.seconds, checks);
  const reason = here.length === 0 ? `the description has nothing between ${
    win.from} and ${win.to} s` : raw === 'missing' ? 'the description of '
    + `${win.from}-${win.to} s does not show the planned scene` : '';
  return { shot: made.id, plan: { scene: asked, seconds: planned.seconds
    ?? made.seconds, ...(planned.line ? { line: planned.line } : {}) },
  says, coverage: +cov.toFixed(2), status: grade(raw, m),
  ...(reason ? { reason } : {}), measure: m };
}

// a made shot the plan has no line for cannot be held against the plan
function unplanned(made, checks) {
  return { shot: made.id, plan: { scene: '', seconds: made.seconds },
    says: '', coverage: 0, status: 'unplanned', reason: 'the film holds '
    + 'a shot the plan has no line for', measure: measuresOf(made,
      made.seconds, checks) };
}

// a planned shot with no made shot: the film is shorter than its plan
function neverMade(p, i, checks) {
  const seconds = p.seconds ?? 4;
  return { shot: `s${i + 1}`, plan: { scene: p.look?.asked ?? p.scene,
    seconds }, says: '', coverage: 0, status: 'missing', reason: 'the '
    + 'plan holds this shot and the film has no shot made for it',
  measure: measuresOf({ seconds: 0 }, seconds, checks) };
}

/** The sheet: `film` is the film record (shots, checks, finish), `plan`
 * the writer's shots, `text` the film's written description. Returns
 * { rows, missing, partial, unplanned }. A film with no timed
 * description is `unchecked` row by row: it cannot be compared with its
 * plan. A shot on one side only (planned and not made, made and not
 * planned) is a row of its own, never a match. */
export function sheetOf({ film, plan, text }) {
  const entries = entriesOf(text);
  const wins = windowsOf(film.shots);
  const rows = [...film.shots.map((made, i) => plan[i] === undefined
    ? unplanned(made, film.checks) : rowOf({ made, planned: plan[i],
      win: wins[i], entries, checks: film.checks })),
  ...plan.slice(film.shots.length).map((p, k) => neverMade(p,
    film.shots.length + k, film.checks))];
  return { rows, missing: rows.filter((r) => r.status === 'missing'),
    partial: rows.filter((r) => r.status === 'partial'),
    unplanned: rows.filter((r) => r.status === 'unplanned'),
    film: { grade: film.finish?.grade?.length ?? 0,
      loudness: film.finish?.loudness ?? null } };
}

const cut = (t, n = 90) => (t.length > n ? `${t.slice(0, n - 1)}…` : t);

/** The sheet in words, for the seat that judges the film. */
export function sheetText(sheet) {
  const rows = sheet.rows.map((r) => `${r.shot} | plan: ${cut(r.plan.scene)
  }${r.plan.line ? ` (line: ${cut(r.plan.line, 40)})` : ''} | film says: `
    + `${r.says ? cut(r.says) : 'nothing'} | ${r.status} | length `
    + `${r.measure.length.made} s of ${r.measure.length.asked}`
    + `${r.measure.sync ? `, mouth ${r.measure.sync}` : ''}`
    + `${r.measure.face ? `, face ${r.measure.face}` : ''}`);
  return 'Plan against film, shot by shot (the plan is the writer\'s; '
    + 'the film is as the description reads it; measures by code):\n'
    + rows.join('\n');
}

/** Why the piece goes back: one reason per shot marked missing, one
 * per made shot the plan has no line for. */
export const sheetReasons = (sheet) => [...sheet.missing.map((r) => `film: `
  + `shot ${r.shot} of the plan is missing from the film: ${r.reason}`),
...(sheet.unplanned ?? []).map((r) => `film: shot ${r.shot} of the film `
  + `has no line in the plan: ${r.reason}`)];
