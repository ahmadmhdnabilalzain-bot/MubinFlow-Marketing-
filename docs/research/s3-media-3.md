# Stage 3 scout, media (part 3): other tools

Since ruled: Remotion is not used, and no generation upscaler is used on
film. No picture generator outside the three allowed models.

Same tags as part 1. All pages read 2026-12-06 with `curl -sL`. For
each tool the six points of the brief are answered in brief: 1 what
it does, 2 how a job runs, 3 cost, 4 terms, 5 keys, 6 UAE. Where a
point is missing it is listed in "Not found" at the end.

## 3. Rendering video from code and templates

### 3a. Remotion (open source, React)
Prefix R: = https://www.remotion.dev/docs/
1. Renders video and images from React code on a server or in
   cloud functions (pages: R:ssr, R:lambda; read as page text only,
   features not itemised). Captions, clip assembly: not found: those
   docs pages were not opened.
2. Runs in our own process or on AWS Lambda; job status and
   webhooks: not found: not read.
3. Free of charge for the software. Company tiers (verified,
   https://www.remotion.dev/docs/license/pricing): "Remotion for
   Automators" $0.01 per render with a $100 per month minimum
   (10,000 renders for $100); "for Creators" $25 per month per seat;
   Enterprise "starting at $500 per month".
4. Licence, verified, https://raw.githubusercontent.com/remotion-dev/
   remotion/main/LICENSE.md ("Copyright 2026"):
   - Free licence for an individual, a for-profit organisation with up
     to 3 employees, a non-profit, or evaluation. It permits
     commercial and non-commercial video creation and modification.
   - Any other for-profit organisation "is required to obtain a
     Company License".
   - Not allowed: copying or modifying Remotion "for the purpose of
     selling, renting, licensing, relicensing, or sublicensing your
     own derivative of Remotion".
   - A note says the licence changes slightly in Remotion 5.0.
   Whether making videos for paying clients on a server needs the
   company licence for a larger company: the licence text above says
   yes for any organisation outside the free group.
5. Not applicable (no hosted key). 6. Not applicable (self-run).

### 3b. Shotstack (hosted API)
1. JSON edit description rendered to video, with titles, clips,
   soundtrack, thumbnails; also image and audio generation by model,
   white-label editor (https://shotstack.io/pricing/; API reference
   https://shotstack.io/docs/api/). Max resolution 1080p on Pay as you
   go and Starter, 4K on Pro and above.
2. Submit returns a queued status and render id; check the render
   status endpoint; optional `callback` webhook URL on completion or
   failure (API reference). Rendered assets are kept "24 hours after
   creation and are deleted thereafter" unless you use the Serve
   storage (https://shotstack.io/terms/, section on storage).
   Concurrent renders: 5 (pay as you go), 10 Starter, 20 Pro, 50
   Scale, 100 Volume. Priority queue on Scale and Volume.
3. Credits: one credit renders one minute on pay as you go; plans
   render more per credit (1.25 Starter, 1.5 Pro, 2 Scale, 4 Volume).
   Pay as you go $10 for 50 credits (20 cents a minute); Starter $39
   a month 15.6 cents; Pro $99 13.2 cents; Scale $199 10 cents;
   Volume $499 5 cents (pricing page). Generation endpoints bill per
   asset in credits, repeat identical requests from cache "at no
   charge", a quote endpoint estimates credits, and an account short of
   credits gets `402` (API reference). Cost reported on a finished
   render: not found: render status samples show no cost field.
4. Terms: "We do not use your uploaded media or Assets to train AI
   models"; Director prompts may be used unless you opt out. Assets
   not stored on your behalf beyond storage services. Reselling the
   API to your own customers: not found: terms not searched for
   resale wording beyond the words "resell" and "sublicen" (no hit).
5. Keys: an API key is required for estimates; stage (sandbox) versus
   production keys: "a free sandbox" is on every plan (pricing page);
   sub-keys: not found.
6. UAE: not found.

### 3c. Creatomate (hosted API)
1. Template-driven video and image rendering with an API, bulk
   generation, white-label automation (https://creatomate.com/pricing).
2. Job flow, webhooks, retention: not found: the introduction page
   (https://creatomate.com/docs/api/introduction) was read; its text
   gave no status or retention detail in my search.
3. Plans: Essential $45 per month for 2,000 credits; Growth $108 per
   month for 10,000 to 40,000 credits; a larger tier up to 200,000
   (pricing page). "A Short is a 30-second vertical video in HD
   (720p). An image is one credit." Free plan: 50 credits, previews of
   at most 480 pixels. Per-job cost in the response: not found.
4. Terms: https://creatomate.com/terms returned 404. Not found.
5. Keys: per-project credit caps exist ("cap the credits each project
   can spend", pricing page). 6. UAE: not found.

## 4. Cutting, mixing, loudness, export

### 4a. FFmpeg (open source, runs on our server)
Verified, https://ffmpeg.org/legal.html and
https://ffmpeg.org/ffmpeg-filters.html.
1. Cut, join, mix, convert. Filters `loudnorm` (section 8.97) and
   `ebur128` (section 20.10) measure and normalise loudness.
2. Command-line process; no hosted job. 3. No charge.
4. Licence: "GNU Lesser General Public License (LGPL) version 2.1 or
   later", but "optional parts and optimizations" are GPL (and an
   "--enable-nonfree" option exists). The page's LGPL checklist for a
   product that links the libraries: build without `--enable-gpl` and
   `--enable-nonfree`; offer the source (item 9); show "This software
   uses code of FFmpeg licensed
   under the LGPLv2.1" and "uses libraries from the FFmpeg project
   under the LGPLv2.1" in the about box (items 1 to 10).
   Codec patent licensing for H.264 and AAC: not found: legal page
   not searched for patent text.
5, 6. Not applicable.

### 4b. GStreamer (open source)
Verified, https://gstreamer.freedesktop.org/documentation/frequently-
asked-questions/licensing.html.
1. Plugin pipeline framework for media processing. A loudness
   plugin: not found: not searched.
2, 3. Self-run; no charge.
4. "licensed under the LGPL"; plugins with known patent issues are
   kept out of core, base and good packages.
5, 6. Not applicable.

Hosted trimming and loudness APIs (a third option): not found: not
searched; Shotstack above edits and mixes in the cloud.

## 5. Speech to text with word timings, Arabic and English

ElevenLabs Scribe v3 is in part 1 (word timestamps, Arabic listed,
$0.20 per hour).

### 5a. Deepgram (hosted API)
Prefix: https://developers.deepgram.com/docs/models-languages-overview
1. Nova-3 "multilingual" row lists Arabic with variant codes `ar`,
   `ar-AE`, `ar-SA`, `ar-QA`, `ar-KW`, `ar-SY`, `ar-LB`, `ar-PS`,
   `ar-JO`, `ar-EG`, `ar-SD` and more (verified, models page).
   Word-level timestamps:
   not found: not searched on the docs.
2. Job flow, webhook (callback), retention: not found.
3. Pricing page (https://deepgram.com/pricing): "Nova-3 Monolingual
   $0.0048 / min" on pay as you go and $0.0042 on Growth in the
   table row read; streaming "$0.29 an hour" monolingual, multilingual
   $0.35 an hour. Whether the Arabic model is "monolingual" or
   "multilingual" for billing: not found.
4, 5, 6. Not found.

### 5b. AssemblyAI (hosted API)
1. Supported-languages page lists Arabic among its languages
   (https://www.assemblyai.com/docs/pre-recorded-audio/supported-
   languages); which tier and dialects: not found. Word timings: not
   found.
2 to 6. Not found: pricing page loaded but no per-hour figure was
   extracted.

### 5c. Whisper (open source) and OpenAI API
- Whisper licence: MIT, "Copyright (c) 2022 OpenAI" (verified,
  https://raw.githubusercontent.com/openai/whisper/main/LICENSE).
  The MIT licence asks that the copyright and permission notice be
  kept in copies. The README says it does multilingual recognition
  and the `turbo` model needs about 6 GB of video memory
  (https://raw.githubusercontent.com/openai/whisper/main/README.md).
  Arabic accuracy and word timestamps: not found: the README's
  per-language chart is an image and was not read.
- OpenAI speech-to-text page (https://platform.openai.com/docs/
  guides/speech-to-text): `gpt-transcribe` recommended; files up to
  25 MB; `whisper-1`, `gpt-4o-transcribe`, `gpt-4o-mini-transcribe`
  and `gpt-4o-transcribe-diarize` "are deprecated and will shut down
  on February 26, 2027"; word timestamps with `timestamp_granularities`
  are documented for `whisper-1` until that date. Price, Arabic list,
  terms: not found.

## 6. Music a business may use in organic posts and adverts

ElevenLabs Music is in part 1.

### 6a. Epidemic Sound (Partner API)
Prefix: https://developers.epidemicsound.com/ (verified)
1. Catalogue of music and sound effects through an API; features
   named: track downloads, sound effect downloads, "track
   adaptations", "auto soundtracks".
2. Job flow: not found.
3. Free plan: a one-time allowance of 25,000 credits (25 music
   downloads, 250 sound effects, 25 adaptations, 10 auto
   soundtracks). Scale: "custom, based on download volume", contact
   sales. Enterprise: tailored contract.
4. Free "Not included: Music license & safelisting". Scale "Included:
   Commercial license ... Use anywhere: social, websites, ads ...
   Sub-licensing for your end-users ... Safelisting (paid add-on)".
   Enterprise: custom licence, safelisting for unlimited videos.
5. Free key from the developer portal; seats per plan. 6. UAE: not
   found.

### 6b. Soundstripe (API) and Mubert (API)
Soundstripe docs (https://docs.soundstripe.com/) and Mubert's business
page (https://landing.mubert.com/b2b) loaded, but the text I searched
(licence, commercial, advert, price, rate limit) returned no usable
statement. Everything for these two: not found. The Mubert API
documentation address tried (mubert.gitbook.io/api-3.0) returned 404.

## 7. Background removal and upscaling

### 7a. remove.bg (hosted API)
1. Removes backgrounds; output `png`, `jpg` or `webp`; size values
   `auto`, `preview`, `full`, `50MP` (verified,
   https://www.remove.bg/api, parameter table).
2. Synchronous request; a "Concurrency, Queue, and Rate Limit" guide
   is listed (not opened).
3. The response carries `cost` ("amount plus a unit of CREDITS or
   DOLLARS", present for Production API users) and `apiCreditCost`
   (same page). Prices: not found: the pricing page returned 403.
4. Terms: not found: terms page returned 403. 5, 6: not found.

### 7b. Photoroom (hosted API)
Verified, https://www.photoroom.com/api/pricing and
https://docs.photoroom.com/.
1. Remove Background API (Basic plan) and Image Editing API (Plus
   plan); "AI Upscale" is in the Image Editing API (marked Preview).
3. Remove Background on the Plus plan is charged "the Basic price per
   image of $0.02"; Basic plan example: $20 for 1,000 images.
   Per-call cost in the response: not found.
2, 4, 5, 6: not found.

### 7c. Clipdrop (hosted API)
https://clipdrop.co/apis/docs lists `remove-background`,
`image-upscaling`, `remove-text`, `replace-background`, `cleanup`,
`reimagine` (verified). Prices, job flow, terms, keys, UAE: not
found: the pricing page loaded but no figure was extracted.

### 7d. rembg and Real-ESRGAN (open source, our server)
- rembg: MIT, "Copyright (c) 2020 Daniel Gatis" (verified,
  https://raw.githubusercontent.com/danielgatis/rembg/main/LICENSE.txt).
- Real-ESRGAN: BSD 3-Clause, "Copyright (c) 2021, Xintao Wang"
  (verified, https://raw.githubusercontent.com/xinntao/Real-ESRGAN/
  master/LICENSE).
- What they ask: keep the copyright and licence notice with copies;
  the BSD licence also bars using the authors' names to endorse a
  product. The licences of the downloadable model weights these tools
  use: not found: not checked.

## 8. Not found

ElevenLabs: UAE availability; professional-clone endpoint detail;
dubbing status and download calls; retention of results and history;
whether a failed job is charged; per-request cost for music, speech to
text, dubbing and flows; per-customer usage tag; OEM terms text (404);
requests-per-minute limit; image and video price and per-model length
limits; talking avatar endpoint.

Higgsfield: any speech, music, sound, speech-to-text, dubbing or
cloning endpoint (none in the 122-page catalogue); lip-sync endpoint;
plan prices, credits, per-plan concurrency numbers (script-rendered
pages); per-model price tables; commercial-use limits by plan; UAE
availability; full list of refused content; per-request cost in the
status response.

Others: Remotion job flow and captions; Creatomate job flow, terms,
retention; Shotstack resale wording and UAE; Deepgram and AssemblyAI
word timings, terms, keys; AssemblyAI and OpenAI prices; Whisper
Arabic accuracy; Soundstripe and Mubert in full; remove.bg prices and
terms (403); Clipdrop prices; GStreamer loudness plugin; codec patent
text for FFmpeg; model-weight licences for rembg and Real-ESRGAN.

Pages that refused to load: remove.bg pricing and terms (403);
ElevenLabs docs "zero-retention-mode" and "rate-limits" (403);
https://creatomate.com/terms (404); ElevenLabs OEM terms (404);
https://www.epidemicsound.com/developers/ (404; the partner site
loaded); mubert.gitbook.io/api-3.0 (404). Script-only pages that gave
no text: higgsfield.ai/pricing and its help-centre pages.

## 9. Contradictions between sources

- ElevenLabs music length: the API reference says `music_length_ms`
  "must be between 3000ms and 600000ms" (10 minutes); the music
  capability page says "maximum duration of 5 minutes" and the pricing
  page says "5 minute duration limit". Unresolved.
- Higgsfield training: the terms (4.4) say inputs and outputs "may be
  used by Company to train" its models for ordinary accounts; the API
  docs say a console setting excludes API inputs and outputs, off by
  default. They agree only if the setting overrides the terms; neither
  page says so.
- Higgsfield retention: the FAQ says files are kept "a minimum of 7
  days" and "may be removed ... at any time after"; the retention page
  says seven days by default and shortenable. Read together: seven
  days is the default; the FAQ wording is looser.
- Higgsfield cost: the billing page shows an estimate, the usage page
  warns its totals "may not include every request"; no page gives an
  exact per-request cost on the response.
- Remotion: the licence file says terms change in Remotion 5.0; the
  version in force today was not checked.
