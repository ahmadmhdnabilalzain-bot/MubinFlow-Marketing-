# Routing refresh: best route per job, by price and quality (MR1)

Dated 2026-12-11. Desk work from files already in this repository; no
new page was read, nothing was generated, no key was used (`LEDGER.md`
4cy, 4cn). Every figure names its file. A gap stays "not found". Rule
of choice is `LEDGER.md` 4db: the best model for the job, then the
cheapest route to that same model. No draft, Flash, Lite, Mini or 480p
route is offered for client work. No 4K unless the client asks in
writing (4dc). Topaz is out (4do).

## Jobs and the price unit

The jobs are the kinds in `model-families.md`. "Voice" here means
changing or dubbing a voice that already exists; "speech" means
voice-over made from text.

Credits to dollars. Plan page read 2026-12-11
(`higgsfield/credits-at-defaults.md`): Plus USD 49 for 1,000 credits
a month (0.049); Ultra USD 129 for 3,000 (0.043). Starter not
re-read. Dollar columns below use 0.043 to 0.049. The earlier
reading (Starter 0.070, Plus 0.0375, Ultra 0.030, billed yearly) is
superseded 2026-12-11.

## Summary: one route per job

| Job | Model (4db) | Route | Price, stated unit |
|---|---|---|---|
| Picture | GPT Image 2.6 Sunburst | Higgsfield | 2 credits (2K, high) |
| Edit | GPT Image 2.6 Sunburst | Higgsfield | same as picture |
| Film from words | Wan 3.0 (standard) | fal.ai, test first | 0.20 a s, 1080p |
| Film from a still | Seedance 2.5 | Higgsfield API | 0.118 a s (to test) |
| Speech | Eleven v4 | ElevenLabs direct | 0.08 per 1,000 chars |
| Upscale (on request) | SeedVR2 | fal.ai | 0.001 per MP |
| Lip-sync | Sync sync-3 | Higgsfield `sync_so` | credits not found |
| Voice | ElevenLabs dub, changer | ElevenLabs direct | 0.12 a min changer |

Detail, evidence and limits for each job follow.

## 1. Picture

Best quality: GPT Image 2.6 Sunburst, quality max. Alone at the top of
text to image: 1266 (1253-1279) against Nano Banana 3 at 1212
(1198-1226) (`best-tools.md` section 1, Artificial Analysis, 2026-12-10).

| Route | Price | Source |
|---|---|---|
| Higgsfield | 2 credits at 2K, high: USD 0.09 to 0.10 | credits-at-defaults |
| OpenAI direct | tokens: 8 in, 30 out per million | picture-gpt-image |
| fal.ai | same token rates as OpenAI | fal-gaps, 2026-12-11 |

- OpenAI's dollars per picture at a stated size: not found. One point
  seen (824 tokens, about 0.0247) has no captured setting; the arena
  figure is about 0.21 at max (`best-tools.md`, 2026-12-06).
- The credit figure is at quality high; the pack uses max. The host
  estimate for max decides (`model-families.md`).
- Limits: Higgsfield's public API list does not name it on the page
  read (`model-families.md` [S26]); the connector route is the one held.
- Recommended: Higgsfield. No route is cheaper at the same model, and
  it is the route already held. Not a price win, a no-loss.

## 2. Edit

Best quality: GPT Image 2.6 Sunburst, tied first on the editing board
(1211; MAI-Image-2.7 1217, overlapping; `best-tools.md` 1c).

- Same routes and prices as section 1. Markup edits cost the same token
  rates (`picture-gpt-image-2-6.md`).
- Exceptions kept from the host (`model-families.md`): a real photo
  that must leave all else unchanged, and a character sheet, go to
  Seedream 5.5 (editing board 1157, rank 11).
- Seedream 5.5 prices: Higgsfield 1.5 credits at 2K (USD 0.065 to
  0.074); BytePlus 0.035 at 2K plus 0.008 an input image; fal 0.0525
  at 2K (`picture-seedream-5-5.md`, `fal-gaps.md`, 2026-12-11).
- Nano Banana 3 (hard mask, the fall-back): Higgsfield 1.25 credits;
  Google 0.0504 at 2K; fal about 17.6 percent dearer than Google
  (`picture-nano-banana-3.md`, `fal-gaps.md`).
- Recommended: Higgsfield, GPT Image 2.6 Sunburst. Where an edit can be
  masked and composited, that outranks any model (`best-tools.md` 1c).

## 3. Film from words

Best quality: Wan 3.0, text to video, 1171 (1160-1182) with audio;
Seedance 2.5 1150 (1139-1161) (`best-tools.md` section 3, 2026-12-10).
Agnes Video 3.0 Preview and Utopai X rank above and are not reachable.

