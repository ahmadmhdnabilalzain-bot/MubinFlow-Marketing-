# What was tried, page by page: security/ (24 December 2026)

Runs are described in `secure-sources.md`. "Trial" is the fresh reader who
built an invented caterer's site from these pages alone, before the pages
were mended; the mended code was run again, the trial was not.

| Page | What was run and seen |
|---|---|
| index | the trial started here and found each page it needed |
| headers | sent by a server, nginx and Apache; injected script refused |
| hosts | nginx 1.24.0 and Apache 2.4.58 blocks, redirects, 403s; other |
| | hosts not run |
| forms | each server answer in the table, by tests; proxy advice not run |
| forms-code | 11 tests on the code as copied from the page |
| uploads | the same tests: kinds, size, a PDF inside a multipart post |
| personal-data | the trial built its privacy page from it; law from u.ae |
| keys | the delivery check refused planted key patterns in tests |
| sign-in | only the hashing sample; cookie and flow not run |
| payments | the notice check, by tests; never against Stripe |
| third-party | pinned script ran, a changed one did not; embed line not run |
| cookies | reject, accept twice, withdraw, in Chromium |
| dependencies | `pnpm audit --prod` and a locked install on this repository |
| errors | a forced 500 and a 404, screenshots at 1440 and 390 |
| backups | archive, checksum, restore, compare |
| domain-mail | only the DNS reads; no record was published |
| checking | the command run on built sample folders; its tests |
| ../MAP | security row added; `clean-pool-shape.mjs check` passed |
