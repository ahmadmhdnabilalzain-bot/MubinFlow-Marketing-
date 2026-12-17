// Shared helpers for check-platform-build.mjs and check-meta-build.mjs.
export const flag = (setting, severity, reason, fix) =>
  ({ setting, severity, reason, fix });

// A build about a specific property is held until the advertising permit
// number and, where the emirate issues one, QR code are on file
// (LEDGER 4hb). Which emirate's permit,
// and what the advert must show: compliance
// `property-advertising-permits.md`. A general brand build with
// `showsSpecificProperty: false` is not held. An organic post (`organic:
// true`) needs the permit as much as a paid advert does.
export function permitFlags(b) {
  if ((b.client || {}).sector !== 'property') return [];
  if (b.showsSpecificProperty === false) return [];
  const p = b.permit || {};
  const missing = [];
  if (!String(p.number || '').trim()) missing.push('number');
  if (!p.qr && p.qrNotIssued !== true) missing.push('QR code');
  if (!missing.length) return [];
  const what = b.organic === true ? 'organic post' : 'advert';
  return [flag('permit', 'error',
    `A specific-property ${what} has no permit ${missing.join(' or ')}.`,
    'Hold the build: not published, not boosted, not released as final. '
    + 'Ask the account manager for the permit from the client.')];
}

export function sectorFlags(b) {
  return permitFlags(b);
}

export function weeklyResults(daily, cost) {
  return daily && cost ? (daily * 7) / cost : Infinity;
}
