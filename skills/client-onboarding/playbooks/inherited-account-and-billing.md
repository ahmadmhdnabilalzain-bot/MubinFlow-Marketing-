# Playbook: an inherited account, shared logins and moving ad billing

Verified: 2026-12-13. Trigger: a client moves from another agency; the old
agency's hand-over holds a document of shared logins, or its card pays the
ads. Inputs: the intake, the hand-over note, read-only access granted so
far. Output: the `access-checklist` with owner of record per asset, a
billing cut-off, and a hand-off to the analyst and the PPC specialist.
When you need X, read from: the shared login, step 1; billing, step 5.
Read on to the end.

## Steps

1. **Do not use the shared login.** Do not open, copy or store the
   document. A login used by a team hides who changed what and leaves
   unknown people inside the account; use named users and delegation
   instead [judgment]. Tell the client the same day, in one sentence, and give
   the sharing steps from [platform access models](
   ../frameworks/platform-access-models.md). Done when the client has the
   steps and an `Exceptions` row reads "offered, declined, platform route
   used" with the date, never the credential.
2. **Owner of record per asset.** For each page, ad account, property,
   store and domain, write who owns it: the client entity, or the old
   agency. Anything owned by the old agency is an exception with a date
   to move it; see [blocked account recovery](
   blocked-account-recovery.md) when it is locked. Done when no row is
   blank.
3. **Ask for the user lists.** Ask the client to export or screenshot each
   platform's user list, and the old agency's list of platforms and
   access held. Done when each list is dated and compared with the
   `access-checklist`.
4. **Grant, verify, then remove.** The client presses Connect (by hand only on
   [the one rule](../frameworks/platform-access-models.md)); we confirm what we
   see and cannot see; then the client removes the old agency and any unknown
   user, last. Done when the verified login is in the log before the first
   removal.
5. **Move the billing, in this order.**
   a. Read-only: list running campaigns with daily and lifetime budgets,
      end dates and the payment method in use. Done when it is dated.
   b. The client's admin adds its own payment method to each ad account
      and sets it as primary [S58].
   c. Only then, and after the cycle in (f), is the old agency's card
      removed; an account keeps a
      primary payment method, and a card can go only while another is
      linked [S57].
   d. Write the cut-off date: spend charged to the old card before it,
      who settles it between old agency and client, and which campaigns
      end on which date.
   e. If an ad account sits inside the old agency's own portfolio or
      manager account, ask the client to request its release, or open an
      account of its own and rebuild. Check the platform's help page that
      day for the route it allows; menu names move [unverified].
   f. Rollback: before the old method is removed, write what undoes the
      switch (re-add the old method, restore the budget caps), who does
      it and in how many hours. Keep the old method until one full
      billing cycle shows the client's method charged [judgment].
   g. Ask the former agency for a written hand-over note: accounts,
      budgets, end dates, payment methods, open invoices.
   h. Check for unpaid former-agency invoices on the account: an unpaid
      balance can suspend delivery [unverified]. The client settles it
      before the old method is removed.
6. **Close the credential risk.** The client changes every password that
   was in the shared document, deletes it, and turns on two-factor
   sign-in. Log the event without the credential.
7. **Hand off.** The analyst gets the baseline snapshot dates; the PPC
   specialist gets the dated campaign list; the account manager gets the
   `access-checklist` for sign-off.

If the client is dismissing the old agency, follow
[remove a former agency](remove-a-former-agency.md) for every path.

## Decision points

- The client insists we log in with what they have: decline once, offer
  the five-minute route again; escalate to the account manager if refused.
- The old agency's card is the only method on the account: the ads stop
  if it is removed, so add the client's method first. Never ask the client
  to pause live campaigns to make the move easier.
- Month-end ads: run, pause or end is the client's written choice. We
  never pay for media or hold it.

## Failure modes

- Removing the old agency before our access works, which locks the client
  out. Detect: no verified login line in the log.
- Taking the card off first. Detect: only one method on the payment list.
- A baseline taken from the old agency's say-so. Detect: no dated export.
- Switching with no way back. Detect: no rollback line, owner or hours.
- An unpaid old invoice suspends the account after the card goes.
  Detect: no invoice check in the log.

## Quality gate

Each asset has an owner of record; named users only; the client's card is
primary before the old card goes; the cut-off is written; the client's
month-end choice is on file; the rollback and the hand-over note are on
file; open invoices are checked.

## Worked case: Najm Dental Supplies

Invented. One live campaign, AED 150 a day, paid by the old agency's
card; the old agency's last invoice (AED 1,800) is open. Day 0: list
the campaign and its caps (step 5a). Day 0: the client adds its own
card and sets it primary (5b). Day 0: ask for the hand-over note and
check invoices (5g, 5h): the client pays the AED 1,800 on day 1.
Rollback written (5f): re-add the old card and restore the AED 150
cap, the client's admin, within 4 hours. The old card stays on until
the next full billing cycle shows the client's card charged; only
then is it removed (5c). Ads never paused.

Next step: send the sharing steps today; the app shows what is waiting and
nobody
chases; the account manager signs the checklist when every row shows verified.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
