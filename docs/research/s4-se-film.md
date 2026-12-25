# S4 scout SE: film at a studio trailer's level (rankings, gap, limits)

Since ruled (history below, not an order): films use Muse Video 2 or
Happy Wan only, with no generation upscaler and nothing past 1080p;
pictures are Nano Banana 3, Flux 3.1 and Muse Image 2 via fal; no
generated music in client pieces yet; no native reader checks Arabic.

Read on 2026-12-06 from public pages; every address is given. Prices
are US dollars, list prices that day, unless another currency is
named. "Not found" means the page did not say or could not be read;
nothing is guessed. Nothing here says a service or a use is lawful,
certified or accepted by any regulator: it says what a page states
and who must check it. Companion note: `s4-se-pipeline.md`.

## Short answer

- The first ranking is a fair picture of one arena. A second
  arena (LMArena) agrees on the group of leaders and differs on
  its order, sharply in image to film, the mode a shot-by-shot
  pipeline uses most.
- OpenAI shut Sora down (24 Mar 2026). Runway, Luma and Pika sit
  well below the group on LMArena. Midjourney and Adobe film are
  on neither arena.
- No source shows a service making a studio-level trailer from
  one request. Released made films used many takes, a human edit,
  enlargement and sound work.
- No studio licence to a service others may use commercially was
  found; the one that existed (Disney, OpenAI) ended with Sora.

## 1. The rankings

### 1.1 What was read

- Artificial Analysis (AA), blind human votes, 39 models:
  artificialanalysis.ai/video/leaderboard/text-to-video and
  .../image-to-video; method: .../video/methodology.
- LMArena (arena.ai), blind votes, published 2026-11-30. Its page
  refused the fetch (Cloudflare), so it was read from its public
  dataset (CC BY 4.0): huggingface.co/datasets/lmarena-ai/
  leaderboard-dataset, configs text_to_video, image_to_video.

### 1.2 Where they agree and differ (text to film, Elo)

| Model | AA (rank, Elo) | LMArena (rank, Elo) |
|---|---|---|
| Wan 3.0 | 1, 1172 | 8, 1476 |
| MiniMax H3 | 3, 1163 | 11, 1456 |
| Seedance 2.5 | 5, 1151 | 6, 1487 |
| Gemini Omni Flash 1.2 | 6, 1151 | 1, 1541 |
| FLUX 3 (Max / Video) | 8, 1151 | 12, 1456 |
| Kling 4.0 | 11, 1144 | 4, 1505 |
| MAGI-2 | 7, 1151 | not listed |
| Sora 2 Pro | not listed | 14, 1368 |
| Runway Gen-4.5 | not listed | 30, 1224 |
| Luma Ray3 | not listed | 34, 1206 |
| Pika (AA: H3 Flex; LMA: 2.2) | 18, 1121 | 50, 1009 |
| Veo 3.1 | 30, 964 | 15, 1364 |

Image to film, the same two arenas:

| Model | AA (rank, Elo) | LMArena (rank, Elo) |
|---|---|---|
| Gemini Omni Flash 1.2 | 19, 1086 | 1, 1510 |
| Kling 4.0 | 6, 1138 | 2, 1498 |
| MiniMax H3 | 7, 1136 | 3, 1495 |
| Seedance 2.5 | 1, 1162 | 4, 1495 |
| Wan 3.0 | 16, 1113 | 6, 1483 |
| MAGI-2 | 2, 1162 | not listed |

Reading it:
- Both arenas put the same six in one group. Inside it the gaps
  are small. AA's own bands are about plus or minus 12 on 1150-
  1172; the top eight are not separated.
- The order differs a great deal. Omni Flash is first on LMArena
  in both modes yet 19th of 40 on AA image to film. Wan 3.0 is
  first on AA text to film but has only 3,057 votes on LMArena
  (Omni 1.2 has 32,626).
- Different vote pools, prompts, caps on clip length and scales
  (AA anchors Kling 3.0 at 1000; LMArena uses Bradley-Terry). The
  Elo numbers cannot be compared across arenas; ranks can only be
  compared loosely.
