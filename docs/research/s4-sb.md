# S4 scout SB: made pictures, film, voice and music

Since ruled (history below, not an order): pictures are Nano Banana 3,
Flux 3.1 and Muse Image 2 via fal; film is Muse Video 2 or Happy Wan; no
generated music in client pieces yet; no person or native reader checks
Arabic.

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

Plain fetch, one page a second per site; no sign-up, key or vendor
code. No sample was generated or heard, so quality is what the arenas
and vendors state. No independent test of Gulf Arabic, text inside
pictures or lip-sync was found. UAE availability: not found for any
service; try each account from the product's own region.

## 1. Pictures

Price lines name the source after the last semicolon.
- GPT Image 2.6 (OpenAI): in $8/M image tokens, out $30/M; about
  $210.72 per 1,000 pictures at max (arena); platform.openai.com/docs/
  pricing; artificialanalysis.ai/image/leaderboard/text-to-image
- MAI-Image-2.7: $34.82 per 1,000; same arena
- FLUX 3.1 Image (Black Forest Labs): $30 quality, $15 fast per 1,000
  (arena); hosted prices unreadable: not found
- Nano Banana 2.1 (Google): $0.067 per 1K picture, $0.151 per 4K;
  Nano Banana Pro $0.134 per 1K or 2K, $0.24 per 4K;
  ai.google.dev/gemini-api/docs/pricing
- Ideogram: price page needs a script: not found;
  ideogram.ai/features/api-pricing
- Stable Image Ultra: 8 credits = $0.08; platform.stability.ai/pricing
- Seedream 5.5: 2 credits ($0.02) per 1K picture via Runway;
  docs.dev.runwayml.com/guides/pricing

Quality, as the arena shows (Elo, human preference, text to picture,
Nov-Dec 2026): GPT Image 2.6 Sunburst 1266; GPT Image 2.5 1228;
MAI-Image-2.7 1215; FLUX 3.1 Quality 1185; Kling Image 4.0 1179;
Nano Banana 2.1 1172; Seedream 5.5 1133. The leader is about 80
points above the Google option, and costs about six times as much
per picture. Whether 80 points matters is plan measure 2's question.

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

Port: one HTTPS call per picture, a thin adapter per provider;
`estimate` from the prices above (token billing gives a range),
`generate` returns the file and the billed cost.

Recommendation, pictures: first Google Nano Banana 2.1 (mid-table
quality, a fraction of the price, 14 references, SynthID mark, paid
tier not trained on); reserve OpenAI GPT Image 2.6 for hero pieces
(arena leader, about six times the price; you own the output).

## 2. Film

Price lines: arena = artificialanalysis.ai/video/leaderboard.
- Gemini Omni Flash 1.2 (Google): about $0.07 a second at 720p
  ($0.023 at 360p, $0.104 at 1080p, $0.209 at 4K); 3-15 s, native
  audio; ai.google.dev/gemini-api/docs/pricing, /docs/omni
- Veo 3.1: Google API shut down 22 Oct 2026 (/docs/video); Runway
  still lists it at 20-40 credits a second
- Per minute (arena): Wan 3.0 $12.00; MiniMax H3 768p $4.80;
  Seedance 2.5 $34.12; Kling 4.0 $12.60; FLUX 3 Max $8.70; HeyGen
  Video 1 $2.40. Runway gen4.5: 12 credits a second ($0.12);
  MiniMax H3 10, Seedance 2.5 30 credits a second at 720p
- Runway Dev (docs.dev.runwayml.com/guides/pricing): one interface
  to Kling, Seedance, Veo, Hailuo, Wan, Grok Imagine and Gemini Omni;
  $0.01 a credit; the response reports the model and realised cost,
  so one adapter fits `estimate` and `generate` for about a dozen
  models.

Quality, text to video with audio (arena Elo): Wan 3.0 1172; Utopai X
1172 (no API); MiniMax H3 1163; Seedance 2.5 1151; Gemini Omni Flash
1.2 1151; FLUX 3 Max 1151; Kling 4.0 1144. The top eight sit within
about 25 points, inside the 95% bands (about +/-12), so the arena
does not separate them. Image to video: Seedance 2.5 1162; MAGI-2
1162; Kling 4.0 1138; MiniMax H3 1136.

Control and limits:
- Google Omni: up to 6 reference images to hold characters and
  objects; first-frame image; 3 to 15 s; reference video up to 3 s
  (/docs/omni). Video editing of uploads is not in all regions. Mark
  on film: not found. A 30 s advert is joined from 15 s shots, held
  by references.
