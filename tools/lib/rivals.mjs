// Checks of org/category-rivals.json: the stored top five accounts
// of each category, one entry per city (today's were read for Dubai
// and, for legal services, for each emirate).
// the day it was read, or it is marked pending (no accounts yet).

const DAY = 86400000;
const KEBAB = /^[a-z]+(-[a-z]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const HANDLE = /^@[A-Za-z0-9._]+$/;
const FIVE = 5;
// 4bc: an account is placed by speciality and grade, never a sector.
const GRADES = ['luxury', 'premium', 'mid', 'value', 'not known'];
// 4hl: the study is reasoning, not a sum.
const STUDY = ['whoLeads', 'whyTheyWin', 'engagement',
  'contentAndHooks', 'howWeDoBetter'];
export const EMIRATES = ['abu-dhabi', 'dubai', 'sharjah', 'ajman',
  'umm-al-quwain', 'ras-al-khaimah', 'fujairah'];

// A text is a string, or a list of strings (lines kept under 80).
const text = (v) => (Array.isArray(v) ? v.length > 0 && v.every(text)
  : typeof v === 'string' && v.trim() !== '');

function accountProblems(at, accounts) {
  const out = [];
  if (accounts.length !== FIVE) {
    out.push(`${at}: needs ${FIVE} accounts, has ${accounts.length}`);
  }
  for (const a of accounts) {
    if (!HANDLE.test(a?.handle ?? '')) {
      out.push(`${at}: handle "${a?.handle}" is not an @handle`);
    }
    if (!text(a?.reason)) out.push(`${at}: ${a?.handle} has no reason`);
    if (!text(a?.speciality)) {
      out.push(`${at}: ${a?.handle} has no speciality`);
    }
    if (!GRADES.includes(a?.grade)) {
      out.push(`${at}: ${a?.handle} grade "${a?.grade}" is not one of `
        + GRADES.join(', '));
    }
  }
  return out;
}

function studyProblems(at, study) {
  if (!study || typeof study !== 'object') return [`${at}: no study`];
  return STUDY.filter((k) => !text(study[k]))
    .map((k) => `${at}: study has no ${k}`);
}

function emirateProblems(at, e, root) {
  const per = (root.perEmirate ?? []).includes(e.category);
  if (e.emirate === undefined) {
    return per ? [`${at}: needs an emirate row`] : [];
  }
  if (!per) return [`${at}: emirate rows are only for ${
    (root.perEmirate ?? []).join(', ') || 'no category'}`];
  return EMIRATES.includes(e.emirate) ? []
    : [`${at}: emirate "${e.emirate}" is not an emirate`];
}

function freshProblems(at, e, root, now) {
  if (!DATE.test(e.readOn ?? '') || Number.isNaN(Date.parse(e.readOn))) {
    return [`${at}: readOn "${e.readOn}" is not a date`];
  }
  const age = (now - Date.parse(e.readOn)) / DAY;
  if (age < 0) return [`${at}: readOn ${e.readOn} is in the future`];
  if (age > root.staleAfterDays) {
    return [`${at}: stale, read ${Math.floor(age)} days ago (limit `
      + `${root.staleAfterDays})`];
  }
  return [];
}

function entryProblems(e, root, now) {
  const at = `category-rivals ${e.category}${
    e.emirate ? ` (${e.emirate})` : ''}`;
  const accounts = Array.isArray(e.accounts) ? e.accounts : null;
  if (!KEBAB.test(e.category ?? '')) {
    return [`category-rivals "${e.category}" is not a kebab-case id`];
  }
  if (!accounts) return [`${at}: accounts is not a list`];
  const where = emirateProblems(at, e, root);
  if (e.pending !== undefined) {
    return [
      ...where,
      ...(text(e.pending) ? [] : [`${at}: pending has no note`]),
      ...(accounts.length ? [`${at}: pending but holds accounts`] : []),
    ];
  }
  if (!text(e.city)) where.push(`${at}: has no city`);
  const out = [...where, ...accountProblems(at, accounts),
    ...studyProblems(at, e.study)];
  // Unsigned is allowed: the strategist's review comes later (4vx).
  // A signature that is given must be the real signer's.
  if (e.signedBy !== null && e.signedBy !== root.signedBy) {
    out.push(`${at}: signedBy must be ${root.signedBy}`);
  }
  return [...out, ...freshProblems(at, e, root, now)];
}

const cityKey = (city) => String(city ?? '').trim().toLowerCase();

/** The entry of a category for the client's own city, or a plain note.
    Another city's entry never stands in for it. */
export function pickRivals(file, category, city) {
  if (!cityKey(city)) throw new Error('pickRivals: the client city is empty');
  const entry = (file.categories ?? []).find((e) => e.category === category
    && cityKey(e.city) === cityKey(city));
  return entry ? { entry }
    : { entry: null, note: 'no entry for this city yet' };
}

export function checkRivals(file, now = Date.now()) {
  const out = [];
  if (file.market !== 'Dubai') out.push('category-rivals: market is Dubai');
  if (!Number.isInteger(file.staleAfterDays) || file.staleAfterDays < 1) {
    out.push('category-rivals: staleAfterDays is not a positive integer');
  }
  for (const c of file.perEmirate ?? []) {
    if (!KEBAB.test(c)) out.push(`category-rivals: perEmirate "${c}" bad`);
  }
  const cats = Array.isArray(file.categories) ? file.categories : [];
  if (!cats.length) out.push('category-rivals: no categories');
  const seen = new Set();
  for (const e of cats) {
    const key = `${e.category}/${e.emirate ?? ''}/${cityKey(e.city)}`;
    if (seen.has(key)) {
      out.push(`category-rivals ${e.category}: listed twice`);
    }
    seen.add(key);
    out.push(...entryProblems(e, file, now));
  }
  return out;
}

/** Entries read but not yet signed: a notice, never a failure. */
export function awaitingSignOff(file) {
  return (file.categories ?? [])
    .filter((e) => e.pending === undefined && e.signedBy === null)
    .map((e) => `category-rivals ${e.category}${
      e.emirate ? ` (${e.emirate})` : ''}: awaiting ${file.signedBy} `
      + 'sign-off');
}
