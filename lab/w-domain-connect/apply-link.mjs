// Builds the Domain Connect apply link from GoDaddy's live settings.
// The link is printed, never opened: our template is not onboarded.
// Signed with a throwaway key made for this run.
import { register } from 'tsx/esm/api';
register();
const r = '../../packages/domain-connect/src/';
const { marketingDiscover } = await import(r + 'discover.ts');
const { dohLookup } = await import(r + 'doh.ts');
const { marketingLiveHttp: http } = await import(r + 'http.ts');
const { marketingGrantLink } = await import(r + 'link.ts');
const { MARKETING_TEMPLATE } = await import(r + 'template.ts');
const { marketingNewSigningKey } = await import(r + 'sign.ts');
const d = await marketingDiscover('thenationalnews.com', http,
  dohLookup(http));
const g = marketingGrantLink(d.zone, MARKETING_TEMPLATE,
  { ip: '192.0.2.10', cname: 'site.host.example' },
  { settings: d.domainConnect.settings, host: 'www',
    redirectUri: 'https://app.mubinflow.ae/domain/back',
    now: new Date(), validForMinutes: 60,
    signing: { privatePem: marketingNewSigningKey().privatePem } });
console.log(g.url);
console.log('state expires', g.pending.expiresAt);
