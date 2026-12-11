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
- image and video, higgsfield: every workflow its pages for developers
  document (`higgsfield.ts`, the rows in `hf-rows-*.ts`); see
  "Higgsfield" below
- voice, elevenlabs: `eleven_v4` (`eleven-voice.ts`); `eleven_v4_turbo`
  is refused until its request limit is found
- music, elevenlabs: `music_v2_5`, `music_v2` (`eleven-music.ts`); the
  model is always named, `music_v1` (default, removed 2027-01-31) is
  refused
- sound, elevenlabs: `eleven_text_to_sound_v3` (`eleven-sound.ts`), 0.5
  to 30 seconds, optional loop; the v2 default (removed 2027-03-01) is
  refused. Model names and their pages are data in `eleven-models.ts`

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

## Higgsfield

Read on 2026-12-06 from docs.higgsfield.ai (quickstart, authentication,
requests, polling, errors, rate limits, billing and retention, file
uploads, idempotency, headers, the model pages), the console's model
list (open.higgsfield.ai/explore) and the terms
(higgsfield.ai/terms-of-use-agreement, updated 2026-10-23).

- **Key**: the secret holds `<key id>:<key secret>`; it goes out as
  `Authorization: Key <id>:<secret>` to `api.higgsfield.ai` only, never
  to the upload address or the file's address. Seal it for the purpose
  `media-higgsfield` and give `keys.slots.higgsfield`.
- **Catalogue as data**: `hf-rows-*.ts` has one row for each of the 84
  documented workflows (kind, fields, sizes, ratios, lengths, references,
  sound, page). `hf-listed.ts` has the console's models without a page
  (Kling 4.0, Seedream 5.0 Pro and others: refused, no schema was read)
  and `HF_NOT_SERVED`: GPT Image 2.6, Nano Banana 2.1, speech to camera
  and enlargement are not served by the interface. Seedance 2.5 is
  served as `bytedance/seedance-2.5/*`.
- **Prices**: the console shows one rate for a family, "exact" or
  "from". A "from" row is a floor: its estimate needs the host's
  `ceilings.higgsfieldFromMultiple` (measure it with the bench), and
  before every paid call the adapter reads `POST /estimate/<id>` and
  refuses when the quote passes the estimate. The cost recorded is the
  quote (`costBasis: "quote"`).
- **Routing** (`hf-routing.ts`): a request with `model: "auto"` and a
  sheet `job` takes the first row that is served and priced with a fresh
  table; a request may name a model instead. Every row is "ranking, not
  yet our own test". Words on a picture are never asked of a model.
- **Stills before motion**: a sheet reference with role `first-frame`
  (and `last-frame` where the model has a field for it) is uploaded and
  sent as the film's first frame. A film's own sound is off unless the
  sheet says `sound: true`.
- **Never retried**: one submit, with an `Idempotency-Key`; files are
  kept an hour (`Hf-Expires-After: 3600`). A failed or `nsfw` request is
  the provider's words and, by its pages, not charged.
- **Account**: turn on "Exclude data from training" in the console
  (off by default) before any client's material is sent.
- **Bench**: `node --import tsx scripts/bench.ts --jobs jobs.json
  --models a,b --out <folder outside the repo> --ceiling <USD>`. It
  prints the plan and cost, and makes files only with
  `MARKETING_HIGGSFIELD_LIVE=1` and `HIGGSFIELD_KEY`. Files get random
  names; `index.html` shows them shuffled under letters; `key.json` says
  which is which.
- **Live proof**: `MARKETING_HIGGSFIELD_LIVE=1 HIGGSFIELD_KEY=...
  HIGGSFIELD_LIVE_OUT=<folder outside the repo> pnpm exec vitest run
  tests/higgsfield-live.test.ts`: two pictures, then five seconds of
  film from the first.

## Gemini relay

The two Google adapters (`google-image.ts`, `google-film.ts`) accept
the Gemini relay base as `geminiRelay` in the options (the value of
`MARKETING_GEMINI_RELAY`, read by the host; see `src/relay.ts`). With it
set, every Google address goes to `<relay>/<google-host>/<path>`, no key
is opened and no key header is sent; the relay supplies the key. Unset,
calls go to Google with the key in its header, as before. The address
is configuration only and is never written into the repository.

## Script to storyboard to shots

`storyboard-*.ts` turn a script into a planned film: scenes, a shot
list with camera size, angle, move and length, a character bible
(six anchors), a continuity sheet, a batch plan (references, frames,
films, in waves) and multi-shot clips within a model's limits. The
result goes straight to `planFilm`. It does the same job as
MemeCalculate/moyin-creator (script to scenes to shots to batch
generation); it is written by us from its documented behaviour, and
no code is copied. Speech stays on the shot for the voice track; a
picture prompt never carries the words.
## Prompts, speech timing and captions (BC-E)

Plain code, no calls, no keys. Barrel: `src/prompt-index.ts`.

- `buildPrompt(spec)` turns a model-free shot or picture spec into one
  family's prompt, or refuses it with the reason. The route is the
  method's: the shared grammar (`prompt-grammar-film.ts`,
  `prompt-grammar-shot.ts`, `prompt-grammar-picture.ts`) decides what is
  said and in what order; then the family's dialect
  (`prompt-dialect-*.ts`, one per family, listed in `prompt-dialects.ts`)
  gives only field names, heads, marks, reference syntax and known
  faults. Film: Seedance 2.5 in all six modes, Kling, Veo, Wan, Happy
  Wan, Cinema Studio and MiniMax (all but Seedance marked unverified: no
  maker guide read). Pictures: GPT Image 2.6, Nano Banana, Seedream,
  each refused the jobs the host routes elsewhere.
- `reverse(breakdown)` (`prompt-reverse*.ts`) reads the fields the
  sample files record back into a draft of the spec. It names what the
  breakdown does not say (subject, cause, end state) and never guesses
  a camera word it finds twice or not at all.
- Camera, size, angle, speed and light words are a closed list with
  plain-word synonyms (`prompt-vocab.ts`); an unknown word is refused.
  One move a shot; orbits past 120 degrees, handheld on a close face,
  words on screen and planning labels are refused or warned.
- Length, ratio and reference counts per family are data
  (`prompt-limits.ts`); the prompt-length figures are ours. Over the
  soft length the least valuable clauses go first, and the result says
  which (`prompt-assemble.ts`).
- `lintPrompt(text)` checks a hand-written prompt the same way.
- `speech-timing.ts`, `speech-fit.ts`: spoken-word counts (figures,
  spelled letters, pauses), pace tiers, word budgets per scene, scene
  length from the measured voice. `captions.ts`: cues from timed words,
  SRT and WebVTT text, a reading-speed check, the word being said.

Does the same job as Emily2040/seedance-2.0 (prompt grammar and
compiler) and parts of digitalsamba/agent-video-toolkit (timing,
captions); written by us; no code copied.
