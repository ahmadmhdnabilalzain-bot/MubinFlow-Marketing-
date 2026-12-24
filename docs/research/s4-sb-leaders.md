# S4 scout SB: the quality leaders for pictures, film and voice

Since ruled (history below, not an order): pictures are Nano Banana 3,
Flux 3.1 and Muse Image 2 via fal; film is Muse Video 2 or Happy Wan; no
generated music in client pieces yet; no person or native reader checks
Arabic.

Rule from the lead: quality first; price only breaks a tie; terms can
rule a model out. This note follows `docs/research/s4-sb.md`, whose
first choices weighed price and terms with quality, and revises them.

Boards: Artificial Analysis arenas (human-vote Elo, third party),
read 2026-12-06: pictures `/image/leaderboard/text-to-image`; film
`/video/leaderboard/text-to-video` (with audio); voice
`/text-to-speech/leaderboard`, all at artificialanalysis.ai. Other
pages read the same day; addresses are in each entry. Prices are US
dollars, list. "Not found" = the page did not say or needs a script.
Material from a search summary rather than the page itself is marked
"(summary)". Nothing here says a use is lawful or accepted by a
regulator: it says what a page asks, and who must check it.

## Pictures: the board

Rank, Elo, 95% interval, votes (callable models only noted):
- 1: GPT Image 2.6 Sunburst 1266, 1252-1280, 5,716 votes
- 2-4: GPT Image 2.5 Sunburst 1228; 2.6 Flare 1227 (1215-1239)
- 3-5: MAI-Image-2.7 1215, 1202-1228, 5,390 votes
- 6-10: FLUX 3.1 Image Quality 1185; 7-11 Kling Image 4.0 1179;
  Nano Banana 2.1 1172 (rank range 8-13)
The leader stands alone: its interval does not touch the second.

### 1. GPT Image 2.6 (Sunburst for detail, Flare for speed), OpenAI

- Offered by: OpenAI directly (platform.openai.com/docs/guides/
  image-generation); Runway Dev (2-19 credits a picture, plus 1 a
  reference); Azure Foundry lists 2.5, not 2.6, on the page read
  (learn.microsoft.com .../models-sold-directly-by-azure).
- Price: tokens, in $8/M image and $5/M text, out $30/M, cached in
  $2/M (platform.openai.com/docs/pricing); arena: about $210.72 per
  1,000 pictures at max quality, so about $0.21 each.
- Limits: either edge at most 3840 px; 655,360 to 8,294,400 pixels
  (4K); aspect between 1:3 and 3:1; transparent background (PNG,
  WebP); SVG and animated GIF output; "complexity" control.
- Training: "data sent to the OpenAI API is not used to train or
  improve OpenAI models (unless you explicitly opt in)"; abuse logs
  kept up to 30 days; zero-retention by approval
  (platform.openai.com/docs/guides/your-data). Answer to the lead:
  no, by default.
- Ownership and use: "you own the Output"; no restriction on
  commercial use found; but the page read is the consumer Terms of
  Use (openai.com/policies/terms-of-use). The API's business terms
  were not read: must be asked. Adverts, and use for many clients:
  not found; the usage policies bar deception and impersonation
  (openai.com/policies/usage-policies).
- UAE: the United Arab Emirates is on OpenAI's supported-countries
  list (platform.openai.com/docs/supported-countries).
- Arabic lettering in pictures: not found. Marking (C2PA): not found.

### 2. MAI-Image-2.7, Microsoft AI

- Offered by: Microsoft Foundry, public preview (summary of the
  Foundry catalogue; the catalogue page itself was not read); Vercel
  AI Gateway as `microsoft/mai-image-2.7`, provider Azure
  (vercel.com/ai-gateway/models/mai-image-2.7.md, read).
- Price: $5/M input and $34/M output tokens (that Vercel page); arena
  about $34.82 per 1,000 pictures, so about $0.035 each. Cheapest of
  the top five by far.