- Neither arena tests Arabic, a kept character across sixty shots,
  a kept product, lettering, or delivery at cinema size. They are
  preference votes on short clips. Plan measure 2 (blind test on
  our briefs, native Gulf readers) stays the way to choose.
- Listed with "No API available" or "Coming soon" on AA, so not
  routes: Utopai X, Hyperflow H3, MAGI-2 Preview.

### 1.3 Makers the first ranking does not show

- OpenAI Sora: LMArena Sora 2 Pro rank 14 (1368). Product ended:
  Bloomberg, 24 Mar 2026; thenextweb.com/news/critterz-misses-
  cannes-openai-sora-shutdown (app dark 26 Apr, API due 24 Sep).
- Runway: Gen-4.5 rank 30 on LMArena (1224); Gen-4 Turbo 1054 in
  image to film. Not seen in AA's top 39. It also resells others.
- Luma: Ray3 rank 34 (1206), Ray2 1066. Not on AA's list read.
- Pika: AA lists Pika H3 Flex 18th (1121, $2.10 a minute);
  LMArena lists Pika 2.2 last of 50 (1009).
- Midjourney film and Adobe Firefly film: on neither arena. Not
  found.
- Grok Imagine 1.5: LMArena text to film rank 5 (1487); AA 20th.
- Meta Muse Video: LMArena rank 9 (1458); no API found.

The first six by both arenas: Gemini Omni Flash 1.2, Kling 4.0,
Seedance 2.5, Wan 3.0, MiniMax H3, FLUX 3 (Video; Max on AA). MAGI-2
is high on AA only; its specification was not read.

## 2. The six, side by side

Sources: Google ai.google.dev/gemini-api/docs/omni and /pricing;
Alibaba alibabacloud.com/blog/wan3-0-30-second-ai-video-generation-
from-any-input_603452; BytePlus byteplus.com/en/blog/dreamina-
seedance2-5 and technode.com/2026/11/17/bytedance-opens-seedance-2-
5s-4k-video-generation-api-to-developers/; Kling kling.ai/blog/
kling-4-vs-3; MiniMax help.aliyun.com/en/model-studio/minimax-h3
(+ a spec sheet reached by search; mirrors only); BFL bfl.ai/models/
flux-3-video and bfl.ai/pricing; AA price per minute / 60.
"Vendor" = the maker's own claim; "mirror" = a third party restating.

Omni Flash 1.2 (Google)
- Size: native 720p; 1080p and 4K "upscaled" (Google's word).
- Longest: 15 s; extension to 30 s in all.
- Holds a character: up to 6 reference images.
- First and last frame: yes, 3-10 s.
- Several shots in one request: by timed prompt "[0-5s] ...".
- Speech: native audio; English the only language evaluated.
- Price a second: 0.07 (720p), 0.104 (1080p), 0.209 (4K).

Wan 3.0 (Alibaba)
- Size: 480p, 720p, 1080p; a 4K claim in one mirror only.
- Longest: 30 s. First frame yes.
- Holds a character: reference to film; gateway says 10 images
  and 5 videos.
- Several shots: one mirror says up to 6; not confirmed.
- Speech: audio in the same pass; lip accuracy not found.
- Price a second: 0.05 (480p), 0.10 (720p), 0.20 (1080p).

Seedance 2.5 (ByteDance)
- Size: 480p-1080p disputed; a 4K API opened 17 Nov, 10-bit,
  with a low-size draft step; about RMB 6.03 a second at 4K.
- Longest: 30 s (a 180 s beta mode is reported).
- Holds a character: up to 50 references (vendor).
- First/last frame, several shots, lip accuracy: not found.
- Price a second: 0.57 (AA, 1080p where offered).

MiniMax H3
- Size: 768p; 2K by a second regeneration pass.
- Longest: 15 s (4-15). First and last frame yes.
- Holds a character: up to 9 images (video, audio: mirror only).
- Speech: stereo, 11 languages. Several shots: not found.
- Price a second: 0.08 (768p), 0.13 (2K).

Kling 4.0
- Size: 720p, 1080p, 4K, 10-bit. Longest: 30 s.
- Holds a character: 10 images and 7 subjects, 15 assets in all.
- First/last frame yes; up to 10 keyframes; multi-shot since 3.0.
- Speech: stereo; lip sync claimed; 9+ languages (vendor).
- Price a second: 0.21 (AA); its API price: not found.

FLUX 3 Video (Black Forest Labs)
- Size: 720p up to 4K ("up to 8 MP"). Longest: 20 s.
- Holds a character: not found; start, end and many keyframes.
- Several shots: "multiple scenes and camera angles" (vendor).
- Speech: "strong lipsync" (vendor); not tested.
- Price a second: 0.15 HD, 0.24 FHD, 0.28 2K, 0.41 4K; draft
  (HD only) 0.06.
Camera direction is by prompt in all six; none is a rig.

Notes: Seedance 2.5's native size is disputed across sources (one
tracker: "720p only" on ModelArk; BytePlus later spoke of 1080p, then
a 4K API). Omni's 1080p and 4K are upscaled by Google's own words, so
native detail is 720p. Kling's 4.0 API price and Wan's multi-shot
claim: not confirmed. No independent test of lip-sync was found: the
arenas score picture and sound as a whole. Arabic speech: Omni docs
say English "fully supported", others "not evaluated"; Arabic is not
named for MiniMax, Kling or FLUX in what was read.

