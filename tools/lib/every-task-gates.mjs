// Who checks a task that names no signer of its own, where the code shows
// it: a later step of the same order that approves the result, or the
// agent who reads a support matter before it goes. Nothing else is named.

/** step -> [who holds the gate, the gate's step], by kind of step. */
const GATES = {
  'search-step': {
    'audit-technical': ['performance-lead', 'approval'],
    'audit-onpage': ['performance-lead', 'approval'],
    'audit-local': ['performance-lead', 'approval'],
    'audit-geo': ['performance-lead', 'approval'],
    themes: ['performance-lead', 'approval'],
    'change-set': ['performance-lead', 'approval'],
    'fix-proposal': ['client', 'fix-approval'],
  },
  'logo-step': {
    routes: ['client', 'pick'], 'routes-more': ['client', 'pick'],
    adjust: ['client', 'pick'], fix: ['code', 'kit-gates'],
    revise: ['code', 'kit-gates'], kit: ['code', 'kit-gates'],
    'kit-gates': ['the kit\'s signers', 'approval'],
  },
  // the client's yes to the money is for the ads as they stood
  'ads-step': { creatives: ['client', 'money'] },
  'schedule-step': { calendar: ['client', 'approve'] },
};

const ROUTE = /(\w+):\s*\{[^}]*?seat:\s*"([\w-]+)",\s*escalatesTo:\s*(\S+)/g;

/** The reader of a support topic, as marketingSupportReader picks them. */
function reader(src, topic) {
  const text = src.read(
    'packages/marketing/src/marketing/services/support-seats.ts');
  const row = [...text.matchAll(ROUTE)].find((m) => m[1] === topic);
  if (!row) return null;
  const above = /"([\w-]+)"/.exec(row[3])?.[1];
  return above ?? (row[2] === 'account-manager'
    ? 'managing-director' : 'account-manager');
}

/** The named gate of a task, or null. */
export function gateOf(src, t) {
  const gate = GATES[t.kind]?.[t.name];
  if (gate) return `${gate[0]}, ${gate[1]} step`;
  if (t.kind !== 'support-topic') return null;
  const who = reader(src, t.name);
  return who && `${who}, who reads and passes its words`;
}