| Route | Price a second | Source |
|---|---|---|
| Alibaba direct, wan3.0-video | 0.05, 0.10, 0.20 a s | video-alibaba |
| Alibaba direct, Prime | 0.068, 0.14, 0.28 | video-alibaba |
| fal.ai `alibaba/wan-3.0` | 0.05, 0.10, 0.20, same as direct | fal-gaps |
| fal.ai `alibaba/wan-3.0-prime` | 0.068, 0.14, 0.28 | fal-gaps |
| Higgsfield Prime | 37.5 credits, 5 s, 1080p: USD 1.61 to 1.84 | credits |
| Higgsfield plain Wan 3.0 | credits not found; "from 0.038" | video-wan |

- 5 s at 1080p: USD 1.00 standard, 1.40 Prime on the maker and on fal.
  The 4db model is the standard row (the board names "Wan 3.0").
- Higgsfield's "from 0.038" is below every maker figure and is
  unexplained (`video-alibaba.md`). Treat it as unproven.
- Limits: the maker page calls Wan 3.0 "in preview" and Prime may run on
  the standard model under load (`served_model` shows which). Maker
  and key must sit in one region. 2 to 30 s, 1080p default, no 2.39:1.
  No prompt guide for Wan 3.0 is read in the pack, no Arabic note, and
  the maker says the same seed is not perfectly repeatable.
- Recommended: fal.ai standard Wan 3.0 at 1080p, after one proof clip.
  It matches the maker's price, needs no Alibaba account or region
  matching, and Higgsfield's cheapest read is the dearer Prime tier.
  Until the proof passes, Seedance 2.5 from words on Higgsfield is the
  fall-back (`best-tools.md` 3j).

## 4. Film from a still

Best quality: Seedance 2.5, image to video, 1160 (1147-1173), tied
with MAGI-2 at 1162; last frame, 30 images, sound in one pass
(`best-tools.md` 3a).

| Route | Price | Source |
|---|---|---|
| Higgsfield app | 80 credits, 5 s, 1080p: USD 3.44 to 3.92 | credits |
| Higgsfield API | from 0.118 a s (5 s about 0.59) | video-seedance |
| fal.ai 2.5 | 0.2205, 0.4730, 1.164, 1.840 (480p, 720p, 1080p, 4K) | fal |
| BytePlus direct | not found (page loads figures by script) | fal-gaps |

- 5 s at 1080p: fal USD 5.82; Higgsfield API about 0.59; app 3.44 to
  3.92. The API figure is ten times below fal and below fal's 480p row.
  No file says which resolution "from 0.118" is. It may be a
  lowest-tier figure (judgment). Not proven.
- `credits-at-defaults.md` already advises the API route where called.
- Limits: the API page says up to 1080p while the app says 4K: the
  pages disagree, 4K is unproven and not set (4dc). Not offered in the
  US; UAE availability is not confirmed (`model-families.md`).
- Recommended: Higgsfield, API route where our code calls it, else the
  connector. Before the first client use, take the host estimate for
  the exact 1080p request and log it against the 0.118 figure.

## 5. Speech (voice-over)

Best quality: Eleven v4 (not Turbo). Top four overlap on the board:
Qwen-Audio-3.1-TTS-Plus 1355, Eleven v4 Turbo 1347, Eleven v4 1341,
Fish Audio S3 Pro 1337 (`best-tools-2.md` section 4, 2026-12-10). No
board tests Arabic.

| Route | Price | Source |
|---|---|---|
| ElevenLabs direct | 0.08 per 1,000 chars (vendor, 2026-10-22) | best-tools-2 |
| Higgsfield Eleven v4 | credits not found | audio-models |
| fal.ai `elevenlabs/tts/eleven-v4` | not stated on the page | catalogue |
| fal.ai Qwen 3.1 TTS Plus | 0.03 per 1,000 chars | catalogue |

- Qwen 3.1 Plus is cheaper and top on the point estimate. It is not the
  model Higgsfield lists (3.0 Flash, no Arabic). No Arabic claim is
  found for 3.1 Plus. Leave it out for UAE work until a script test.
- Limits: Eleven v4 takes up to 10 voices and 10,000 characters a
  take. Gulf dialect: no tag listed; native listen first (4cx).
  Higgsfield's resale loses voice settings and pronunciation control
  (`higgsfield-tools.md`).
- Recommended: ElevenLabs direct. Same model as every other route,
  price known, Arabic checks in our code.

## 6. Upscale (only when the brief asks in writing)

Topaz is dropped (4do), so the Topaz-first pick in `best-tools-2.md`
8b no longer stands. Evidence left: fal's one-clip test viewed Topaz
first, SeedVR second, Simalabs third, ByteDance last (heavy
sharpening). That is one clip; FLUX 3 was not in it.

| Route (video) | Price | Source |
|---|---|---|
| fal.ai SeedVR2 | 0.001 per MP of video data | finish-upscale |
| fal.ai FLUX 3 Video, faithful | 0.14 a s at 1080p; 0.55 at 4K | same |
| fal.ai ByteDance | 0.0072 a s at 1080p, 30 fps | same |
| Higgsfield ByteDance, FLUX.3 | credits not found | same |

- SeedVR2 on 1080p, 5 s, 24 fps: 120 frames, about 249 MP, USD 0.25.
  The 4K figures exist and are never used without the written ask.
