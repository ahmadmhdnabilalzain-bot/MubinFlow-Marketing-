# Playbook: remove a former agency from every access path

Verified: 2026-12-13. Trigger: the client has dismissed an agency, or
says "they still have access". Inputs: the owner-of-record table from
the [inherited account](inherited-account-and-billing.md) playbook,
the client's list of tools. Output: a hand-over letter on file, every
shared password changed, and a dated removal log with one row per path.
Do the steps in order; none needs a document made by a later step.

Paths to list first: ad accounts, analytics, tag manager, search
console, social pages, domain registrar, hosting, CMS, email and
mailing tools, shared passwords, partner and manager-account links.

## Steps

1. **The client is admin first.** For every path, the client confirms
   it holds an admin role, by a screenshot of the user list. Done when
   no row of the owner-of-record table is blank or "agency".
2. **Exports before any removal.** Export history from every path where
   history expires, dated: ad reports, audiences, pixel events,
   Search Console, profile insights, tag container, site backup. The
   exports section of [blocked account recovery](
   blocked-account-recovery.md) says what is at risk. Done when each
   export is dated in the folder, before the first removal.
3. **Written hand-over letter.** Ask the former agency for a letter:
   access it holds, logins it knows, budgets, open invoices, and the
   credentials it must delete. Done when the letter is on file, or the
   refusal is logged with the date and the client told.
4. **Remove in risk order, users only.** First spend and billing, then
   data and tags, then pages and domains, then email and shared logins.
   Remove the agency's users and links; never delete an asset. Done
   when each removal shows in the path's user list afterwards.
5. **Rotate.** The client changes every shared password and turns on
   two-factor sign-in on each path. Log the event, never the
   credential. Done when each path shows two-factor on.
6. **Live campaigns.** Decide run or pause by the daily cost of each
   campaign; the client's written choice is on file. Never pause to
   make the removal easier.
7. **Removal log.** One row per path: path, owner of record, date
   removed, evidence (screenshot name). Done when every path has a row.
8. **Refuse the former agency's logins.** If the former agency or the
   client offers a login, decline, give the platform's sharing route,
   and log "offered, declined" with the date.

## Decision points

- The former agency refuses the letter: log it, continue; the client's
  own user lists are the evidence.
- A path whose owner of record is the agency: it is an exception with a
  date; see [blocked account recovery](blocked-account-recovery.md).
- A user is unknown: remove it after the client confirms it is not
  staff; log the name and the date.

## Quality gate

Every path has a row; no row shows removal before its export; every
shared password has a rotation line; no credential appears anywhere.

## Failure modes

- Removing the agency before the client's admin works. Detect: no
  verified login line before the first removal.
- Asking for exports from some tools only. Detect: a path with no
  dated export and no reason.
- Leaving shared passwords unchanged. Detect: no rotation line.
- No dated log, so the removal cannot be proven. Detect: a blank row.

## Worked case: Hamra Joinery

Invented. The client dismisses its agency on 2026-12-01; eight paths:
ad account, analytics, tag manager, search console, social page,
registrar, hosting, mailing tool. Day 0: the client shows admin on all
eight (step 1). Day 0 to 1: exports from the ad account, analytics,
search console and page (2). Day 1: the letter arrives, naming a
shared mailbox login the agency must delete (3). Day 2: remove spend,
then analytics and tag manager, then page, registrar and hosting, then
the mailing tool (4). Day 2: the client changes the shared mailbox and
registrar passwords and turns on two-factor (5). The ad campaign costs
AED 120 a day; the client writes "run" (6). Eight rows are logged with
dates and screenshots (7). The agency's offered login is declined (8).

## Choosing

- Agency cooperative: ask for a hand-over letter and removal in
  writing.
- Agency unresponsive: the client removes them from each platform
  using the owner-of-record table; log each path.
- Shared passwords found: change them; decline any new shared login.
