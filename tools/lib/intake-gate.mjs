// The intake gate of an order (LEDGER 4lm steps 1 to 3, 4lc, 4pj): no
// concept step starts without the signed intake of the intake chat,
// or, for our own site only, a recorded stand-in brief. The signed
// intake is checked against the question set of its service
// (org/intake/<service>.json; a test holds it equal to the contract):
// the required answers (the sector among them), the reference sites or
// a picked style direction, the assets flag, and the deliverable list
// the client confirmed.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { countedGroupProblems } from './counted-group.mjs';
import { sourceShapeProblems } from './brand-source.mjs';
import { intakeSectorProblems } from './reference-index.mjs';
import { changeProblems } from './visual-flow-amend.mjs';
import { fileURLToPath } from 'node:url';
import { intakeSet, requiredFields } from './intake-set.mjs';
import { commandNow } from './hand-in.mjs';

export { intakeSet, requiredFields };

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const FIELDS = JSON.parse(fs.readFileSync(
  path.join(root, 'org', 'intake-fields.json'), 'utf8'));
export const INTAKE_FIELDS = FIELDS;

<<<<<<< HEAD
||||||| merged common ancestors
/** The question set of a service, or null when it has none. */
export function intakeSet(service) {
  const f = path.join(root, 'org', 'intake', `${service}.json`);
  if (!/^[a-z-]+$/.test(String(service)) || !fs.existsSync(f)) return null;
  return JSON.parse(fs.readFileSync(f, 'utf8'));
}

/** The answers a set requires: each required question's field and the
 * fields it also fills. */
export function requiredFields(set, sector) {
  return set.stages.flatMap((s) => s.questions).filter((q) =>
    (q.required || q.requiredFor?.includes(sector)) && q.field)
    .flatMap((q) => [q.field, ...(q.alsoFills ?? [])]);
}

=======
const rawSet = (name) => JSON.parse(fs.readFileSync(
  path.join(root, 'org', 'intake', `${name}.json`), 'utf8'));
const shared = (name) => (name === 'every'
  ? ['every-company', 'every-order'] : [name]);

/** The question set of a service with the lines it shares (`with`),
 * merged by id as the contract merges them; null when it has none. */
export function intakeSet(service) {
  const f = path.join(root, 'org', 'intake', `${service}.json`);
  if (!/^[a-z-]+$/.test(String(service)) || !fs.existsSync(f)) return null;
  const own = rawSet(service);
  const by = new Map();
  const home = new Map();
  const names = [...(own.with ?? []).flatMap(shared), service];
  for (const st of names.flatMap((n) => rawSet(n).stages)) {
    for (const q of st.questions) {
      if (own.without?.includes(q.id)) continue;
      if (!home.has(q.id)) home.set(q.id, st.id);
      by.set(q.id, { ...by.get(q.id), ...q });
    }
  }
  return { ...own, stages: own.stages.map((st) => ({ ...st, questions:
    [...by.values()].filter((q) => home.get(q.id) === st.id) })) };
}

/** The answers a set requires: each required question's field and the
 * fields it also fills. A line its own rule may leave out is held by
 * the chat, which reads the answers; here only its sector is read. */
export function requiredFields(set, sector) {
  return set.stages.flatMap((s) => s.questions).filter((q) => q.field
    && (q.requiredFor?.includes(sector) || (q.required && !q.skipIf)))
    .flatMap((q) => [q.field, ...(q.alsoFills ?? [])]);
}

>>>>>>> origin/claude/w-fourth-join
/** The hash of a deliverable list (the same as the chat's). */
export const listHash = (list) => crypto.createHash('sha256')
  .update(list.join('\n')).digest('hex');

/** Why the three guardrails of a signed intake do not hold. */
function guardrailProblems(s, set) {
  const out = [];
  for (const b of s.benchmarks ?? []) {
    const site = typeof b.url === 'string' && b.url.trim() !== ''
      && !b.handle;
    const acct = /^@[\w.]{1,60}$/.test(b.handle ?? '') && b.platform
      && !b.url;
    const named = typeof b.named === 'string' && b.named.trim() !== '';
    if (!(site || acct || named) || !b.like) out.push('a reference is a '
      + 'name, a web address or a handle with its platform, and what '
      + 'the client likes');
  }
  const a = s.assetsMissing;
  const kinds = ['copy', 'photos', 'logo'];
  if (!a || kinds.some((k) => typeof a[k] !== 'boolean')) {
    out.push('assetsMissing is not recorded for copy, photos and logo');
  }
  const d = s.deliverables;
  if (!d?.list?.length) out.push('no deliverable list');
  else if (d.sha256 !== listHash(d.list)) {
    out.push('the deliverable list does not match its hash');
  } else if (!d.confirmedAt || d.confirmedSha256 !== d.sha256) {
    out.push('the client has not confirmed the current deliverable list');
  }
  return out;
}

const readJson = (file) => {
  try { return { ok: true, json: JSON.parse(fs.readFileSync(file, 'utf8')) };
  } catch (e) { return { ok: false, why: e.message }; }
};