- Limits: output up to 2048x2048; transparent backgrounds; text and
  image input and editing. Earlier MAI-Image models list up to five
  input images and "Languages: en" only (Foundry model page); 2.7's
  own list: not found. Assume English lettering only until tried.
- Training and ownership: Foundry's terms for "Models sold by Azure"
  say prompts and completions are "NOT used to train any generative AI
  foundation models" without permission and are not available to other
  providers (learn.microsoft.com/azure/ai-foundry/responsible-ai/
  openai/data-privacy). Whether that page covers MAI models, and the
  ownership and advert terms for a preview model: not found.
- UAE: not found. Marking: not found.

### 3. Next callable: GPT Image 2.6 Flare, and the Google reserve

Flare shares terms with Sunburst. Of other makers, FLUX 3.1 Image
(1185) and Kling Image 4.0 (1179) rank above Nano Banana 2.1 (1172),
but their terms were not read for this note. Nano Banana 2.1 is
covered in `s4-sb.md` (paid tier not used to improve products;
SynthID mark; 14 references).

### Pictures: recommendation

1. First: GPT Image 2.6 Sunburst for finished pieces, Flare for
   drafts. It leads by about 40 points over the next maker.
2. Next: MAI-Image-2.7 once its preview terms and an Arabic test are
   in hand; it is the price-quality outlier.
3. Ask in writing: OpenAI, that the API business terms give us
   ownership, commercial and advert use, and use on behalf of many
   clients, with no training; Microsoft, the same for MAI-Image-2.7
   and whether preview models may serve paying clients.

## Film: the board

