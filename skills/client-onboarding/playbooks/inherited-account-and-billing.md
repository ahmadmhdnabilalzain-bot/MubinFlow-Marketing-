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
   instead [S18]. Tell the client the same day, in one sentence, and give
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
4. **Grant, verify, then remove.** The client adds our named users at the
   least level; we log in and confirm what we see and cannot see; then the
   client removes the old agency and any unknown user, last. Done when the
   verified login is in the log before the first removal.
5. **Move the billing, in this order.**
   a. Read-only: list running campaigns with daily and lifetime budgets,
      end dates and the payment method in use. Done when it is dated.
   b. The client's admin adds its own payment method to each ad account
      and sets it as primary [S58].
   c. Only then is the old agency's card removed; an account keeps a
      primary payment method, and a card can go only while another is
      linked [S57].
   d. Write the cut-off date: spend charged to the old card before it,
      who settles it between old agency and client, and which campaigns
      end on which date.
   e. If an ad account sits inside the old agency's own portfolio or
      manager account, ask the client to request its release, or open an
      account of its own and rebuild. Check the platform's help page that
      day for the route it allows; menu names move [unverified].
6. **Close the credential risk.** The client changes every password that
   was in the shared document, deletes it, and turns on two-factor
   sign-in. Log the event without the credential.
7. **Hand off.** The analyst gets the baseline snapshot dates; the PPC
   specialist gets the dated campaign list; the account manager gets the
   `access-checklist` for sign-off.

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

## Quality gate

Each asset has an owner of record; named users only; the client's card is
primary before the old card goes; the cut-off is written; the client's
month-end choice is on file.

Next step: send the sharing steps today; chase on day 3; the account
manager signs the checklist when every row shows verified.

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
