# Connect, platform by platform

Verified: 2026-12-13

## When to read

When a client names a platform to connect and you need what that
platform demands of the account before the link will work, and which
picker follows consent. Use with [connect flow](connect-flow.md).

## Map

Order: Instagram, Facebook, TikTok, LinkedIn, YouTube, Threads,
X, Pinterest, Snapchat, Google Business Profile. Last: the table of
pickers.

## Instagram

- Needs a Business or Creator account. A personal account cannot post
  through the API [S19].
- Two logins [S19]. Instagram Login (`loginMethod=instagram_login`,
  default): the client authorises the Instagram account directly, no
  Page. Facebook Login (`facebook_login`): the client authorises a
  Page with a linked Instagram account, then picks it in a second
  step.
- Decision rule: Instagram Login by default for posting. Use
  Facebook Login when the client needs catalogue audio, the paid
  partnership label or ads on the same account; those exist only
  there [S19][S21].
- Trap: Facebook Login asks for ad scopes unless `scopes` trims
  them [S19].

## Facebook

- Needs a Page. A personal profile cannot post; the user must be
  Admin or Editor of the Page [S23].
- One connected account can manage several Pages [S23].
- Tokens expire often; subscribe to `account.disconnected` [S23].
- A Meta Ads connection is a separate `metaads` account and does not
  serve organic posting or Page Insights [S23].

## TikTok

- Every new connection goes through TikTok for Business; an older
  account stays on TikTok's developer app until reconnected [S25].
- Business-app accounts publish videos public only, are exempt from
  the shared direct-posting cap and get the inbox features [S25].
- A profile can hold several TikTok accounts; reconnecting one keeps
  its `accountId`. `reconnectAccountId` pins the flow and returns
  `reconnect_account_mismatch` if another account is authorised
  [S25].
- Moving an old account while omitting a permission returns
  `missing_tiktok_permissions`; accept every permission shown [S25].

## LinkedIn

- Personal profiles and organisation pages connect through the same
  account. Pages get full analytics and the comments API; personal
  profiles get limited analytics [S27]. Video lengths are in
  [other platforms](other-platforms-posting.md).
- If the member administers an organisation, a `select_organization`
  step follows [S2]. A brand page is the client's company page, not
  the owner's own profile: pick it on purpose [judgment].

## YouTube

- A channel owned by the Google identity that authorises, on a
  personal account or a Brand Account [S28].
- Unverified channels are limited to 15-minute videos; verify by
  phone for more [S28]. A suspended channel fails every upload with
  `403`; read account health before scheduling [S28].

## Threads

- Needs an Instagram Business or Creator account with Threads on. It
  connects through Instagram authentication; losing Instagram access
  loses Threads [S29].

## X

- Monthly-billed workspaces need a card on file before the first X
  account; `GET /v1/connect/twitter` otherwise returns `402`
  `twitter_passthrough` [S33]. X calls are passed through at X's
  rate: a post is $0.015, or $0.20 with a link [S5][S33].
- Default for UAE SME clients: do not connect X unless the client
  already posts there; the account bills, and every post costs on
  top, $0.20 with a link [S5] [judgment].

## Pinterest, Snapchat, Google Business Profile

- Pinterest needs a board; a `select_board` step follows [S2][S32].
- Snapchat needs a Public Profile (Person, Business or Official); a
  regular account cannot publish; a picker follows [S30][S2].
- Google Business Profile needs a verified location; a location
  picker follows [S31]. Posts show in Search, Maps and the knowledge
  panel [S31].

## The pickers

- Facebook `select_page`; Instagram under Facebook Login
  `select_account`; LinkedIn `select_organization`; Pinterest
  `select_board`; Google Business `select_location`; Snapchat
  `select_public_profile` [S2].
- X, TikTok, YouTube, Threads and Instagram Login have no picker; the
  client goes straight back with `accountId` [S2].

## Failure modes

- Asking a client to connect a personal Instagram. Convert it to
  Business or Creator in the app first.
- A Facebook Page where the person who presses Connect is not an
  Admin or Editor. The Page does not show in the picker.
- A Brand Account channel authorised with the wrong Google identity
  [S28].