## 3. What a studio trailer has that these do not

### 3.1 The delivery standard (from sources)

- A cinema package (DCP) is delivered in a DCI container: 4K flat
  3996 x 2160, 4K scope 4096 x 1716; 2K flat 1998 x 1080, 2K scope
  2048 x 858; frame rates 24, 25 or 30 in the SMPTE form; Dolby
  Atmos and high frame rate need the SMPTE form. Source: Netflix
  Backlot, backlothelp.netflix.com/hc/en-us/articles/
  4417542010387 (a streamer's own spec, not a studio trailer's).
- A US trailer needs rating-body approval for where it plays; the
  tag shows five seconds. Source: MPA Advertising Handbook 2025,
  filmratings.com/wp-content/uploads/2025/08/MPA-Advertising-
  Handbook-2025.pdf, section 3D.
- A studio trailer house's own spec and grade standard: not found.

### 3.2 What the trade says of made film against it

Makers and press, not opinion:
- "Character consistency and environmental consistency was the
  trick, and the hard part ... is how do you make all of these
  shots match." The showrunner of a streamed series, in a vendor
  customer story: runwayml.com/customers/how-house-of-david-used-
  runway-to-become-amazons-latest-hit-series.
- The same maker: the tools "work well when combined with
  traditional tools"; he combined image generators, up-res tools
  and video generators, "10 to 15 core tools" (thewrap.com/house-
  of-david-season-2-showrunner-pro-ai-shots/).
- A researcher's account of a festival short: Google's own team
  had to build new abilities (personalised video, motion matching,
  blending with live action) because the model alone could not
  give the director control: blog.google/technology/google-
  deepmind/ancestra-behind-the-scenes/.
- On a feature made in two weeks: viewers praised consistency of
  characters and places and criticised "artificial look, choppy
  editing, weak story and lack of emotional depth": notebookcheck.
  net (First 95-minute AI movie ...); a reviewer: "Hollywood can
  stop worrying, for now": techradar.com (16 Jun 2026).
- Google's own limits list for Omni: no audio input, no voice
  editing, certain recognisable people not supported, text on
  screen must be spelled out in the prompt.

### 3.3 Named weaknesses and the evidence for each

- Same person across sixty shots: the maker quote above; Kling
  4.0's "15 references" not tested outside demos (press). Maker.
- Faces and hands under scrutiny: blog guides only (2 of 7 hand
  clips usable; invented features when a face is part hidden).
  Weak evidence.
- Many characters acting together: not found in a source of
  weight.