function brandProblems(s) {
  const out = [];
  const b = s.brandSource;
  out.push(...sourceShapeProblems(b));
  if (b?.kind === 'existing' && b.confirmedByClient !== true) {
    out.push("an existing brand needs the client's confirmation");
  }
  if (s.scenario === 'upgrade' && b?.kind === 'none'
    && !(s.websiteStudy?.logoFound === 'no' && s.noLogoConfirmedAt)) {
    out.push('an upgrade has a logo on its site: the brand source is '
      + 'existing unless the survey found no logo and the client said so');
  }
  return out;
}

/** Why a signed intake is not one, as a list; [] when it stands. */
/** A must-have still open keeps concepts from starting (LEDGER 5bw); a
 * brief signed before needs were kept carries none and passes. */
function openNeeds(s) {
  return (Array.isArray(s.needs) ? s.needs : [])
    .filter((n) => n?.must && n.status !== 'met')
    .map((n) => `still needed before work starts: ${n.what} (${n.id})`);
}

export function signedIntakeProblems(s) {
  if (!s || typeof s !== 'object') return ['the intake is not an object'];
  const out = [];
  if (s.artifact !== 'client-brief') out.push('artifact is not client-brief');
  const set = intakeSet(s.service);
  if (!set) out.push(`no question set for service ${s.service}`);
  if (s.signedBy !== 'client-onboarding') out.push('not signed by the '
    + 'client-onboarding agent');
  if (!s.clientConfirmedAt) out.push('the client has not confirmed');
  if (!(s.transcript?.turns >= 1)) out.push('no transcript of the chat');
  if (!FIELDS.scenarios.includes(s.scenario)) {
    out.push('the scenario is not upgrade or new');
  }
  for (const f of set ? requiredFields(set, s.sector) : []) {
    if (!s.floor?.[f]?.value) {
      out.push(f === 'sector' ? 'sector is not set: the client\'s '
        + 'business sector is not recorded' : `answer not given: ${f}`);
    }
  }
  out.push(...intakeSectorProblems(s));
  if (set) out.push(...guardrailProblems(s, set));
  if (Object.keys(s.brief ?? {}).length === 0) out.push('the brief is empty');
  out.push(...countedGroupProblems(s));
  if (s.scenario === 'upgrade' && !s.websiteStudy) {
    out.push('an upgrade needs the website study');
  }
  (Array.isArray(s.changeList) ? s.changeList : []).forEach((c, n) =>
    out.push(...changeProblems(c, n + 1)));
  if (set?.needs.brandSource) out.push(...brandProblems(s));
  out.push(...openNeeds(s));
  const r = s.review;
  if (!r || r.enough !== true || r.by !== FIELDS.reviewer) {
    out.push('no recorded yes of the reviewer');
  } else if (r.scenario !== s.scenario) {
    out.push('the reviewer judged another scenario');
  }
  return out;
}

/** The refusals of `init` for the intake options; [] when it may open.
 * `opts`: intake (signed intake file), standIn (stand-in brief file),
 * job ('client' or 'agency-only'). */
export function intakeProblems(opts) {
  const { intake, standIn } = opts;
  const own = opts.job === 'agency-only';
  if (intake && standIn) return ['give the signed intake or the stand-in '
    + 'brief, not both'];
  if (!intake && !standIn) {
    return [own ? 'no intake: our own site may skip the chat only with a '
      + 'recorded stand-in brief (--stand-in-brief <file>)'
      : 'no intake: a client job needs the signed intake of the chat '
      + '(--intake <file>)'];
  }
  if (standIn) {
    if (!own) return ['a stand-in brief is for our own site only; a '
      + 'client job runs the chat'];
    const f = path.resolve(standIn);
    const ok = fs.existsSync(f) && fs.statSync(f).isFile()
      && fs.statSync(f).size > 0;
    return ok ? [] : [`the stand-in brief ${standIn} is not a file with `
      + 'content'];
  }
  const r = readJson(path.resolve(intake));
  if (!r.ok) return [`the signed intake ${intake} cannot be read: ${r.why}`];
  const notWeb = r.json?.service === 'website' ? []
    : ['the visual flow builds websites: the intake is for service '
      + `${r.json?.service}`];
  return [...notWeb, ...signedIntakeProblems(r.json)].map((p) =>
    `signed intake: ${p}`);
}

const ROOT = fileURLToPath(new URL('../../', import.meta.url))
  .replace(/\/$/, '');

/** Why a typed intake name is not taken: an order files it as typed, so a
 * relative one says one thing only, from the repository root. */
export function typedProblems(option, typed) {
  if (!typed || path.isAbsolute(typed)) return [];
  if (process.cwd() === ROOT && path.dirname(typed) !== '.') return [];
  const whole = path.resolve(typed);
  const argv = process.argv.slice(1).map((a) => (a === typed ? whole : a));
  return [`${typed} is a relative name, taken only for a folder under `
    + `${ROOT} and typed there (--${option}). Type this, with the whole `
    + `path: ${commandNow({}, argv)}`];
}

/** What the order records of its intake. */
export function intakeRecord(opts) {
  return opts.intake ? { kind: 'chat', file: opts.intake }
    : { kind: 'stand-in', file: opts.standIn };
}
