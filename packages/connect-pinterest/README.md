# @payroll/marketing-connect-pinterest

Pinterest's connector for the platform `pinterest`.
`createPinterestConnector(options)` gives the connector object: the
port's linking and writing methods that apply, plus `listBoards` and
`createBoard`. Every address, field and limit comes from a page of
`developers.pinterest.com` read on 2026-12-10 (`src/pages.ts` holds the
addresses). Where a page did not say, the case is refused or listed
below under "Not found"; nothing is guessed. No live call was made in
building it: every test runs against a scripted stand-in.

## What it does

- **link**: takes a user access token, reads `GET /v5/user_account`,
  seals the token in one Secrets value (purpose `platform-token`) and
  keeps the connection record. `unlink` forgets the secret and marks
  the record revoked. `accountState` re-reads the account.
- **publish**: a Pin on a board (`POST /v5/pins`), held until the
  post's `dueAt`. Fields from `platformFields.other`: `boardId`
  (digits, required), `boardSectionId`, `title` (up to 100), `link`
  (http or https, up to 2048), `altText` (up to 500). `words` is the
  description (up to 800). `generatedContentLabel` sends
  `ai_disclosures: { values: ["AI_MODIFIED"] }`, the one value the page
  shows.
  - kind `image`: one JPEG, sent inside the call as base64.
  - kind `short-video`: one `.mp4`, `.mov` or `.m4v`. It is registered
    (`POST /v5/media`), sent to the bucket address Pinterest names (no
    Authorization; used only if https on an `amazonaws.com` host),
    looked at (`GET /v5/media/{id}`) until `succeeded`, then posted
    with `source_type: video_id`. `coverImageUrl` (an image address) is
    required, as the guide says.
- **Held until `dueAt`**: Pinterest's pages show no field to schedule a
  Pin, so the connector holds the post. Before `dueAt` it sends and
  records nothing and answers `rate-limited` with a message that begins
  `Held until the post's dueAt` and says when to come back (`HELD` is
  exported). A repeat after `dueAt` with the same key publishes once.
- **removePost**: `DELETE /v5/pins/{id}`.
- **listBoards**: one page (`GET /v5/boards`, `privacy`, `bookmark`,
  `page_size` 1 to 250) with `next` for the following page.
- **createBoard**: `POST /v5/boards` with name, description, privacy
  (`PUBLIC`, `PROTECTED`, `SECRET`). Ad-only boards are not offered.

Every writing call takes the worker capability and an idempotency key;
the ledger (`PinOptions.ledger`) makes it act once, replays the first
outcome and resumes from the steps taken (the video's media id, then
the Pin). The default ledger is in memory; a host gives a durable one.
This release has no atomic claim for two processes sharing a ledger.

## Files

Before any file is sent the caller's `check` runs on its bytes with
`kind` `image` or `video` and `platform` `pinterest`; a file that fails
is refused, and with no `check` or no `files` nothing is sent.

## The token

`Authorization: Bearer <token>` in a header, never in an address or a
message (Pinterest's words are scrubbed of every token seen).

## Limits read from Pinterest's answers

HTTP 429 becomes `rate-limited` and says when to come back:
`retry-after` seconds, else `x-ratelimit-reset` (seconds, as the page's
example shows), else a minute; calls for that client are then refused
without being sent. 401 is `token-lapsed`. Figures on the page
(`org_write`): standard access 100 a minute per user per app; trial
access 300 a day per app.

## Not offered (refused `operation-not-offered`)

Carousel, text-only, long-video and the other kinds; renewal and
sign-in of a token (link again with a new token); reading figures;
replies and moderation; campaigns, audiences, boosts, spend, invoices
and call-backs.

## Not found on the pages read

- The full list of `media_source` types (carousel and URL sources):
  only `image_base64` and `video_id` were read, so only they are used.
- Content types other than `image/jpeg` for base64 pictures.
- Values of `ai_disclosures` other than `AI_MODIFIED`.
- Status values of a media upload other than `registered` and
  `succeeded`; `failed` is treated as final.
- Size limits of a picture or a video, and limits on name or
  description of a board (the 200 and 500 for a board are this
  connector's own bounds).
- Which scopes each call needs (`pins:write`, `boards:write`,
  `user_accounts:read` appear on the pages; none is checked here).
- How `long-video` (`video_long_form`) is used for a Pin.

## For the lead to join

The contract's `MarketingPlatformId` has no `pinterest`, so:
connection records are kept by this package (`PinOptions.connections`,
memory if unset) and not in the shared store; capability records and
the connection record are typed here with `platform: "pinterest"` and
tested against the contract's schemas with a listed id swapped in; a
post is checked against `MarketingPost` the same way. When the contract
gains the id, the swaps and the keeper can go.

## Live proof

`MARKETING_PINTEREST_LIVE=1 MARKETING_PINTEREST_TOKEN=... pnpm --filter
@payroll/marketing-connect-pinterest test` links and lists 5 boards.
It writes nothing.
