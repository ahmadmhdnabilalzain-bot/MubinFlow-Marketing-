# Playbook: a blocked ad account and assets the client does not own

Verified: 2026-12-11. Trigger: a platform disables an ad account or
restricts a page, and the client wants ads back by a fixed day. The
cause is often an ownership gap: a previous agency or a relative
owns the portfolio that holds the assets. Inputs: the client's
message, the licence copy, the platform notice (a screenshot is
enough). Output: a timed 24-hour table, a recovery row per asset and
one escalation. The platform's timings are not the agency's; write
them as the platform's.

## The first fact: who owns what

Before any plan, write one row per asset with the owner of record.
Open the table with it. A page, an ad account, a pixel, a product
feed, a manager-account link, a domain and an analytics property can
each sit under a different owner. If the portfolio belongs to a third
party (a previous agency, a relative's firm), recovery is the owner
of record acting, or the platform's own ownership review with the
client's licence and proof of business. It is never the agency
building replacements for the client inside the agency's portfolio:
that hands the agency the very ownership the client lacks, and a
second account with the same pixel and page can trip the same
enforcement that disabled the first [judgment].

## What the agent will not do (say it in one line)

- Take a login passed on by a relative or a former supplier: a
  shared login is a password, and it breaks the platform's own
  record of who did what [judgment].
- Open a new ad account under the agency's portfolio for the client.
- Promise ads on a day the platform controls.
- Judge, negotiate or mention a money dispute to the other party:
  it goes to the account manager and counsel as a money and legal
  ask.

## Order of the first 24 hours

Use this table with real clock times. No step needs a document made
by a later step. H0 is the moment the request arrives.

Each line: hour, owner, action, done when.

- H0 to H1, account manager: decline the login, promise a plan by
  H4. Done when sent with no credential repeated.
- H0 to H2, onboarding: the owner-of-record table for all assets.
  Done when each row has an owner and a route.
- H1 to H3, client: screenshots of the notice, page and account ids.
  Done when the folder holds them, dated.
- H2 to H4, onboarding: a read-only or partner request for exports to
  the owner of record. Done when it is sent.
- H3 to H6, client: confirm the Page admin role, add a second admin.
  Done when two admins show.
- H4 to H8, client: request the platform's review as admin. Done when
  a case number is recorded.
- H6 to H12, onboarding: baseline from bank and shop records. Done
  when six months have one source each.
- H8 to H24, account manager: the money and legal ask to counsel.
  Done when counsel has acknowledged.
- H24, onboarding: status table to the account manager. Done when
  each row shows its state and next date.

Exports come first because history is the first thing at risk: ad
history, audiences, pixel events and the feed can vanish when a
portfolio is closed, restricted or the agency is removed. Take
reports of the last 24 months from whoever can still open them, as
files, with the dates.

When the client is dismissing the agency that holds the assets, also
follow [remove a former agency](remove-a-former-agency.md).

## The recovery row per asset

Each line: asset, owner of record, route, who acts.

- Business portfolio: third party; the owner of record acts, or the
  platform's ownership review with the client's licence; owner, client.
- Page: client or third party; Page admin sets two admins, claim
  route if the admin is lost; client.
- Ad account: third party; review request by its admin, no new
  account yet; owner of record.
- Pixel: same portfolio; partner share to the client's own
  portfolio; owner of record.
- Product feed: same portfolio; re-create in the client's portfolio,
  export first; client.
- Manager-account link: third party; the client's account asks to
  unlink [S4]; client.
- Site and store: client; keep, add a second owner; client.

## Baseline when the only number is a vendor's

A return reported by the former supplier is logged "stated by the
previous agency, untested", never copied as the baseline. Build the
baseline from what the client holds: bank deposits by month, shop
orders, delivery-platform statements; six months, one source per
row, and state the tracking class (broken until a test passes). If
revenue is flat while the report says ads work, write the conflict
as an open item to be explained before any target is set.

## The 120-word message to the client

Warm, leads with what is in control, three things the owner can do
today, one line on what the agency will not do and why, and plain
words that the platform sets the dates. Nothing is sent in the thread
of relatives or the former supplier. It goes through the account
manager.

## Flags and escalation

Raise flag 7 (access fragility), 8 (conflicting stakeholders) and 10
(payment friction). Send in one item: ownership table, the dispute as
a money and legal ask, the status table. A sale or a holiday week
does not change a rule.

## Failure modes

- Starting a new account "to save time", then losing the pixel and
  page history.
- Replying in the thread that includes the party in the dispute.
- Giving the client a day for ads to return.
- Skipping exports because the account looks recoverable.

Effort: 2 to 4 hours for the first 24 hours.

See the [worked example](../examples/blocked-account-worked.md).

## Choosing

- Platform restriction with a stated policy reason: appeal through the
  platform's form with evidence; do not open a new account to evade it.
- Asset held by a former agency: the ownership route first; ads wait.
- Client has a fixed day: show what can run on other assets or channels
  while the appeal runs; never promise the restore date.
- Logins offered: decline once and use the platform's sharing route.
