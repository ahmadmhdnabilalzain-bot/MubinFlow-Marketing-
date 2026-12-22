// A stand-in for the mail provider and the DNS lookup, answering inside
// the local runtime. `sent` holds the recipients it accepted.
const DOMAIN = 'mail.demo.example';
const rec = (type, name, value) => ({ record_type: type, name, value,
  valid: 'valid', is_active: true, cached: [] });
const domain = { domain: { name: DOMAIN, state: 'active',
  is_disabled: false, type: 'custom' }, sending_dns_records: [
  rec('TXT', DOMAIN, 'v=spf1 include:mailgun.org ~all'),
  rec('TXT', `k1._domainkey.${DOMAIN}`, 'k=rsa; p=MIGf'),
  rec('CNAME', `email.${DOMAIN}`, 'mailgun.org')] };
const dmarc = { Answer: [{ data: '"v=DMARC1; p=none"' }] };

export function mailStandIn(Response) {
  const state = { up: true, sent: [] };
  const json = (v, status = 200) => new Response(JSON.stringify(v),
    { status, headers: { 'content-type': 'application/json' } });
  state.answer = async (req) => {
    const u = new URL(req.url);
    if (u.hostname === 'cloudflare-dns.com') return json(dmarc);
    if (!state.up) return json({ message: 'down' }, 500);
    if (u.pathname === `/v4/domains/${DOMAIN}`) return json(domain);
    if (req.method === 'GET') return json({ items: [], paging: {} });
    const to = /name="to"\r\n\r\n([^\r]+)/.exec(await req.text())?.[1];
    state.sent.push(to);
    return json({ id: `<m-${state.sent.length}@${DOMAIN}>` });
  };
  return state;
}