- FLUX 3 faithful is "most faithful named" by wording; no test ranks it
  (judgment). A vendor note says SeedVR2 can over-sharpen clean
  generated clips; the viewed clip did not.
- Recommended: fal.ai SeedVR2, with FLUX 3 faithful as the named
  challenger in the first proof clip, before and after at 100 per cent,
  hands and type checked. Upscaling repairs size, not faults.
- Image: no blind board. Keep GPT Image 2.6 at the asked size for a
  generated still; a supplied photograph goes to the Higgsfield image
  upscaler (2 credits for 4x on one file). fal image upscalers mostly
  state no price. Nothing better found.

## 7. Lip-sync

Best quality: Sync sync-3 (whole shot, obstructions, profiles; maker's
claims in `finish-sync.md`). No neutral board tests lip-sync or Arabic
mouths: judgment, proof clip first (`best-tools-2.md` 5).

| Route | Price | Source |
|---|---|---|
| Sync direct, sync-3 | 0.10675 to 0.13325 a s at 25 fps | fal-gaps |
| fal.ai sync v3 image to video | 0.1333 a s | fal-gaps |
| fal.ai sync v3 on video | not stated on the page | fal-gaps |
| Higgsfield `sync_so` | credits not found | tools-and-editing |

- Other lip-sync on fal (Kling 0.014 per input second in 5 s steps,
  PixVerse 0.04, LatentSync 0.20 up to 40 s) are different models and
  are not sync-3; no file ranks them against it.
- Sync's estimate call is free and takes `duration` and `fps`
  (`finish-sync.md`). FAILED jobs are not charged. NO_OP billing and
  rounding are with unit SY1.
- Recommended: Higgsfield `sync_so` while it is the held route; read
  the host estimate. If it exceeds direct sync-3 at 0.133 a second,
  tell the owner: a Sync key is an account and a cost (owner's call).

## 8. Voice (voice change and dubbing)

Best quality: ElevenLabs. Voice changer v2 (speech and singing) and
dubbing; no rival is ranked in any file. Seed Audio 1.5 video
translation lists `ar` and is the fall-back (`best-tools-2.md` 5).

| Route | Price | Source |
|---|---|---|
| ElevenLabs direct, voice changer | 0.12 a min | finish-eleven |
| ElevenLabs direct, dubbing v2 | 2.20 a source min per language | same |
| ElevenLabs direct, dubbing v1 | 0.50 (0.33 with watermark) | same |
| fal.ai dubbing | 0.60 a min, rounded up | catalogue |
| fal.ai voice changer | not stated on the page | catalogue |
| Higgsfield dubbing, Seed Audio 1.5 | credits not found | audio-models |

- fal's 0.60 sits above the v1 rate and well below v2; which version it
  calls is not stated, so the rows are not comparable. Not found.
- Gulf Arabic: v1 lists `ar`; v2 `ar` and `ar-EG`; no Gulf tag, no
  Arabic accent control. Plan a native listen (4cx).
- Recommended: ElevenLabs direct. Held, priced, and the only route
  where our code sets language, cloning strength and watermark.

## Pack and code changes this implies (for the lead to brief)

Packs and files:

1. `best-tools-2.md` 8b: remove the Topaz pick; name SeedVR2 with the
   one-clip evidence and the FLUX 3 challenger. Section "Routes we
   hold" in `best-tools.md`: fal is listed "not held"; this session
   shows a fal host connected. Confirm and update.
2. `model-families.md`: add the Wan 3.0 route note (fal price equals
   maker, "preview" status, region rule) and a dated Seedance 2.5 price
   line with the 0.118 against 1.164 gap marked unproven.
3. `credits-at-defaults.md` and `finish-upscale.md`: reconcile the
   credit value (done 2026-12-11: 0.049 for Plus, 0.043 for Ultra;
   the 0.0375 reading is superseded).
4. `picture-index.md`: add the Higgsfield credit column beside maker
   prices so one table answers "which route".
5. A proof-clip entry in `launch-gate.md` for fal Wan 3.0 and for
   SeedVR2 against FLUX 3 faithful.

Code (packages/media-gen):

6. `prices-fal.ts`: add Wan 3.0 and Seedance 2.5 rows (the file's note
   says rows wait on the hidden-names list: add "alibaba", "minimax",
   "happy wan", "bria" first).
7. A route table per job (model, route, unit price, date read) so the
   plan can show the cheapest route to the 4db model and warn when the
   host estimate exceeds the dated list price.
8. A check that never routes to a Flash, Lite, Mini, draft or 480p row
   for client work, and never sets a 4K size without the written ask.

## Not found (kept open)

OpenAI picture price at a stated size and quality; BytePlus Seedance
and Kling direct prices and the Kling Unit's dollar value (a reseller
implies 0.126, inference only); Higgsfield credits for plain Wan 3.0,
Eleven v4, Sync, dubbing and the upscale engines; fal prices for Eleven
v4, the voice changer and sync v3 on video; why Higgsfield's API
figures run below the makers'.
