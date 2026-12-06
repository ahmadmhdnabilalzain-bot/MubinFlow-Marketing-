# @payroll/marketing-media-gen

Made pictures, film, voice and music behind the Media port.

`createGeneratingMedia(options)` wraps a Media form (the studio's).
`estimate` and `generate` of a request go to the adapter its
`provider`, `kind` and `model` name; everything else goes to the form
it wraps. A request for a provider with no adapter is refused
`not-connected`, never priced at zero.

- image, google: `gemini-nano-banana-2.1` (`google-image.ts`)
- image, openai: `gpt-image-2.6-sunburst`, `-flare` and the 2.5 pair
  (`openai-image.ts`)
- video, google: `gemini-omni-1.2-flash` (`google-film.ts`)
- video, fal: `bytedance/seedance-2.0/text-to-video` and the fast one
  (`fal-film.ts` over `queue-film.ts`)
- voice, elevenlabs: `eleven_v4` (`eleven-voice.ts`); `eleven_v4_turbo`
  is refused until its request limit is found
- music, elevenlabs: `music_v2_5`, `music_v2` (`eleven-music.ts`)

## Wiring (nothing is bought until a host does this)

1. Seal each provider's key in the Secrets port, under a purpose the
   host's adapter capability covers (`media-google`,
   `media-elevenlabs` in the tests). The in-memory and file hosts
   mint their adapter capability with `platform-token` only: the
   purposes must be added where the host mints it.
2. Give `keys` the holder, the capability and each secret's name and
   reference. A slot without a reference is "not connected" and the
   refusal names the secret.
3. Optional: `mayLeave(client, provider)`. A client's pictures go to
   a provider only when it answers true. Unset, it is false for all.
   The setting has no field in the contract yet.
4. In the pilot: `openPilot({ ..., wrapMedia: (inner, d) =>
   createGeneratingMedia({ inner, files: d.files, clock: d.clock,
   keys: { secrets: d.secrets, cap: d.capability, ... } }) })`.
   Unset, the pilot is unchanged.

## Which model: a setting

`models: { image: { draft: {provider, model}, finished: {...} }, ... }`
(kinds image, video, voice, music). A sheet carries `purpose`
(`draft` or `finished`, finished if absent). Where the setting names a
model it replaces the request's own provider and model, for the
estimate and the call alike; where it names none, the request's stands.
No adapter fixes a model. A second queue service is a `QueueSpec` and
a price table, as `fal-film.ts` is.
`ceilings.openaiImageOutputTokens` is set by the host from a measured
run: OpenAI's pages give no output tokens for a size, so without it
OpenAI estimates and calls are refused.

## The request sheet

A JSON file stored with purpose `request-sheet`: `sheet: 1`, `kind`,
`prompt` (for a voice, the words), optional `references` (file
references), `voice` (`id`, `language` `en` or `ar`, `form`),
`instrumental`, `seed`, `purpose`. Only these go out. No client name, person's
name or record id is a field.

## Prices

`src/prices-google.ts` and `src/prices-eleven.ts`: one table each,
every row with its unit, the address it was read from and a
`readAt` date. A table older than `maxPriceAgeDays` (45) makes
`estimate` and `generate` refuse. Read the pages again, then move the
date.

## What comes back

`generate` answers `result` (a `media` file reference), `actualCost`
(millionths of a US dollar), `costBasis` (`usage`, from the usage the
provider reports, or `by table`), `hash`, `provenance` (an `evidence`
file: the made-content record, naming provider, model asked, model as
the provider reports it, who chose it, and any billable units) and
`mark`. A failure after money was taken carries `charged`; one
where no answer came carries `chargeUnknown`. The adapter never
repeats a paid call.

## Live proofs

`MARKETING_MEDIA_GEN_LIVE=1` runs one real call per adapter from
`tests/live.test.ts`, with `GEMINI_API_KEY`, `ELEVENLABS_API_KEY` and
`ELEVENLABS_VOICE_ID` in the environment. It spends money.
