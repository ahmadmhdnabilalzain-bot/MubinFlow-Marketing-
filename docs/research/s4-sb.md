# S4 scout SB: made pictures, film, voice and music

Read on 2026-12-06 from each service's own public pages and from the
Artificial Analysis public arenas (human-vote Elo, run by a third
party; it is independent of the vendors). Prices are in US dollars
and are list prices on that date. "Not found" means the page did not
say, or the page needs a script to show it; nothing is guessed.
Nothing here says a service or a use is lawful, certified or accepted
by a regulator: it says what a page asks, and who must check it.

## The question

Port `media.ts`: `estimate()` before a paid call, `generate()` after.
Which services can the product call for (1) made photographs and
pictures, (2) made film, (3) spoken voice in Arabic and English, and
(4) music it may use in adverts, and which is first choice and which
is reserve for each?

## Method and limits

- Pages read by plain fetch, one a second per site. No sign-up, no
  key, no vendor code run. No sample was generated or listened to,
  so quality below is what the arenas and vendors state, not what
  this scout heard or saw.
- Arabic in Gulf form, text inside pictures, and lip-sync have no
  independent test that this scout could find. They are listed under
  "unknown" and need a native reader's sample before any is chosen
  for a client (plan measure 6).
- UAE availability of each service: not found on any page read.
  The owner's account must be tried from the product's own region.

## 1. Pictures

- GPT Image 2.6 (OpenAI):
  tokens: in $8/M image, out $30/M; arena lists about $210.72 per 1,000
  pictures at max
  platform.openai.com/docs/pricing;
  artificialanalysis.ai/image/leaderboard/text-to-image
- MAI-Image-2.7: arena lists $34.82 per 1,000; same arena
- FLUX 3.1 Image (Black Forest Labs):
  arena lists $30 (quality), $15 (fast) per 1,000
  same arena
- Nano Banana 2.1 (Google):
  $0.067 per 1K picture, $0.151 per 4K
  ai.google.dev/gemini-api/docs/pricing
- Nano Banana Pro (Google): $0.134 per 1K or 2K, $0.24 per 4K; same
- Nano Banana 2 Lite: cheapest Google picture model; price not read; same
- Ideogram:
  plans and API price page needs a script: not found
  ideogram.ai/features/api-pricing
- Stable Image Ultra (Stability):
  8 credits = $0.08 per picture
  platform.stability.ai/pricing
- Seedream 5.5:
  2 credits ($0.02) per 1K picture via Runway
  docs.dev.runwayml.com/guides/pricing

Quality, as the arena shows (Elo, human preference, text to picture,
Nov-Dec 2026): GPT Image 2.6 Sunburst 1266; GPT Image 2.5 1228;
MAI-Image-2.7 1215; FLUX 3.1 Quality 1185; Kling Image 4.0 1179;
Nano Banana 2.1 1172; Seedream 5.5 1133. The leader is about 80
points above the Google option, and costs about six times as much
per picture. Whether 80 points matters for a client's feed is a
question for plan measure 2 (blind preference), not for this note.

Control:
- Google: up to 14 reference images per request; up to 4 or 5 images
  of characters to hold a character; up to 3 style references; every
  picture carries a SynthID watermark. Source:
  ai.google.dev/gemini-api/docs/image-generation.
- Product kept true and a first frame: reference images (Google,
  OpenAI via edits). Brand colours: by prompt and reference only;
  no service read offers a hard palette lock. Ideogram offers a
  custom model "trained on your brand's images" (its own page; terms
  and price not read).
