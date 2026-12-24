# Domain and mail records

The domain and its records are the client's. We never ask a password (B54);
they, or whoever they name, make each change.
- Before touching DNS, copy every record. Never remove `MX` or a mail `TXT`.
- The domain account: a second sign-in step, auto renew on, an address the
  client still reads.
- SPF: one `TXT` record only, starting `v=spf1`, ending `~all` or `-all`; no
  more than 10 DNS look-ups (RFC 7208). Merge services into the one record.
- DKIM: switch it on at the mail provider and publish the record they give.
- DMARC: `_dmarc` `TXT` `v=DMARC1; p=none; rua=mailto:<their address>`; read
  the reports, then `quarantine`, then `reject` (RFC 9989).
- A domain that sends no mail: `v=spf1 -all` and `p=reject`.
- Mail a site sends comes from the client's domain through their provider,
  with the visitor in `Reply-To`, never in `From`.
- `CAA` names who may issue certificates (RFC 8659). Add only if asked, and
  include the host's own issuer or the padlock will stop renewing.

Read the live records without changing anything:
```
curl -s -H 'accept: application/dns-json' \
 'https://cloudflare-dns.com/dns-query?name=_dmarc.example.com&type=TXT'
```
(`name=` the domain, `type=` TXT, MX or CAA.) Run here on `example.com`.
Mail records themselves were not published or tested.
