# @payroll/marketing-connect-meta

Meta's connector for `instagram` and `facebook`, reading side, and
the public figures adapter for Instagram (business discovery).

`createMetaConnector(options)` gives `{ connector, publicFigures }`.
`connector` is a `MarketingConnector`; every writing operation (and
`readSpend`, `readInvoices`, `listConversations`, `handleCallback`)
refuses `operation-not-offered`. `publicFigures` is the product's own port
(`MarketingPublicFigures`) and answers its two records. A lapsed
grant answers `provider-error` and says to link again; a client with
no Instagram grant answers `not-offered`, so a host goes on.

## What it does

- **link**: takes the token the client granted (Facebook Login),
  reads `me/permissions` and `me/accounts`, finds the Page and the
  Instagram professional account behind it, keeps the connection with
  the permissions that are missing named in its label and in the
  answer (`missing`). Two Pages: say `pageId`. The token, Page token
  and account ids are sealed together in one Secrets value; the
  connection record holds only the reference.
- **refresh**: checks the token again (permissions, Pages) and keeps
  the new state; a lapsed token marks the link `lapsed`. Renewing a
  long-lived user token needs the app's id and secret, which this
  unit does not hold.
- **unlink**: forgets the sealed value and revokes the connection.
  It does not revoke the grant at Meta.
- **readResults / read (`results`, `audiences`)**: Instagram: each
  day's reach, views, accounts engaged, interactions, follows and
  unfollows, profile link taps; the audience (country, city, age,
  gender, hours online); each post's figures. Facebook: the Page's
  days. Names are Meta's current ones with the old beside them
  (`names`); what Meta did not give is in `notRead`, never 0.
- **public figures**: `account` and `posts` of another professional
  account by handle, through the client's own grant. Without a grant
  the answer is `not-offered`, so a host can try another adapter.

## The token

It goes in `Authorization: Bearer <token>`, never in an address and
never in a message (Meta's words are scrubbed of it). Meta's pages
read in this unit show the token only as an `access_token` query
parameter and do not say the header is accepted; the live proof
shows whether it is.

## Limits

Throttling answers (codes 4, 17, 32, 341, 613, or HTTP 429) become
`rate-limited` and say when to come back: the longest
`estimated_time_to_regain_access` of the `x-business-use-case-usage`
header, else the rolling hour. Calls for that client and platform
are then refused without being sent until that time.

## Live proof

`MARKETING_META_LIVE=1 MARKETING_META_TOKEN=... MARKETING_META_HANDLE=...
MARKETING_META_OUT=/path/outside/repo pnpm --filter
@payroll/marketing-connect-meta test`.
