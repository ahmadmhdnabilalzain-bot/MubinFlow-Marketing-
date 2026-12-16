# Live run: connect the client's domain (LEDGER 4mb, 4kg)

Run on 16 Dec 2026. Read-only, cap 0 USD, no paid call. No DNS change
anywhere, and no provider's apply address was opened.

- `output.txt`: `discover` on six real domains on different providers
  (GoDaddy, Cloudflare x2, a UAE host, AWS Route 53, IONOS), `link` for
  a Cloudflare and a GoDaddy zone, the Domain Connect apply link built
  from GoDaddy's live settings (`apply-link.mjs`, printed, not opened),
  and `check` on a live site (passes) and a wrong expectation (fails).
- `faults.txt` / `faults.mjs`: sixteen planted faults, one at a time; each
  makes a test fail, and the restored file passes.
- `record.mjs`: how the test fixtures in `packages/domain-connect/tests/
  fixtures/` were recorded from the same live answers.

Findings: GoDaddy, Cloudflare and IONOS all offer Domain Connect, but
none has our template (HTTP 404), so no one-link route exists until the
owner submits `templates/mubinflow.ae.site-host.json`. The two UAE
hosts without a provider record fall to manual steps.
