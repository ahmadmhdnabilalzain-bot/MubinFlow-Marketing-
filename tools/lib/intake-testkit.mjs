// A signed intake as the intake chat makes it, for the tests of the
// gate (the chat's own tests build the real one in
// packages/marketing). `make` takes changes to the brief.
export function signedIntake(change = {}) {
  const at = '2026-12-16T09:00:00.000Z';
  const a = (value) => ({ value, source: 'client', at });
  const brief = { business: a('Dune Bakery'), audience: a('families'),
    goal: a('orders'), languages: a('en+ar'), pages: a('home, menu'),
    brand: a('logo'), contact: a('form'), approver: a('the owner'),
    'existing-site': a('none'),
    'legal-pages': a('agency-standard'), ...change };
  return { artifact: 'client-brief', service: 'website',
    client: 'demo-bakery', order: 'o-1', version: 1,
    signedBy: 'client-onboarding', signedAt: at, clientConfirmedAt: at,
    requiredFields: Object.keys(brief), brief, extras: {},
    websiteStudy: null, legal: { drafter: 'agency-standard',
      pages: ['privacy', 'terms', 'cookies'], note: 'starting text' },
    transcript: { turns: 6, sha256: 'a'.repeat(64) } };
}