- Runway: reference images free on the Seedance and Gemini routes;
  start frames cost 1-2 credits.
- Lip-sync: the arena scores audio-and-film as a whole; a separate
  test: not found. HeyGen Video 1's avatar terms were not read.

Ownership: Runway as above. Google and others: ownership of film not
found on pages read.

Recommendation, film: first Gemini Omni Flash 1.2 (low stated price,
references hold a character, native audio, paid tier not trained on).
Reserve: fal.ai if it confirms agency use in writing (section 5),
else Runway Dev; Runway is the third route.

## 3. Voice (Arabic and English)

- ElevenLabs v4: $0.08 per 1,000 characters; v4 Turbo / Flash $0.04;
  "90+ languages"; Gulf form not stated
- Gemini 3.8 Flash TTS: $1.00 per M text in, $9 per M audio out (text
  half price to 31 Dec 2026); Standard and Egyptian Arabic, not Gulf
- Azure Speech: price not read; ar-AE voices FatimaNeural, HamdanNeural
  (standard grade)
- OpenAI TTS: price not read; Arabic listed, "optimised for English"
- Fish Audio, Qwen-Audio, Simba: arena $6-27 per M characters; Arabic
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

Arabic form: Azure is the only service read that names the UAE; its
voices are "standard", so a native listener must judge them. Google
lists Standard and Egyptian Arabic. ElevenLabs gives a language
count, not dialects.

Ownership and use:
- OpenAI: usage policy requires a clear disclosure to end users that
  the voice is AI-generated.
- ElevenLabs: free users non-commercial only; paid users may use for
  commercial purposes, subject to its Prohibited Use Policy; a
  separate OEM licence applies to bundling its service into one's own
  product (elevenlabs.io/terms-of-use). Whether an agency product that
  serves many clients needs the OEM terms: the owner must ask them.
- Cloning a real person's voice needs that person's consent; a legal
  reader must check UAE rules on voices and likeness.

Recommendation, voice: first ElevenLabs v4 on a commercial plan,
sampled in Gulf Arabic before any client sees it; reserve Azure ar-AE
voices; Google Gemini TTS as the cheap draft voice.

## 4. Music

- Google Lyria 3.5: $0.08 per full song, terms not read; Lyria 3
  Clip $0.04 per 30 s (legacy)
- ElevenLabs Music: $0.15 a minute, up to 5 minutes; "cleared for
  nearly all commercial uses", licensing on Starter and above
- Stable Audio 3.0: 8 credits ($0.08), up to 6 minutes; community
  licence under $1M revenue
- Suno: official API not found; terms (suno.com/terms) not parsed

Sources: ai.google.dev pricing; elevenlabs.io/pricing/api and
/docs/overview/capabilities/music; platform.stability.ai/pricing;
stability.ai/license; suno.com/terms.

ElevenLabs states the music was made with labels, publishers and
artists, and lists "Arabic Groove" among its styles. No independent
music arena could be read (the page did not load): quality unknown.

Recommendation, music: first ElevenLabs Music (commercial clearance
stated, one bill with the voice); reserve Google Lyria 3.5 once its
use terms are read.

## 5. Services the owner already uses, and two more aggregators

All read 2026-12-06. "Not found" = the page did not say.

Higgsfield (higgsfield.ai/api, /terms):
- Developer interface: yes, "Official Higgsfield API Platform"; keys,
  dashboard, billing and pricing pages. Terms s.11 cover "API, MCP,
  CLI or any programmatic means".
- Reaches: Seedance 2.5 (up to 30 s), MAGI-2 (from $0.080 a second),
  Seedream 5.0 Pro ($0.054 a picture), Kling Image 4.0 ($0.063),
  Ideogram 4.0, its own Soul 2 ($0.003). Voice and music: not found.
- Commercial use: s.4.4 "does not restrict your commercial use of
  Outputs" and you "may transfer or sublicense your rights in Outputs
  to your clients". Adverts: not named.
- Training: s.4.4 says Content, Inputs and Outputs "may be used by
  Company to train" its models; enterprise-agreement customers are
  excluded, so there it does not train (s.1.3).
- Marking: s.6.4, it "may embed" C2PA watermarks; no promise.
- Software for clients: s.11.12 makes the key holder "solely
  responsible" for any agent or automation, and treats its actions
  as the holder's; s.11.5 makes the holder answerable for End Users.
  So the Developer terms expect applications. Whether a consumer
  subscription's allowance may be spent through the API: not found;
  the API has its own billing page. Assume a separate developer
  account is needed, and ask in writing.

