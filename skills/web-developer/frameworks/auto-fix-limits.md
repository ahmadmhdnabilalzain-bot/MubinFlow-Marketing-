# Auto-fix limits

Use before changing anything on a live site of our own. After delivery we
hold no access and keep no watch on a client's website: nothing here is
done on it, and no maintenance mandate is offered. A client who asks gets
written steps their own people run. The tiers still say how far
"automatic" goes on our own site and on our staging copies.

## The rule

Tier 1 below is the content of a **maintenance mandate**: a standing
release that the client signs once (their authorised user). It names the allowed
fixes, its limits, its owner and its end date. Inside it, change alone
only what is reversible in under five minutes and touches no text a
client has approved, no money, no tracking logic and no personal data.
Log every change. Without a signed mandate, Tier 1 fixes are prepared
for the client's release like any other change. Everything outside the
mandate: prepare it and wait. [judgment]

**Protective action.** Taking down a broken page or form only reduces
what goes out, so it needs no release at any level and is never
delayed (a maintenance page with status 503, or the form switched
off). Log it, then two urgent `stop-rule` escalations (operations-manager,
account-manager), even when no rule tripped. Putting it back is a release,
made by the client.

## Tiers

| Tier | You may | Needs |
|------|---------|-------|
| 0 Observe | Read, crawl, test, screenshot | Nothing |
| 1 Mandate | Items below, inside a signed mandate | Log entry |
| 2 Prepare | Build and test on staging | The client's release |
| 3 Client | Anything the public reads as a claim | Client approval |

(If a table row will not fit your reader, treat it as a list.)

### Tier 1: inside a maintenance mandate, then log

- Repoint an internal link to a page that moved, when a 301 or the
  new URL is certain and the anchor text still fits.
- Fix a typo in markup or alt text that changes no meaning.
- Restore a file from the latest backup when a deploy broke it and
  the restore point is yours.
- Clear a cache or purge the CDN after your own change.
- Renew or re-issue an expired certificate through the host's own
  tool. A deleted DNS record is never re-added by us: send the client
  its type, host and value from the change log (we never edit DNS).
- Apply a minor or security-only update to a plugin or theme that
  passed the same update on staging in the last seven days.
  [judgment]
- Re-run a failed form delivery to the CRM from the stored submission.

### Tier 2: prepare with a diff and a rollback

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

## Procedure for a Tier 1 fix (inside a mandate)

1. Take a restore point (host snapshot or file copy). Done when you can
   name its time and location.
2. Make the one change. Done when a diff shows only that change.
3. Test the exact URL or action you changed, on mobile width. Done when
   it behaves as before or better.
4. Log: time, URL, what, why, how to undo. Done when the entry exists
   in the site's change log.
5. If anything else changed, undo and move the fix to Tier 2.
6. Stay inside the mandate's end date; after it, Tier 1 reverts to
   prepared for release until the client signs a new mandate.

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

## Choosing

- **Inside the mandate, or prepare for release**: act alone only when
  the fix is on the Tier 1 list, undoable in five minutes and logged; if
  any doubt on money, ranking or the checkout path, it is Tier 2.
- **One-time approval, or a standing mandate**: a mandate for a
  maintained site with a package; a one-time approval for a single
  fix on a site with no maintenance agreement. A mandate with no end
  date or no named owner is not a mandate.
- **Fix the broken link, or leave and report**: repoint when the
  target is certain and the anchor still fits; otherwise report with
  the candidates, because a wrong 301 can bury a page that ranks.
- **Does not fit**: regulated wording, prices, offers and anything the
  public reads as a claim; those are Tier 3 whoever notices them.
- **Trap**: a fix that is "just one character" on a template used on
  every page. Count the pages it reaches before calling it small.
