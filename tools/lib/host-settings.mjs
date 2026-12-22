// Settings the owner has given that live on the site's host, never in
// the repository: an order's `hostSettings` rows say the setting's name,
// what it is for and when it was given, and never hold its value.
const USES = { 'contact-inbox': 'inbox', 'client-app': 'app' };
const KEYS = ['setting', 'for', 'given', 'on', 'ledger'];

const rowFaults = (r) => [
  ...Object.keys(r).filter((k) => !KEYS.includes(k))
    .map((k) => `it may not hold "${k}"`),
  ...(/^[A-Z][A-Z0-9_]+$/.test(r.setting ?? '') ? [] : ['no setting name']),
  ...(USES[r.for] ? [] : ['no known use']),
  ...(typeof r.given === 'boolean' ? [] : ['given is not yes or no']),
  ...(!r.given || /^\d{4}-\d\d-\d\d$/.test(r.on ?? '') ? []
    : ['no date it was given'])];

/** { inbox?, app?, problems }: each given setting by its use. */
export function hostOf(order) {
  const out = { problems: [] };
  for (const row of order?.hostSettings ?? []) {
    const bad = rowFaults(row);
    out.problems.push(...bad.map((b) =>
      `host-settings: ${row.setting ?? row.for ?? 'a row'}: ${b}`));
    if (bad.length === 0 && row.given) out[USES[row.for]] = row;
  }
  return out;
}

export const GIVEN = 'given; set on the host';
