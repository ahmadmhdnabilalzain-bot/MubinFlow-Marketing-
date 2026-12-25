# `site_speed`: the speed test of one page

Verified: 2026-12-15 against the contract and the tool host.

Use it for the lab and, where the service has them, the field figures
of one page of the client's own live site, for one view. The web
developer and the SEO and Conversion Specialists may call it.

## The ask

`{ client, address, view }`

- `client`: the task's client, or the call is `other-client`.
- `address`: a full `http` or `https` address of at most 2,000
  characters, on the client's own site or a link the client gave at
  intake.
- `view`: `mobile` or `desktop`.

A preview id is not accepted here: the ask's shape wants a full
`http` or `https` address, so `pv_...` is refused as `bad-input`.
For the lab speed of your own preview, read `timing` (LCP and CLS)
from [`site_check`](site-check.md) and say it is one lab reading.

## What the answer means

`report` is what the speed service gave on the day it was run. A lab
figure is one run in one laboratory, not what visitors saw; a figure
from real visitors is there only where the service had it. Write "not
read" for any figure the report does not hold. Run it again after a
fix and compare like with like (same view, same page).

## Refusals

- `other-client`: `client` is not the task's. Next: fix `client`.
- `not-your-document`: you are not allowed this tool. Next: stop.
- `bad-input`: the address is not a full `http` or `https` one, such as a
  preview id. Next: give the live address, or use `site_check`.
- `source-refused`: not the client's own address, or the service said no (its
  code is in the words). Next: use an own address.
- `over-quota`: the service is rate-limiting. Next: wait; write "not read" in
  the report for now.
- `not-connected`: the speed test is not connected (Google's key is not
  named). Next: write the figures as "not read".

Never invent a figure; never read a lab figure as a field figure.
