// A signed intake as the intake chat makes it, for the tests of the
// gate (the chat's own tests build the real one in
// packages/marketing). `change` is merged over it.
export function signedIntake(change = {}) {
  const at = '2026-12-16T09:00:00.000Z';
  const f = (value) => ({ value, at });
  return { artifact: 'client-brief', service: 'website',
    scenario: 'new', client: 'demo-bakery', order: 'o-1', version: 2,
    signedBy: 'client-onboarding', signedAt: at, clientConfirmedAt: at,
    floor: { contact: f('Mariam'), language: f('en'), site: f('none') },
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
