# Live run: connect the client's domain (LEDGER 4mb, 4kg)

Run on 16 Dec 2026. Read-only, cap 0 USD, no paid call. No DNS change
anywhere, and no provider's apply address was opened.

- `output.txt`: `discover` on six real domains on different providers
  (GoDaddy, Cloudflare x2, a UAE host, AWS Route 53, IONOS), `link` for
  a Cloudflare and a GoDaddy zone, the Domain Connect apply link built
  from GoDaddy's live settings (`apply-link.mjs`, printed, not opened),
  and `check` on a live site (passes) and a wrong expectation (fails).
- `faults.txt` / `faults.mjs`: twenty-five planted faults, one at a time; each
  makes a test fail, and the restored file passes.
- `record.mjs`: how the test fixtures in `packages/domain-connect/tests/
  fixtures/` were recorded from the same live answers.

Findings: GoDaddy, Cloudflare and IONOS all offer Domain Connect, but
none has our template (HTTP 404), so no one-link route exists until the
owner submits `templates/mubinflow.ae.site-host.json`. The two UAE
hosts without a provider record fall to manual steps.

## Added after the owner's decisions (set-up guides, signing)

- `screens-needed.md`: every picture the guides need, per provider, for
  real screenshots to be captured from our own accounts. Nothing was
  invented or generated.
- `sample-guide-tasjeel-ar.html`: the Tasjeel.ae guide in Arabic, with
  the exact record values and the picture slots.
- Four checked guides (Cloudflare, GoDaddy, Tasjeel.ae two variants,
  AEserver). du and e&: no official help page found, so "guide needed".
- `packages/domain-connect/guides/namecheap.draft.json`: a draft built by
  the tool from Namecheap's own help page, unchecked, English only.
- Four paid search credits were spent through the Firecrawl search tool
  while looking for help pages, outside `tools/lib/usage.mjs`; every later
  read used `tools/web.mjs`. This is reported to the lead.
