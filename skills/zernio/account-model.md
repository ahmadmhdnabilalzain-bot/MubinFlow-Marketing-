# Zernio account model

Verified: 2026-12-13

## When to read

Before the first call for a client, and whenever an id, a key or a
bill is in doubt. It fixes the words used in every other file.

## Map

When you need the objects, read "The four objects". For where calls
go, read "Addresses". For who may call what, read "Keys and access".

## The four objects

- **Workspace**: the agency's login and billing home. Connected
  accounts are counted across the whole workspace, so the free two
  and the price bands are shared by every client [S5]. Every key in
  one billing account shares one request budget [S13].
- **Profile**: one per client brand. It groups that client's
  connected accounts, is free and unlimited on current plans, and
  never counts as an account [S3][S5]. `externalId` tags it with
  the agency's own client id [S3].
- **Connected account**: one Instagram account, one Facebook Page,
  one TikTok account, one YouTube channel and so on. Each has an
  `accountId`, which is the value `platforms[].accountId` takes on
  a post [S3]. A profile can hold several accounts of one platform;
  find the right one by `username` [S3].
- **Post**: one request that targets one or more accounts. Its
  status is the roll-up of one status per target [S9].

An account moves between profiles with `PATCH /v1/accounts/{id}`
and `profileId`; it keeps its id, posts and analytics [S3].

## Decision rule: one profile per client

- Default: one profile per client brand, named as the client's
  brand, with `externalId` set to the agency's client code. All of
  that client's accounts connect into it.
- Depart when: a client runs two unrelated brands with separate
  calendars; make two profiles, so queues and analytics stay apart.
- Trap: connecting two clients into the "Default" profile. Queues,
  analytics and webhooks are scoped by profile, so the two clients'
  data mixes and a queue slot taken by one blocks the other [S7].

## Addresses

- API v2 is the base for new work: `https://api.zernio.com/v2`. API
  v1 is supported until 7 March 2027 for fixes only, then frozen
  [S1].
- The guides still show v1 calls under `https://zernio.com/api/v1`.
  Both draw from one request counter [S13]. Pick one version per
  integration and write it in the client's access record.
- Every docs page is also Markdown: add `.md` to the address [S1].
  Re-read the page behind any figure before a paid or public run;
  when page and pack disagree, the page wins and this file is stale.

## Keys and access

- The key is a bearer token in the `Authorization` header. A missing
  or invalid key is `401`, codes `missing_credentials` or
  `invalid_credentials` [S11].
- A restricted `zrk_` key can opt out of a resource group; the call
  then fails `insufficient_permissions` with `required_group` [S11].
  Default for the agency: one restricted key that has no billing and
  no ads group, because scheduling needs neither [judgment].
- The key lives in the product's secret store. It is never in a
  pack, a brief, a log line or a client message.
- A workspace with no billing set up shares 60 requests a minute
  with other such workspaces and its writes answer `402`
  `workspace_billing_required` [S12]. Set billing before a client.

## Free, paid and the card

- Two accounts are included; a card is needed before the third
  [S5][S4]. The card is charged as usage accrues: first at a $10
  fraud threshold, which then doubles [S6].
- Accounts billed on the prepaid balance pay X calls and phone
  items from it; monthly-billed accounts moved to it from
  1 December 2026 [S4][S5].

## Failure modes

- Reading a post as published because the create call returned.
  Read the per-target status [S9].
- Using the free two accounts for a client without noting that the
  pool is workspace-wide, so the sheet is wrong from client three.
- A 402 on the first write because billing was not set up [S12].
