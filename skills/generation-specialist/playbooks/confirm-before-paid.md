# Playbook: confirm each asset before any paid call

Verified: 2026-12-11

## Trigger

You write or amend a `generation-plan`. The host refuses a paid call
whose asset does not carry a `confirmed` setting that names every need
of its kind, and it costs nothing to be refused, but a refusal in
production is a day lost (`LEDGER.md` 4eb).

## The setting

Every asset has one settings pair, `confirmed`, that lists what you have
checked against the signed material, comma-separated, no spaces needed:

`confirmed brief,colours,words,sizes,rights`

What each word promises, and the evidence you hold for it:

- brief: the asset serves a line of the creative brief. Evidence: the
  line, named in `purpose`.
- colours: the palette is the brand's, as hex and words in the prompt.
  Evidence: the `brand-guidelines` version.
- words: no lettering, logo or Arabic text is asked of the model.
  Evidence: the renderer lays the words.
- sizes: the shape, size or length is the platform's. Evidence: the
  `size` or `seconds` setting.
- rights: every face, voice, product and place has a licence or
  consent. Evidence: the reference's consent id.

## Which needs each kind carries

- picture, film from a still, film from words: all five.
- voice: brief, words, rights.
- music and effects: brief, sizes, rights.

Write only what is true. A word you cannot evidence is left out; the host
then names it, and you fix the plan rather than guess.

## Also required before the call

- A prompt: `promptData` is not empty.
- A size: every kind but voice states `size` (a picture) or `seconds`
  (a film, music, effects) as its own settings pair. A ratio alone is
  not a size.

## Choosing

- Picture, film from a still, film from words: all five words.
- Voice: brief, words, rights. Music and effects: brief, sizes, rights.
- Write only what is true; a word without evidence is left out and the
  plan is fixed, not guessed.
Near alternative: write all five for every asset; never, since a false
word is a claim the host and the reviewer will rely on.

## Steps

1. For each asset, check the five needs against the signed brief,
   guidelines and references. Done when each word you will write has its
   evidence.
2. Write the settings pair, then the `size` or `seconds` pair beside it.
   Done when the pairs read as the example below.
3. Re-read the list against the asset's kind. Done when no need of the
   kind is missing.
4. A second paid attempt needs a named cause and a fix that starts with
   "Do" ([after a refusal](after-a-refusal.md)); `confirmed` is not
   repeated for it.

## Example (fictional)

An asset of the VAT-deadline post of the
[advisory example](../examples/tharwa-vat-post.md):

```
- settings:
  - ratio 4:5
  - size 1080x1350
  - quality high
  - confirmed brief,colours,words,sizes,rights
```

A voice line for the same client carries
`confirmed brief,words,rights` and no `size`.

## Quality gate

Every asset has `confirmed` naming all the needs of its kind and nothing
it cannot evidence; every asset but a voice has `size` or `seconds`; no
`promptData` is empty.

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