- Exact action: Kalshi's maker needed 300-400 generations for 15
  usable clips (npr.org; businessinsider.nl, read in a search
  summary only). Maker.
- Fine text: Omni docs say spell it out; no test found. Vendor.
- Sound: Omni takes no audio input; music and mix were separate
  work in every case read.
- Cinema size: most are native 720p-1080p; 4K tiers (Kling, FLUX,
  Seedance) have no independent judgement. No test found.

Mine, flagged: a trailer of sixty shots with named characters is the
combination no source shows; each weakness is reported alone.

## 4. What may not be made

The owner's rule (4as) stands: a known character, a studio's
property or a real person's face or voice is never made without the
right to it. What the services say:

- Google (Omni): the use policy bars violating "rights of others,
  including ... intellectual property" and impersonating a person
  without disclosure (policies.google.com/terms/generative-ai/
  use-policy). Docs: uploads of "certain recognizable people"
  unsupported; safety filters; SynthID mark on all film.
- BFL (FLUX 3): usage policy bars unlawful use of a real person's
  "name, image, voice and/or likeness" and infringing output; you
  warrant consent for any likeness you upload; output "may not be
  unique"; indemnity on enterprise agreements
  (bfl.ai/legal/usage-policy, revised 4 Aug 2026).
- ByteDance (Seedance): Disney and Paramount sent cease-and-desist
  letters over Seedance 2.0 in Feb 2026 and the MPA demanded it
  stop; ByteDance pledged safeguards and was reported to have
  suspended uploads of real people's images (au.variety.com;
  nbcnews.com). The 2.5 rules: not found. BytePlus says its API is
  not available in the United States.
- MiniMax (H3): Disney, Universal and Warner Bros. Discovery sued
  over Hailuo (Sept 2025); a US court declined to dismiss
  (Bloomberg Law headline; one outlet dates it 23 May 2026). Its
  own terms: not read.
- Alibaba (Wan 3.0): face and identity reference is a headline
  feature; any limit on whose face: not found.
- Kling: terms updated 21 Apr 2026 (kling.ai/docs/user-policy),
  not parsed; secondary sources say real people and protected
  characters are blocked. Weak.

Licences a studio has given: the only one found was Disney with
OpenAI for Sora: three years, $1 bn, over 200 characters from
Disney, Marvel, Pixar and Star Wars, no talent likeness or voice
(openai.com/index/disney-sora-agreement/). It was wound down in
March 2026 with Sora (hollywoodreporter.com; petapixel.com). So
none exists today for others' commercial use among services read.
"Not found" is not "none": ask each in writing.

Voice and face of a real person need that person's consent; a legal
reader must check UAE rules.

Risk to the product, mine: a model or maker named in a studio suit
(MiniMax) or a cease-and-desist (Seedance) can be pulled or
restricted; a model can vanish (Sora). Every call must record
provider, model and version (4ar), and no route should be the only
one.

## 5. Ranked recommendation for the film unit

1. Choose by blind test on our briefs, in both modes: the arenas
   disagree.
2. Candidates, by terms and evidence: Gemini Omni Flash 1.2 (paid
   tier not trained on, SynthID, references, timed multi-shot;
   native 720p); FLUX 3 Video (direct API, native to 4K, $0.06
   draft tier, enterprise indemnity); Wan 3.0 or Kling 4.0 once
   their terms are read. Seedance 2.5 and MiniMax H3 only after
   written terms and a view on the suits.
3. Never promise a "Hollywood trailer". Promise a short, original,
   stylised film, finished by a person.

## Decisions that are the owner's

- Which film provider accounts to open and the monthly limit each.
- Whether a route with a pending studio suit or letter may be used.
- Whether any client's material may go to a provider that trains
  on inputs.
- A written query to each provider on agency use and likeness.

## What remains unknown

- UAE availability; Arabic speech and lettering in film models.
- A cinema-screen test of 720p-to-4K enlarged film.
- Independent lip-sync tests; MAGI-2's specification; Kling 4.0's
  API price; Seedance 2.5's true native size; Wan's multi-shot.
- A studio trailer house's own delivery spec.
