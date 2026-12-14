# Unit prices: video, voice and lip-sync models used

Verified: 2026-12-11

A dated table of the unit prices the pack's makers' pages show, so a
plan can size a reserve before the host answers. It is a planning
sheet, not an estimate: the figure that counts is the host's estimate
for the exact request, dated (`settings-and-cost.md`, step
3). Where the card has no figure the cell says `[unverified]`; never
fill one from memory. Maker prices are not the price Higgsfield
charges: a plan names the route it uses.

## Video, USD a second unless stated (read 2026-12-11)

| Model | 480P | 720P | 1080P | Other | Source file |
|---|---|---|---|---|---|
| Seedance 2.5 | [unverified] | [unverified] | [unverified] | n/a | none |
| Kling 4.0 (Units) | n/a | 1.0 | 1.5 | 4K 3.5 | kling-minimax |
| Happy Wan | 0.05 | 0.10 | 0.20 | Prime 0.068, 0.14, 0.28 | alibaba-flux |
| Wan 3.0 | 0.05 | 0.10 | 0.20 | Prime 0.068, 0.14, 0.28 | alibaba-flux |
| MiniMax H3 | 0.038 | 0.08 (768P) | n/a | 2K 0.13 | kling-minimax |
| Gemini Omni Flash | n/a | 0.07 | 0.104 | 4K 0.209 | google-grok |
| Grok Video 1.5 | n/a | 0.08 | 0.08 | Lite 0.02 | google-grok |
| FLUX 3 Video | n/a | n/a | n/a | hd 0.15, fhd 0.24, uhd 0.41 | alibaba-flux |
| MAGI-2 | [unverified] | [unverified] | [unverified] | n/a | none |

Kling is Units a second; its money value is not found, so a dollar
figure is [unverified] (a reseller shows 0.126 USD a second at 720p, an
inference). Failed or moderated requests are not billed at Alibaba.

## Voice, lip sync and dubbing (read 2026-12-11)

| Tool | Unit | Price | Note |
|---|---|---|---|
| Eleven v4 speech | per 1,000 characters | [unverified] | no rate read |
| ElevenLabs voice isolator | minute | USD 0.12 | API page |
| ElevenLabs dubbing v2 | minute, per language | USD 2.20 | v1 USD 0.50 |
| Sync lipsync-2 | second at 25 fps | 0.04 to 0.05 | plain heads |
| Sync lipsync-2-pro | second at 25 fps | 0.067 to 0.083 | beards |
| Sync sync-3 | second at 25 fps | 0.107 to 0.133 | hard shots |
| Higgsfield Intone | second | [unverified] | host estimate |

Sync bills per output frame: 20 s at 25 fps is about USD 2.14 to 2.66
on sync-3. Run Estimate Cost first.

## How to use it

Method: made seconds x price = first pass; x attempts = worst case;
add the 15 per cent hold; compare with the reserve. Say "table,
2026-12-11" beside any figure taken here, and replace it with the
host's dated estimate before the plan is signed.

## Choosing

Pick the price source by what you are doing:

- Sizing a reserve before the host answers: this sheet, dated.
- A quote or a budget sent to a client: the host's estimate per exact
  request; never this sheet.
- Comparing two models: unit price times seconds times attempts,
  with the attempt budget from the ladder (`higgsfield-cookbook-4.md`).
- A price that looks wrong: re-read the maker's page; do not fix it
  from memory.
- Near alternative: use last month's quote. Prices change; the date on
  the row is the point.

## Decision rule

Every figure carries its date. A figure older than a month is a
placeholder, not a number a plan may use.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Billing: only successful requests are charged; failed and nsfw are not, and
  a reserved amount is refunded. Cancel works only while every job is queued,
  and is refunded. Funds added to the balance expire one year later. Estimate
  with the same parameters first [S16401].
- Retention: files are kept seven days after the request ends; Hf-Expires-
  After (one hour or more) shortens it; DELETE removes a finished request's
  files and prompt at once, a running one returns 409; billing records stay
  [S16401]. Download what must last.
- Idempotency-Key: 1 to 255 visible ASCII characters, a UUID is advised. Reuse
  it only with the same endpoint, body, webhook and Hf-Expires-After; array
  order and null fields count. A changed body is 422; do not mint a new key to
  get round that. A replay returns the first request_id and may say queued
  after the job finished: read status_url [S16402].
- Inputs: a presigned upload URL lasts one hour; allowed types are JPEG, PNG,
  WebP, GIF, WAV and MP4, and the type must match the one the URL was made
  for; never send the API key to the storage URL. The Authorization header
  carries the key id and secret; the old hf-api-key headers still work
  [S16404].
