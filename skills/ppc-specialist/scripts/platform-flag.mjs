// Shared helpers for check-platform-build.mjs.
export const flag = (setting, severity, reason, fix) =>
  ({ setting, severity, reason, fix });

export function sectorFlags(b) {
  if ((b.client || {}).sector !== 'property') return [];
  return [flag('sector', 'error', 'Property clients are not served.',
    'Stop; hand the request to the account manager.')];
}

export function weeklyResults(daily, cost) {
  return daily && cost ? (daily * 7) / cost : Infinity;
}