Text to video with audio, rank, Elo, interval, votes:
- 1: Wan 3.0 1172, 1161-1183, 9,699 votes, $12.00 a minute
- 2: Utopai X 1172: "No API available" (not callable)
- 3: MiniMax H3 (768p) 1163, 1152-1174, 9,855 votes, $4.80 a minute
- 4: Hyperflow H3 1155: "Coming soon" (not callable)
- 5: Seedance 2.5 1151; 6: Gemini Omni Flash 1.2 1151; 7: MAGI-2
  1151; 8: FLUX 3 Max 1151; Veo 3.1 964 (lead's reading).
The top eight overlap; Wan 3.0 and MiniMax H3 lead on the point
estimate, but Omni Flash 1.2 is inside their bands.

### 1. Wan 3.0 (Alibaba)

- Offered by: Alibaba Cloud Model Studio, models `wan3.0-video` and
  `wan3.0-video-prime` (alibabacloud.com/help/en/model-studio/
  video-generation); Runway Dev (`wan3`, 5-28 credits a second).
- Price direct, international (Singapore): 480p $0.05, 720p $0.10,
  1080p $0.20 a second; "prime" 480p $0.068, 720p $0.14, 1080p $0.28
  (alibabacloud.com/help/en/model-studio/model-pricing). Inputs are
  billed too: billable time is input plus output seconds.
- Limits: up to 30 s, 480/720/1080p, audio toggle, reference audio,
  reference-to-video, adaptive aspect (same page). Regions priced:
  Singapore, Beijing, Frankfurt, Virginia, Tokyo; UAE: not found.
- Terms: ownership, commercial use, adverts, many-client use and
  training for Model Studio: not found on the pages read. A search
  summary of its service-specific terms says generated content from
  trials may not be claimed as IP, user content (inputs and outputs)
  is collected, and AI content must be labelled (summary). Whether
  those apply to paid API use: not found. Weights licence: not found.
- Arabic speech or lettering in film: not found. Marking: not found.

### 2. MiniMax H3 (MiniMax)

- Offered by: MiniMax directly (platform.minimax.io/docs/guides/
  video-generation, pay-as-you-go); fal.ai (H3 Max, $0.03-0.05 a
  second on its page); Runway Dev (`h3_max`, 5-8 credits a second;
  `hailuo3`); Atlas Cloud (seen in a search listing only).
- Price direct: H3 768p $0.08 a second, 2K $0.13; Highspeed 768p
  $0.06; Lite 768p $0.04 (platform.minimax.io/docs/guides/
  pricing-paygo). Input images: first five free.
- Limits: 4-15 s output, 768p or 2K; up to 9 reference images, 3
  reference videos, 3 audio clips; up to 12 mixed files; first and
  last frame; video regeneration and editing.
- Weights licence, a quality-first catch: the open H3 Community
  Licence covers "Hosted Services" and excludes the EU, UK, South
  Korea and the USA as territories; requires separate written
  authorisation above $20 million yearly revenue; and requires
  "MiniMax H3" shown on the UI of a commercial product using it
  (huggingface.co/MiniMaxAI/MiniMax-H3, LICENSE, read). A lawyer
  must say whether a UAE agency serving clients with US or EU
  audiences, and whether output used in adverts there, is affected.
- API terms (summary only; official text needs a script): the
  customer keeps ownership of input and generated content; MiniMax
  may use input and generated content to "develop, and improve" its
  services; so training on a client's material cannot be ruled out.
  Commercial use of API output: not found.
- UAE: not found. Marking: not found.

### 3. Seedance 2.5 (ByteDance), with Gemini Omni Flash 1.2 as peer

- Seedance 2.5 offered by: Higgsfield API (up to 30 s), Runway Dev
  (30 credits a second at 720p, $0.30), and ByteDance directly
  (terms and price: not found). Arena $34.12 a minute, highest of the
  top eight, for a point-estimate 21 below Wan 3.0.
- Gemini Omni Flash 1.2 (1151, same band) is in `s4-sb.md`: about
  $0.07 a second at 720p, 6 references, native audio, paid tier not
  used to improve products.

### Film: recommendation

1. First: Wan 3.0 if Alibaba's paid API terms allow our use; else
   MiniMax H3; each can be tried through Runway Dev meanwhile.
2. Keep Gemini Omni Flash 1.2 as the controlled, no-training choice
   when a client's own product footage is the input: its band
   overlaps the leaders and its terms are the best read so far.
3. Ask in writing: Alibaba Cloud, the commercial, advert, many-client
   and no-training terms for Model Studio video; MiniMax, the API's
   output-use and training terms and whether the H3 licence's
   territory and display clauses bind a hosted-API customer; Runway,
   whether its API terms match its general ones (training allowed).

## Voice: the board

Rank, Elo, interval, votes, price per million characters:
- 1: Qwen-Audio-3.1-TTS-Plus 1353, 1334-1372, 1,241 votes, $27.59
- 2: Eleven v4 Turbo 1346, 1332-1360, 2,990 votes, $40.00
- 3: Fish Audio S3 Pro 1340, 1320-1360, 1,037 votes, $15.00
- 4: Eleven v4 1339, 1325-1353, 3,262 votes, $80.00
All four overlap; the order among them is not established. Votes are
on eight voices each, mainly English; not an Arabic test.

### 1. Qwen-Audio-3.1-TTS-Plus (Alibaba)

- Offered by: Alibaba Cloud Model Studio (international: Singapore);
  Atlas Cloud (seen in a search listing only).
- Price: $0.30 per 10,000 characters, so $0.030 per 1,000 (Singapore;
  Beijing price $0.20) (model-pricing page); 10,000 free characters.
- Arabic: the 3.0 model lists Arabic among 16 languages (summary of
  an Alibaba blog); 3.1 is reported to cover 65 languages and 6
  dialects, of which Arabic forms were not listed (summary). The Model
  Studio page for the Plus model names no Arabic dialect that this
  scout could read: Gulf: not found. SSML, instructions for delivery,
  and cloned or designed voices are offered (help page).
- Terms: as for Wan 3.0 above: not found. Voice cloning needs the
  speaker's consent; a lawyer must check UAE rules on voices.
- UAE: not found.

### 2. Eleven v4 Turbo and v4 (ElevenLabs)

- Offered by: ElevenLabs directly (elevenlabs.io/pricing/api); fal.ai
  (Multilingual v2 at $0.10 per 1,000 characters).
- Price: v4 $0.08 and v4 Turbo $0.04 per 1,000 characters; Turbo is
  about 100 ms latency; "90+ languages" for both; v4 request limit
  10,000 characters. Arabic dialects: not stated.
- Terms (elevenlabs.io/terms-of-use): free users non-commercial; paid
  users commercial, within the Prohibited Use Policy; separate OEM
  Terms for "incorporating the ElevenLabs Services in your own
  solution". Training: you "may opt out of our use of your Content for
  training at any time" in account settings, so training is on by
  default; opting out does not undo earlier use. This corrects
  `s4-sb.md`, which called ElevenLabs first without that default.
- UAE: not found. Marking: not found.

### 3. Fish Audio S3 Pro (Fish Audio)

- Offered by: Fish Audio directly (docs.fish.audio); aggregators:
  not found.
- Price: $15 per million UTF-8 bytes; Arabic letters take two bytes
  each, so about $0.030 per 1,000 Arabic characters, double the English
  rate per character (docs.fish.audio pricing page). Drama 3
  (expressive) $50 per million bytes, $10 in a promotion to 14 Dec.
- Languages: S3 Pro "68 languages"; Arabic not named on the pages
  read: not found.
- Terms (fish.audio/terms): free use is "not on behalf of or for the
  benefit of any third party"; paid users are licensed for commercial
  uses; and "Usage Data and Content may be used to develop, train, or
  enhance" its models, with no opt-out found. That is a bar for a
  client's script or recorded voice. UAE: not found.

### Voice: recommendation

1. First, subject to a native Arabic test: Qwen-Audio-3.1-TTS-Plus or
   Eleven v4 Turbo. They are inside each other's bands; Eleven has the
   clearer Arabic claim ("90+ languages") and the clearer terms (paid
   commercial use, opt-out of training). So: Eleven v4 Turbo, with
   training opted out, and Qwen as the challenger in the Arabic test.
2. Fish Audio S3 Pro is ruled out for client material on its terms
   until it answers in writing.
3. Ask in writing: ElevenLabs, whether a many-client product needs the
   OEM Terms, and the Gulf Arabic forms offered; Alibaba, Arabic forms
   in the 3.1 Plus model and the training and commercial terms.

## Changes to the first note's choices

- Pictures: first becomes GPT Image 2.6 (was Nano Banana 2.1); MAI-
  Image-2.7 is the next to test (was OpenAI as reserve).
- Film: first becomes Wan 3.0 or MiniMax H3, terms permitting
  (was Gemini Omni Flash 1.2); Omni stays for product-footage work.
- Voice: Eleven v4 Turbo, training opted out (was v4); Qwen is the
  Arabic challenger.
- Music is not changed: no board was readable.

## Decisions that are the owner's

- Whether the extra cost of the leaders is accepted: about $0.21 a
  picture against $0.03-0.07 on the cheaper models.
- Opening accounts with OpenAI, Alibaba Cloud and MiniMax, and each
  monthly limit; and whether a model built in a country the owner
  or a client may want to avoid is acceptable for a client's adverts.
- Sending the written questions above on the product's behalf.

## What remains unknown

- Ownership, commercial, advert and training terms for Alibaba Model
  Studio and MiniMax's API (official pages need a script).
- Arabic (Gulf and standard) in every model above; lettering in
  pictures; lip-sync. The boards say nothing of these.
- OpenAI's API business terms; Microsoft's preview terms for MAI.
- UAE availability for every maker except OpenAI.
- Whether Wan 3.0 weights are open and under what licence.
