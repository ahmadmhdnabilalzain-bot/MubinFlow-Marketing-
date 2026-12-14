# Launch day checklist

For the lead, on the owner's word. One step at a time; each has its way
back.

- 1. step: Set `launch.json` to `{ "launched": true }` on the launch branch and
  commit; check: `pnpm check` green; way back: revert the commit
- 2. step: `pnpm build` and `pnpm build:functions`; check: `dist/_headers` has
  no `X-Robots-Tag`; `dist/robots.txt` names the sitemap; way back: rebuild from
  the previous commit
- 3. step: Deploy Pages, then upload the sender Worker; check: the form sends
  one test message on the preview address; way back: redeploy the previous Pages
  deployment; re-upload the previous Worker
- 4. step: Attach `mubinflow.ae` to the Pages project; check:
  `https://mubinflow.ae/` answers 200 with the site; way back: detach the domain
- 5. step: Redirect `www.mubinflow.ae`, `mubinflow.com` and `www.mubinflow.com`
  to `https://mubinflow.ae` (301, path kept); check: each old address lands on
  the same path at `.ae`; way back: remove the redirect rules
- 6. step: Verify live: security headers, `/robots.txt`, `/sitemap.xml`,
  `/.well-known/security.txt`, an unknown address answers 404, `/ar/` unknown
  answers the Arabic 404; check: all as on the preview; way back: step 3's way
  back
- 7. step: Send the form once from `mubinflow.ae` in each language; check: two
  messages arrive, with the consent line; way back: remove the `CONTACT_SENDER`
  binding until fixed
- 8. step: Mail records for the sending domain (SPF, DKIM, DMARC); check: a test
  message passes all three; way back: none needed: fix the record
- 9. step: Add the site to Google Search Console and Bing Webmaster Tools;
  submit the sitemap; check: both accept the sitemap; way back: remove the
  property
- 10. step: Uptime monitor on `https://mubinflow.ae/` and on the form endpoint's
  405 answer to GET; check: an alert reaches the lead; way back: delete the
  monitor
- 11. step: Tag the release in git and write the tag and the two deployment ids
  in the ledger; check: tag pushed; way back: delete the tag

After launch: the monthly deletion task in `INCIDENT.md`, and the
`security.txt` expiry (a unit test fails when under 60 days remain).

## Later

Accepted for now and deliberately not built:

- an error-tracking service;
- mutation testing;
- an import-boundary lint rule;
- a pre-commit hook;
- per-environment configuration;
- a load test;
- retries anywhere in the mail path (a retry can send a mail twice).
