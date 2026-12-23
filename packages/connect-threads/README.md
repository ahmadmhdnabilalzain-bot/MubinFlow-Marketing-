# @payroll/marketing-connect-threads

Threads' connector for the platform `threads`.
`createThreadsConnector(options)` gives `{ connector }`, a
`MarketingConnector`. Every address, field and limit comes from a page
of `developers.facebook.com/documentation/threads` read on 2026-12-10
(`src/pages.ts` holds the addresses and limits): posts, the publishing
reference, the overview, troubleshooting, the user reference and
profiles. Where a page was silent the case is refused or listed under
"Not found". No live call was made in building it; tests use a
scripted stand-in.

## What it does

- **link**: takes a user access token, reads `GET /me?fields=id,
  username`, seals the token in one Secrets value (purpose
  `platform-token`). The pages show no call that lists a token's
  permissions, so none is checked: Threads refuses a call a permission
  does not cover.
- **publish**: text (up to 500 characters; an emoji counts as its
  UTF-8 bytes), one picture (JPEG, PNG, up to 8 MB), one film (MP4 or
  MOV, up to 5 minutes and 1 GB, kind `short-video`), or a carousel of
  2 to 20 pictures or films. A container is made with
  `POST /{id}/threads` (a picture or film as an address from
  `files.publicAddress`, never bytes), looked at with
  `GET /{container}?fields=status,error_message` once a minute for up
  to 5 minutes until `FINISHED`, then `POST /{id}/threads_publish`.
  Before any container the quota is read
  (`threads_publishing_limit`; 250 posts in a rolling 24 hours, a
  carousel counts once) and a full quota is refused `rate-limited`.
- **AI label**: `generatedContentLabel` sends `is_made_with_ai` on the
  container of the whole post; never on a carousel item (the page says
  an item with it set returns an error).
- **Platform fields** (`platformFields.other`): `altText`,
  `altText1..n` (1000 characters), `topicTag` (1 to 50 characters, no
  full stop or ampersand), `replyControl` (`everyone`,
  `accounts_you_follow`, `mentioned_only`, `parent_post_author_only`,
  `followers_only`), `linkAttachment` (text-only posts; at most 5
  different links counting the text's).
- **Held until `dueAt`**: Threads' pages show no scheduling. A post
  whose `dueAt` is more than `slackMs` (60 s) ahead is refused
  `invalid-input` with a message beginning "held:". The check runs
  before the ledger, so nothing is written; the same key works when
  the time comes.
- **removePost**: `DELETE /{id}` (100 deletes in 24 hours).
- Files: with no `files` store or no `check`, nothing that needs a file
  is sent. `check` gets `kind` `image` or `video`.

Every writing call takes the worker capability and an idempotency key;
the ledger (`ThreadsOptions.ledger`) makes it act once and resumes
from the steps taken. A second publish of one container returns the
same post (troubleshooting page), so a stopped call is safe to repeat.
The default ledger is in memory; a host must give a durable one.

## The token

The pages show `access_token` as a parameter: it goes in the body of a
POST and in the query of a GET or DELETE, and is scrubbed from every
message the connector gives. Records and the ledger never hold it.

## Renewing the token

`refresh` renews a long-lived token once it is a day old
(long-lived-tokens page, read 2026-12-23) and sets `lapsesOn` 60 days
on. A refusal while the token still has days left keeps the link: the
reason is noted in the ledger and the next try is a day later. It is
`token-lapsed` only once the token has run out, or `/me` no longer
takes it. A fault or a wait is not called a lapse.

## Not found (confirm with the platform)

- Rate-limit headers or codes beyond HTTP 429 and `Retry-After`;
  only 401 is read as a lapsed token.
- A payment or restriction state for an account.
- Not offered here: replies, quotes, polls, GIFs, location tags,
  reposts, insights, ads, spend.
