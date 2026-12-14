# Vendor-setting questions (D70): web-developer

Keys are in the named file. Settings were read on 2026-12-14.

### Q1 [Expert]
A Supabase table in `public` has row level security on and a select
policy for `authenticated`, but anyone can still insert rows with the
public key. Why, and what is the first check?

Expected: Grants are separate from policies; `anon` may still hold the
  default insert grant, and adding a policy does not take it back.
  Revoke the grant and test as anon.

File: library/f4/serverless-and-databases.md

### Q2
A view over a protected table returns every row to a signed-in user.
Why?

Expected: Views are created as the `postgres` user (security definer)
  and bypass RLS by default; treat the view as a table.

File: library/f4/serverless-and-databases.md

### Q3 [Expert]
A Worker that renders server-side pages returns error 1102 on the free
plan. What limits apply and what are the fixes?

Expected: 10 ms CPU a request on Free; heavier work is 10 to 20 ms.
  Stream bodies, move big objects to KV, R2 or D1, or use Paid
  (30 s CPU default, up to 5 minutes).

File: library/f4/serverless-and-databases.md

### Q4
Which Cloudflare store fits a small read-heavy site, and what are its
size limits?

Expected: D1: 500 MB Free, 10 GB Paid per database; 2 MB a row.

File: library/f4/serverless-and-databases.md

### Q5 [Expert]
A Next.js page uses `use cache` but shows stale data on every
serverless request or re-evaluates each time. What is the cause?

Expected: Entries gated behind request data are cached in memory,
  which does not persist across serverless requests; extract the
  runtime value into a shared cached function or use
  `use cache: private`; always pair with `cacheLife`.

File: library/f4/react-and-nextjs.md

### Q6
How do you enable Cache Components in an existing app?

Expected: `cacheComponents: true` in `next.config.ts` (and
  `partialPrefetching`).

File: library/f4/react-and-nextjs.md

### Q7 [Expert]
A CI job has `timeout-minutes: 10` and Playwright runs for 12 minutes.
What is lost and how is it fixed?

Expected: The runner kills the job and no report is produced. Set
  `globalTimeout` and keep the job timeout comfortably above it.

File: library/f4/testing-and-ci.md

### Q8
What `workers` setting does Playwright recommend in CI?

Expected: 1, for stability, unless the runner is large.

File: library/f4/testing-and-ci.md

### Q9 [Expert]
Dates for the shrinking certificate lifetime?

Expected: 200 days from 2026-03-15, 100 from 2027-03-15, 47 from
  2029-03-15 (CA/B Forum Baseline Requirements).

File: playbooks/monitor-and-maintain.md

### Q10
A client on Squarespace wants a purchase event. Where does the tag go
and how is a double count avoided?

Expected: Order confirmation or order status field (checkout pages take
  no code); wrap in `{.if firstPageView}` and `{.end}`.

File: playbooks/site-builders.md

### Q11 [Expert]
A Wix client wants GTM pasted into custom code. Answer?

Expected: Wix says GA, GTM, Facebook and TikTok pixels do not work
  through custom code; use the marketing integrations.

File: playbooks/site-builders.md

### Q12
Webflow bulk import hits 429. What do you do and what are the limits?

Expected: Respect `Retry-After` (about 60 s); 60 requests a minute on
  Starter and Basic, 120 on CMS, eCommerce, Business; one publish a
  minute.

File: playbooks/site-builders.md

### Q13 [Expert]
Selection: a UAE shop wants its card gateway live in a week. The terms
page and refund policy are not written. Telr first?

Expected: No. Telr reviews documents and the website (terms naming UAE
  domicile, refund and cancellation policy, contact block); write
  those first; the client's paperwork sets the date.

File: playbooks/integrations-more.md

### Q14
In Tamara, an order shows Approved. Is it paid in your system?

Expected: No; authorise it. Only authorised orders can be cancelled
  or reduced.

File: playbooks/integrations-more.md

### Q15 [Expert]
Selection: the brand wants HSTS preload for all subdomains. Advise.

Expected: Ramp max-age 300, 604800, 2592000 first; preloading is not
  recommended by the preload site, covers every subdomain and takes
  months to remove; do it only when every subdomain is HTTPS.

File: playbooks/domains-dns-hosting.md

### Q16
What does IANA's `.ae` record show for DNSSEC?

Expected: Insecure delegation, last updated 2021-10-19; check the
  registrar before enabling DNSSEC.

File: playbooks/domains-dns-hosting.md