- Text inside pictures: vendor claims only ("improved text
  rendering", Google; "legible type", Ideogram). No independent test
  found. Arabic lettering in pictures: not found for any service.

Ownership and use:
- OpenAI: "you own the Output"; assigns its rights to you, as far as
  the law allows; output may not be unique (openai.com/policies/
  terms-of-use, read 2026-12-06). C2PA marking: not found on the
  pages read.
- Runway: does not claim ownership of outputs; does not restrict
  commercial use; may use inputs and outputs to train its models
  (runwayml.com/terms-of-use). The training clause matters for a
  client's product photographs: the owner must decide.
- Google: terms page needs a script, ownership not found. Paid tier
  says data is "not used to improve our products"; free tier says it
  is (pricing page). Use policy: ai.google.dev; policies.google.com/
  terms/generative-ai/use-policy (change due 5 January 2027).
- Stability: community licence for under $1M annual revenue; above
  that, an enterprise licence. A reseller serving many clients should
  assume the enterprise licence (stability.ai/license).
- FLUX.2 [dev] is non-commercial open weights, no hosted API
  (docs.bfl.ai/quick_start/pricing). Its hosted models' prices are
  not readable by fetch: not found.

Connect to the port: one HTTPS call per picture; `estimate` from the
price tables above; `generate` returns a file and the billed cost.
Google and OpenAI bill by tokens, so the estimate is a range until
the response reports usage. A thin adapter per provider is enough.

Recommendation, pictures:
1. First: Google Nano Banana 2.1 (via the Gemini API). Reasons:
   mid-table quality, a fraction of the price, up to 14 references
   and character holding, a watermark that marks made content, and
   the paid tier does not train on the client's material.
2. Reserve: OpenAI GPT Image 2.6 for the hero pieces where the arena
   leader is worth six times the price; owner of output is the user.

## 2. Film

- Gemini Omni Flash 1.2 (Google):
  about $0.07 a second at 720p; $0.023 at 360p; $0.104 at 1080p; $0.209 at 4K;
  3-15 s, native audio
  ai.google.dev pricing, /docs/omni
- Veo 3.1 (Google API):
  shut down 22 Oct 2026; still on Runway at 20-40 credits a second
  ai.google.dev/gemini-api/docs/video; Runway pricing
- Wan 3.0: arena lists $12.00 a minute; arena
- MiniMax H3 (768p): $4.80 a minute; arena; Runway 10 credits a second
- Seedance 2.5: $34.12 a minute; arena; Runway 30 credits a second at 720p
- Kling 4.0: $12.60 a minute; arena
- FLUX 3 Max: $8.70 a minute; arena
- Runway gen4.5: 12 credits a second ($0.12); Runway pricing
- HeyGen Video 1: $2.40 a minute; arena

Runway Dev is a single interface to many of these (Kling, Seedance,
Veo, Hailuo, Wan, Grok Imagine, Gemini Omni). One credit costs
$0.01; the response reports the model used and the realised cost.
This fits the port's `estimate` and `generate` and the product's
spending rules: one adapter reaches about a dozen models.

Quality, text to video with audio (arena Elo): Wan 3.0 1172; Utopai X
1172 (no API); MiniMax H3 1163; Seedance 2.5 1151; Gemini Omni Flash
1.2 1151; FLUX 3 Max 1151; Kling 4.0 1144. The top eight sit within
about 25 points, inside the 95% bands (about +/-12), so the arena
does not separate them. Image to video: Seedance 2.5 1162; MAGI-2
1162; Kling 4.0 1138; MiniMax H3 1136.

Control and limits:
- Google Omni: up to 6 reference images to keep characters and
  objects; first-frame image; 3 to 15 seconds; reference video up to
  3 seconds (docs.omni). Editing an uploaded video is not available in
  all regions (same page). The page does not say whether a mark is
  added to film: not found.
- Runway: Seedance and Gemini routes take reference images free;
  start frames cost 1-2 credits.
- Lip-sync and talking faces: models that make audio with film are
  scored by the arena only as a whole. A separate lip-sync test:
  not found. HeyGen Video 1 is listed in the arena as a video model;
  its avatar terms were not read.
- A clip is at most 15 s; a 30 s advert is joined from shots, so a
  character must be held across shots by references.

Ownership: Runway as above. Google and others: ownership of film not
found on pages read.

Recommendation, film:
1. First: Gemini Omni Flash 1.2 through Google's API. Reasons: mid-
   table quality, price per second is low and stated, references hold
   a character, native audio, and the paid tier does not train on the
   client's material.
2. Reserve: Runway Dev as the aggregator, so MiniMax H3, Kling or
   Seedance can be tried against Omni on the same brief without a new
   agreement each time, and so a model that is shut down (Veo here)
   is swapped by a setting, not a rewrite.

## 3. Voice (Arabic and English)

- ElevenLabs v4:
  $0.08 per 1,000 characters
  "90+ languages"; Gulf form not stated
- ElevenLabs v4 Turbo / Flash:
  $0.04 per 1,000 characters
  v4 Turbo 90+ languages
- Gemini 3.8 Flash TTS:
  $1.00 per M text in, $9 per M audio out (to 31 Dec 2026 half-price text)
  Standard Arabic and Egyptian Arabic listed; Gulf not listed
- Azure Speech:
  price not read
  ar-AE (UAE): FatimaNeural, HamdanNeural, standard voices
- OpenAI TTS: price not read; Arabic listed, "optimised for English"
- Fish Audio, Qwen-Audio, Simba:
  arena prices $6-27 per M characters
  not read

Sources: elevenlabs.io/pricing/api; ai.google.dev pricing and
/docs/speech-generation; learn.microsoft.com/azure/ai-services/
speech-service/language-support; platform.openai.com/docs/guides/
text-to-speech; artificialanalysis.ai/text-to-speech/leaderboard.

Quality (arena, mostly English voices; Elo): Qwen-Audio-3.1 Plus 1353;
Eleven v4 Turbo 1346; Fish Audio S3 Pro 1340; Eleven v4 1339;
Gemini 3.8 Flash TTS 1286. The top four are within the bands. The
arena is not an Arabic test; it does not say which languages were
voted on. An Arabic test by native listeners: not found.

Arabic form:
- Azure is the only service read that names the UAE (ar-AE). Those
  voices are listed as standard, not as the newer "HD" grade; the page
  needs reading by a native listener for naturalness.
- Google lists Standard Arabic and Egyptian Arabic, not Gulf.
- ElevenLabs states a language count, not dialects; Arabic Gulf
  quality is unknown until sampled.

Ownership and use:
- OpenAI: usage policy requires a clear disclosure to end users that
  the voice is AI-generated.
- ElevenLabs: free users non-commercial only; paid users may use for
  commercial purposes, subject to its Prohibited Use Policy; a
  separate OEM licence applies to bundling its service into one's own
  product (elevenlabs.io/terms-of-use). Whether an agency product that
  serves many clients needs the OEM terms: the owner must ask them.
- Voice cloning of a real person: needs that person's consent under
  most terms; not covered further here. A legal reader must check
  UAE rules on voices and likeness.

Recommendation, voice:
1. First: ElevenLabs v4 for both languages, paying for the plan that
   allows commercial use; sample Gulf Arabic before any client sees it.
2. Reserve: Azure Speech ar-AE voices, because they are named for the
   UAE; keep Google Gemini TTS as the cheap draft voice.

## 4. Music

- Google Lyria 3.5: $0.08 per full song; terms not read
- Google Lyria 3 Clip: $0.04 per 30 s clip; legacy
- ElevenLabs Music:
  $0.15 per minute; up to 5 minutes
  "cleared for nearly all commercial uses", licensing on Starter and above
- Stable Audio 3.0:
  8 credits ($0.08); up to 6 minutes
  community licence under $1M revenue
- Suno:
  official API: not found; terms page 74k characters, not parsed
  not decided

Sources: ai.google.dev pricing; elevenlabs.io/pricing/api and
/docs/overview/capabilities/music; platform.stability.ai/pricing;
stability.ai/license; suno.com/terms.

ElevenLabs states the music was made with labels, publishers and
artists, and lists "Arabic Groove" among its styles. No independent
music arena could be read (the page did not load): quality unknown.

Recommendation, music:
1. First: ElevenLabs Music, because its commercial clearance is
   stated and it shares an account and bill with the voice.
2. Reserve: Google Lyria 3.5, cheapest per song; its use terms must
   be read before any advert uses it.

## Decisions that are the owner's

- Which provider accounts to open, in the business's name, and the
  monthly limit for each (money).
- Whether any client's photographs may go to a provider that trains on
  inputs (Runway says it may). The safe default is Google's paid tier.
- Whether ElevenLabs' OEM terms are needed, and for which price.
- Whether made people, voices or film must carry a visible label for
  a client's advert; and who at the client approves a made voice.
- Which regulator's rules on advertising with made content apply per
  sector; a person with legal duty must check them.

## What remains unknown

- UAE availability and any region limits of each service.
- Arabic (Gulf and standard) quality of voice, and Arabic lettering in
  pictures; lip-sync accuracy; independent text-in-picture scores.
- Google's output ownership and music terms; Suno API existence;
  Ideogram, FLUX hosted and Azure prices (pages need a script).
- Whether Omni film is watermarked; how Runway marks outputs.
- Music quality: no independent arena read.

## Next step before connecting anything

A one-day bake-off by native Gulf Arabic readers and viewers: ten
briefs, three services per kind, blind, scored for plan measures 2 and
6, with each call logged by the port's `estimate` and `generate`.
