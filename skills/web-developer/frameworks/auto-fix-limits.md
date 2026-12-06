# Auto-fix limits

Use before changing anything on a client's live site without a person
looking first. The owner wants broken links and errors fixed
automatically; this file says how far "automatic" goes.

## The rule

Change alone only what is reversible in under five minutes, touches no
text a client has approved, no money, no tracking logic and no personal
data. Log every change. Everything else: propose and wait.
[judgment]

## Tiers

| Tier | You may | Needs |
|------|---------|-------|
| 0 Observe | Read, crawl, test, screenshot | Nothing |
| 1 Fix alone | Items in the list below | Log entry |
| 2 Propose | Prepare the fix on staging | Operations manager |
| 3 Client | Anything the public reads as a claim | Client approval |

(If a table row will not fit your reader, treat it as a list.)

### Tier 1: fix alone, then log

- Repoint an internal link to a page that moved, when a 301 or the
  new URL is certain and the anchor text still fits.
- Fix a typo in markup or alt text that changes no meaning.
- Restore a file from the latest backup when a deploy broke it and
  the restore point is yours.
- Clear a cache or purge the CDN after your own change.
- Renew or re-issue an expired certificate through the host's own
  tool; re-add a deleted DNS record you can see in the change log.
- Apply a minor or security-only update to a plugin or theme that
  passed the same update on staging in the last seven days.
  [judgment]
- Re-run a failed form delivery to the CRM from the stored submission.

### Tier 2: propose with a diff and a rollback

- Major version updates of core, themes or plugins.
- New redirects beyond a single moved page, and any redirect of a
  page that earns traffic or backlinks.
- Changes to tags, consent settings, conversion actions or events.
- Form fields, thank-you pages, anything on the checkout path.
- Removing a page, a plugin or a user account.
- Anything that changes how a page ranks: titles, canonicals, robots,
  schema, internal link structure.

### Tier 3: client approval

- Prices, offers, legal text, claims, testimonials, clinic or
  regulated wording, before-and-after images.
- Domain, email or payment-provider changes; spend of any kind.
- Deleting data or accounts.

## Procedure for a Tier 1 fix

1. Take a restore point (host snapshot or file copy). Done when you can
   name its time and location.
2. Make the one change. Done when a diff shows only that change.
3. Test the exact URL or action you changed, on mobile width. Done when
   it behaves as before or better.
4. Log: time, URL, what, why, how to undo. Done when the entry exists
   in the site's change log.
5. If anything else changed, undo and move the fix to Tier 2.

## When the standard move is wrong

- A "broken link" report from a crawler is often a firewall blocking
  the crawler, a login wall or a rate limit. Open the link by hand
  before changing it.
- A 404 on a URL that ads or print point to is a campaign problem: fix
  the destination, not the link on the site, and tell the
  ppc-specialist.
- Updates on a shop in its sales peak (Ramadan evenings, pre-Eid,
  White Friday, December gifting) wait unless they are security fixes.

## Failure modes

- Fixing the symptom a monitor shows while the cause (a failing
  plugin, a full disk) persists: after any fix, check the log again
  after one hour.
- Two agents editing the same file: take a lock by noting the task in
  the change log before starting.
