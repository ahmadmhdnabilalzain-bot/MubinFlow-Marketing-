// Walks two made-up clients through the scope and lists their
// website artifacts (LEDGER 4kg). Run: node --import tsx <this file>
import { marketingScope } from
  '../../packages/engine/src/marketing/scope.ts';
import { MARKETING_SERVICES } from '../../packages/contract/src/index.ts';

const base = (client, over = {}) => ({ client, period: '2026-12',
  budgets: { contentCreating: '1000.00', boostingAndOthers: '0.00' },
  ticked: ['instagram'],
  connections: [{ platform: 'instagram', state: 'linked' }],
  capabilities: [{ platform: 'instagram', contentKind: 'image',
    offered: true }],
  choice: { client, mode: 'experts' }, paidAdvertising: 'allowed',
  ...over });
const web = MARKETING_SERVICES.find((s) => s.id === 'website').artifacts;
for (const [name, input] of [
  ['organic-social-only (Noor Bakes, fictional)', base('noor-bakes')],
  ['website client (Layla Interiors, fictional)',
    base('layla-interiors', { website: true })],
]) {
  const r = marketingScope(input);
  const inScope = r.ok ? r.scope.inScope : [];
  const web_in = inScope.includes('website');
  console.log(name);
  console.log('  in scope:', inScope.join(', '));
  console.log('  website in scope:', web_in);
  console.log('  website artifacts:', web_in ? web.join(', ') : 'none');
  if (r.ok) {
    console.log('  website out because:',
      r.scope.out.find((o) => o.service === 'website')?.reason ?? '-');
  }
}
