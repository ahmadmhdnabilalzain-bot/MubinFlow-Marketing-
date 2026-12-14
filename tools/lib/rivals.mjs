// Checks of org/category-rivals.json: the stored top five accounts of
// each category in Dubai. An entry is fresh for `staleAfterDays` from
// the day it was read, or it is marked pending (no accounts yet).

const DAY = 86400000;
const KEBAB = /^[a-z]+(-[a-z]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const HANDLE = /^@[A-Za-z0-9._]+$/;
const FIVE = 5;

const text = (v) => typeof v === 'string' && v.trim() !== '';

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
  }
  return out;
}

function freshProblems(at, e, root, now) {
  if (!DATE.test(e.readOn ?? '')) {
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
  const at = `category-rivals ${e.category}`;
  const accounts = Array.isArray(e.accounts) ? e.accounts : null;
  if (!KEBAB.test(e.category ?? '')) {
    return [`category-rivals "${e.category}" is not a kebab-case id`];
  }
  if (!accounts) return [`${at}: accounts is not a list`];
  if (e.pending !== undefined) {
    return [
      ...(text(e.pending) ? [] : [`${at}: pending has no note`]),
      ...(accounts.length ? [`${at}: pending but holds accounts`] : []),
    ];
  }
  const out = accountProblems(at, accounts);
  if (e.signedBy !== root.signedBy) {
    out.push(`${at}: signedBy must be ${root.signedBy}`);
  }
  return [...out, ...freshProblems(at, e, root, now)];
}

export function checkRivals(file, now = Date.now()) {
  const out = [];
  if (file.market !== 'Dubai') out.push('category-rivals: market is Dubai');
  if (!Number.isInteger(file.staleAfterDays) || file.staleAfterDays < 1) {
    out.push('category-rivals: staleAfterDays is not a positive integer');
  }
  const cats = Array.isArray(file.categories) ? file.categories : [];
  if (!cats.length) out.push('category-rivals: no categories');
  const seen = new Set();
  for (const e of cats) {
    if (seen.has(e.category)) {
      out.push(`category-rivals ${e.category}: listed twice`);
    }
    seen.add(e.category);
    out.push(...entryProblems(e, file, now));
  }
  return out;
}