OpenArt (openart.ai/terms; its developer page needs a script):
- Developer interface: not found by fetch. The owner's MCP connector
  exists; whether that counts as an "official app" is not stated.
- Commercial use: s.4.1, "Plus" plan and above only; no claim of
  ownership. Marking: s.4.5, a visible watermark on free-plan output
  that may not be removed.
- Software: s.4.4 says "Do not access our generation service except
  through openart.ai or our official app ... No automated access,
  bots, or scripts". So a consumer subscription may not be driven by
  the product's software. Training, many-client use: not found.
- Not a route for the product without a written developer agreement.

Hugging Face Inference Providers (huggingface.co/docs/
inference-providers):
- Interface: yes, one token, OpenAI-style and REST; routed to
  providers (fal and others) "at the provider's price with no
  markup". Free users buy credits; PRO gets $2 a month of credits.
- Reaches: whatever open models providers serve; which film, voice or
  music models exist: not found on the pages read. Top proprietary
  models are mostly absent.
- Terms: each provider's own terms also apply; HF's own terms on
  training and many-client use for this service: not found. Marking:
  not found.

fal.ai (fal.ai/pricing, /terms):
- Interface: yes, pay-as-you-go model APIs, and a "Customer Solution"
  with "End Users" defined in the terms.
- Reaches: Kling v3 Pro $0.14 a second; MiniMax H3 Max $0.03 a second;
  Seedance 2 by token; ElevenLabs TTS Multilingual v2 $0.10 per 1,000
  characters (against $0.08 direct); music: not found.
- Terms s.6: you own your Input; fal may use anonymised "Usage Data"
  to "develop ... AI models"; training on Input or Output: not found.
  Ownership of Output: not found. Marking: not found.
- Clause (xii) bars you to "resell ... or use the Services on a
  timesharing, service bureau, or similar arrangement ... or to
  provide the Services for the benefit of any third party". Read
  plainly, that conflicts with generating for clients. A lawyer must
  read it with the End User wording; ask fal in writing.

Replicate (replicate.com/pricing, /terms):
- Interface: yes. Its price page looks dated (Wan 2.1 at $0.09 a
  second; Flux dev $0.04 a picture); current prices: not found.
- Terms s.5.1: Replicate assigns its rights in Output, "including
  your use of Output for commercial purposes such as sale or
  publication", subject to each model's own terms. s.5.2 licenses it
  to use your data to provide Output and to train your own derivative
  models and create "Resultant Data" (not read). Many-client use:
  no bar found. Marking: not found.

Does any beat Runway on terms? Runway's terms (not its API terms,
which were not read) let it use Inputs and Outputs to train its
models; Higgsfield says the same outside enterprise agreements. fal
and Replicate say nothing of that kind, but fal's service-bureau
clause may be the larger problem for an agency. Price: fal MiniMax H3
Max is $0.03 a second against $0.08 on Runway; Kling v3 Pro is $0.14
against $0.12. So fal is cheaper on some, not all. Decision: first,
Google; reserve, fal.ai if it confirms agency use in writing, else
Runway under an enterprise-style no-training agreement, or Replicate.
Higgsfield and OpenArt stay with the owner's own creative work.

## Decisions that are the owner's

- Which provider accounts to open, in the business's name, and the
  monthly limit for each (money).
- Whether any client's photographs may go to a provider that trains on
  inputs (Runway and Higgsfield say they may). Default: Google paid.
- Whether to ask fal.ai, Higgsfield and Runway in writing about agency
  use and no-training terms before any is the reserve.
- Whether ElevenLabs' OEM terms are needed, and for which price.
- Whether made people, voices or film must carry a visible label for
  a client's advert; and who at the client approves a made voice.
- Which regulator's rules on advertising with made content apply per
  sector; a person with legal duty must check them.

## What remains unknown

- UAE availability; Gulf Arabic quality of voice and of lettering in
  pictures; lip-sync accuracy; independent text-in-picture scores.
- Google output ownership and music terms; Suno API; Ideogram, FLUX
  hosted and Azure prices; Runway's API terms; OpenArt's API; Hugging
  Face film, voice and music models; marking on Omni, Runway, fal.
- Music quality: no independent arena could be read.

## Next step

A one-day blind bake-off by native Gulf Arabic readers: ten briefs,
three services per kind, scored for plan measures 2 and 6.
