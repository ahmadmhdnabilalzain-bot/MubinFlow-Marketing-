import { listHash } from './intake-gate.mjs';
import { intakeSet } from './intake-set.mjs';

// The made-up client's words, where a test or the code reads them.
const SAID = { contact: 'Mariam, 0501234567', site: 'none',
  offer: 'Custom cakes for families in Dubai',
  action: 'Order a cake on WhatsApp',
  whyUs: 'Fresh, made to order, delivered the same day',
  feel: 'warm, trustworthy and approachable', pages: 'One landing page',
  tools: 'WhatsApp', language: 'English and Arabic', domain: 'Not yet',
  launch: '1 February', enquiries: 'WhatsApp, Mariam',
  licence: 'Trade licence shown as given', exports: 'none' };

/** The answers of an order: one for every line of its service, built
 * from the list itself, so a new line is answered the day it lands. */
export function standInAnswers(service, at = '2026-12-16T09:00:00.000Z') {
  const lines = intakeSet(service).stages.flatMap((st) => st.questions)
    .filter((q) => q.field)
    .flatMap((q) => [q.field, ...(q.alsoFills ?? [])]);
  return Object.fromEntries(lines.map((f) => [f,
    { value: SAID[f] ?? `The client's answer on ${f}`, at }]));
}

/** The answers of a website order. */
export const websiteAnswers = (at) => standInAnswers('website', at);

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
