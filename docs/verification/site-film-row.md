# A `site_check` film whose send got no job id

Scenario run on 2026-12-27: the real film port (`filmPart`), the real
paid records and the real team pass (`job-rows`), in processes killed
for real at each file write. The studio is a stand-in: no RunPod call,
no money.

Run: `npx vitest run tests/site-film-row.test.ts` in
`packages/host-prod`.

What it shows:

- A death at any write of a film ask leaves at most one send. Where the
  film is not there afterwards, the team has one row naming the client,
  the page and the width.
- "stop" (do not buy it yet) buys nothing.
- Go-on buys exactly one more, and the next check gets the film.
- The same holds for a death at any write of the go-on's own run.
- A go-on whose send is lost too asks the team again. An answer already
  used buys no second send.

Limits:

- One row for each film that was lost. A check films several sizes at
  once, so one death can leave more than one.
- Go-on does not start the check: the film is bought when `site_check`
  is next run for that page.
