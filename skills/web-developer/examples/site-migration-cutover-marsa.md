# Example: cut-over for Marsa Furnishings (invented client)

Playbook: [site migration cut-over](../playbooks/site-migration-cutover.md).
Verified: 2026-12-11. All names and figures are invented.

## Brief

Marsa Furnishings, a Sharjah home-goods retailer, moves from an old
WordPress shop to a new framework front end. 1,240 indexed URLs (700
English, 540 Arabic), 6,200 organic visits a day, 33 % of orders from
search. The board wants go-live on a Friday evening with a new
design and new product copy. The registrar login is held by a former
agency. The new build changes `/ar/products/sofa-oslo/` to
`/ar/sofas/oslo/`.

## What the plan says

**Refusals, with reasons.** Friday evening: a fault waits a weekend.
Same-day redesign and copy: one variable at a time. Using the former
agency's login: the client's authorised user recovers the account
first. Pattern change: deferred to a second phase, or accepted in
writing by the performance-lead after the sizing below.

**Risk sizing.** 6,200 x 20 % x 21 days = 26,040 visits at risk;
search brings 33 % of orders, so a third of orders ride on it.

**Baseline (T-14 d).** Crawl: 1,240 URLs with status, title,
canonical, `hreflang`, links in and out, visits by URL. 412 URLs hold
traffic or links: protected. Map: 1,240 rows, 1,180 by rule, 60 by
exception, 31 retired (404). Staging crawl of the old list: 1,209 of
1,209 live rows reach a 200 after one hop. Pass.

**Dates.** Tuesday, 05:00 to 07:00 UAE time; ads frozen from Monday
18:00. The client's team runs every step: we hold no access and keep no
watch after delivery.

| Time | Step |
|------|------|
| Mon -3 days | Content freeze; DNS time to live 86,400 s to 300 s |
| Mon -1 day | Go or no-go; rollback owner: client's developer |
| 04:00 | Backup, DNS export copied, access checked |
| 05:00 | Switch at the client's own provider, owner's approval logged |
| 05:15 | Smoke on phone: both languages, cart, card, COD, Tabby |
| 06:00 | Crawl: 100 % one hop; `robots.txt`, no `noindex`, no password |
| 07:00 | Rollback decision time; restore old records if a hard trigger |
| +24 h, 3 d, 7 d, 14 d | Search Console, logs, 20-term rank sample, orders |

**Rollback trigger.** 5xx over 2 % for 15 minutes, redirect test under
99 %, checkout failing, a block found live. Old site stays up,
read-only, for 30 days.

**Monitoring trigger.** Organic down over 20 % for 3 days: check
redirects and indexing; their team decides.

**Sign-in.** Passkeys tested with a password fallback and a phone
without a passkey; prerender off for cart and checkout.

**Escalation.** The redesign request goes to the operations-manager as
scope, with the two-phase plan.

## Choosing

- **Copy this shape for** a platform move with a redirect map, a clock
  and a written rollback.
- **Does not fit**: a like-for-like host move with no URL changes; use
  the host and domain set-up playbook.
