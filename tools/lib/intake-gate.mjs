// The intake gate of a website order (LEDGER 4lm steps 1 to 3, 4lc):
// no concept step starts without the signed intake of the intake chat,
// or, for our own site only, a recorded stand-in brief. The signed
// intake is checked against the required fields of the service
// (org/intake-fields.json; a test holds it equal to the contract).
import fs from 'node:fs';
import path from 'node:path';
import { sourceShapeProblems } from './brand-source.mjs';
import { intakeSectorProblems } from './reference-index.mjs';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const FIELDS = JSON.parse(fs.readFileSync(
  path.join(root, 'org', 'intake-fields.json'), 'utf8'));
export const INTAKE_FIELDS = FIELDS;

const readJson = (file) => {
  try { return { ok: true, json: JSON.parse(fs.readFileSync(file, 'utf8')) };
  } catch (e) { return { ok: false, why: e.message.slice(0, 120) }; }
};

/** Why a signed intake is not one, as a list; [] when it stands. */
export function signedIntakeProblems(s) {
  if (!s || typeof s !== 'object') return ['the intake is not an object'];
  const out = [];
  if (s.artifact !== 'client-brief') out.push('artifact is not client-brief');
  if (s.service !== FIELDS.service) {
    out.push(`service is not ${FIELDS.service}`);
  }
  if (s.signedBy !== 'client-onboarding') out.push('not signed by the '
    + 'client-onboarding agent');
  if (!s.clientConfirmedAt) out.push('the client has not confirmed');
  if (!(s.transcript?.turns >= 1)) out.push('no transcript of the chat');
  if (!FIELDS.scenarios.includes(s.scenario)) {
    out.push('the scenario is not upgrade or new');
  }
  for (const f of FIELDS.floor) {
    if (!s.floor?.[f]?.value) out.push(`floor fact not given: ${f}`);
  }
  out.push(...intakeSectorProblems(s));
  if (Object.keys(s.brief ?? {}).length === 0) out.push('the brief is empty');
  if (s.scenario === 'upgrade' && !s.websiteStudy) {
    out.push('an upgrade needs the website study');
  }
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
  return signedIntakeProblems(r.json).map((p) => `signed intake: ${p}`);
}

/** What the order records of its intake. */
export function intakeRecord(opts) {
  return opts.intake ? { kind: 'chat', file: opts.intake }
    : { kind: 'stand-in', file: opts.standIn };
}
