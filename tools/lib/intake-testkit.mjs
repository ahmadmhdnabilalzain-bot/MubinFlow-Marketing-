<<<<<<< HEAD
import { intakeSet, listHash, requiredFields }
  from './intake-gate.mjs';
||||||| merged common ancestors
import { listHash } from './intake-gate.mjs';
=======
import { intakeSet, listHash, requiredFields } from './intake-gate.mjs';
>>>>>>> origin/claude/w-fourth-join

/** The answers of a website order, one for each required question: the
 * gate's own list, "None" where the stand-in has nothing to say. */
export function websiteAnswers(at = '2026-12-16T09:00:00.000Z') {
  const f = (value) => ({ value, at });
<<<<<<< HEAD
  const asked = requiredFields(intakeSet('website'), 'food-drink');
  return { ...Object.fromEntries(asked.map((x) => [x, f('None')])),
||||||| merged common ancestors
  return { contact: f('Mariam, 0501234567'), site: f('none'),
=======
  const rest = requiredFields(intakeSet('website'), 'food-drink')
    .map((field) => [field, f(`${field} as the client said it`)]);
  return { ...Object.fromEntries(rest),
>>>>>>> origin/claude/w-fourth-join
    contact: f('Mariam, 0501234567'), site: f('none'),
    offer: f('Custom cakes for families in Dubai'),
    action: f('Order a cake on WhatsApp'),
    whyUs: f('Fresh, made to order, delivered the same day'),
    feel: f('warm, trustworthy and approachable'),
    pages: f('One landing page'), tools: f('WhatsApp'),
    language: f('English and Arabic'), domain: f('Not yet'),
    launch: f('1 February'), enquiries: f('WhatsApp, Mariam'),
    licence: f('Trade licence shown as given'),
    analytics: f('None yet'), extras: f('None'), traffic: f('Under 100 a day'),
    maintainer: f('The owner'), hosting: f('Ours'), mapPin: f('None'),
    motion: f('Calm'), exports: f('None'), testimonials: f('None'),
    prices: f('On request'), pageWords: f('Ours to write'),
    serviceDetail: f('Custom cakes'), realPictures: f('Our own'),
    shop: f('No shop'), legalPages: f('Privacy page'),
    booking: f('None'), forms: f('A short enquiry form') };
}

/** The list the client confirmed, with its hash. */
export function confirmedList(at = '2026-12-16T09:00:00.000Z') {
  const list = ['1 landing page', 'English and Arabic', 'WhatsApp link'];
  const sha256 = listHash(list);
  return { list, sha256, confirmedSha256: sha256, confirmedAt: at };
}

// A signed intake as the intake chat makes it, for the tests of the
// gate (the chat's own tests build the real one in
// packages/marketing). `change` is merged over it.
export function signedIntake(change = {}) {
  const at = '2026-12-16T09:00:00.000Z';
  return { artifact: 'client-brief', service: 'website',
    scenario: 'new', client: 'demo-bakery', order: 'o-1', version: 2,
    signedBy: 'client-onboarding', signedAt: at, clientConfirmedAt: at,
    floor: websiteAnswers(at),
    benchmarks: [{ url: 'https://example.com/', like: 'calm layout' }],
    assetsMissing: { copy: true, photos: false, logo: false },
    deliverables: confirmedList(at),
    brief: { 'The business': 'A home bakery.' }, uploads: [],
    brandSource: { kind: 'none' }, sector: 'food-drink',
    sectorWords: 'A home bakery selling custom cakes.',
    websiteStudy: null, review: { enough: true, gaps: [],
      by: 'account-manager', briefVersion: 1, scenario: 'new', at },
    transcript: { turns: 6, sha256: 'a'.repeat(64) }, ...change };
}

/** An existing brand as the contract shapes it. */
export const EXISTING_BRAND = { kind: 'existing',
  logo: { file: 'logo.svg', from: 'current-site' },
  colours: [{ hex: 'C9A227', from: 'current-site' }], fonts: [], tone: [],
  confirmedByClient: true };
