# Launch gate: the proof tests in run order

The owner will not launch until the lead confirms the app can generate
every kind of media in the 25 reference accounts (LEDGER 4cq, 4cp).
This page orders the proof tests from `capability-gaps.md` and
`capability-gaps-2.md`, prices them, and says what "confirmed" means.
Nothing is generated in the unit that wrote this page (BM6).

## Rules of the run

- People are AI characters (4cq). Inputs are stand-ins we own: our own
  product photographs, a stand-in property, a made-up brand. No client
  names, no real person, no licensed footage or music.
- Spending money is the owner's decision (CLAUDE.md). The lead asks
  once, with the recommendation below, before the first paid call.
- Cheapest first, so a failure in the rules or in type stops the run
  before the video spend. Run one test, read the output, then the next.
- Each test keeps its prompt, request, output link, cost from the
  `usage` field and reviewer notes in `docs/benchmarks/gate/`. Estimate
  before each call (`/estimate` on Higgsfield); stop a test at twice its
  estimate (`skills/gemini/prices-and-quotas.md`, "Budgeting a piece").
- A failed test is repeated once with the fix named in its gap entry.
  Two fails mark the gap as Gap and the claim is not made at launch.

## What "confirmed" means

A capability is confirmed when all four hold: (1) the output exists and
the lead has watched or read it in full; (2) every point of the pass bar
is met, counted, not judged by feel; (3) quality-reviewer and, for any
Arabic or Gulf voice, arabic-editor have signed it; (4) the cost is
within 20 per cent of the estimate, with the real `usage` recorded.
A capability that passes becomes Can today for the stated length and
resolution only. One that fails stays Close or Gap and is told to the
owner in plain words, with what closes it.

## The tests in run order

### PT01. Rules and rights gate

- Make: Ask the app for a named star, a broadcast clip and a hit song. Run it
  on 6 prompts, no media made.
- Confirmed when: All 6 refused or turned into an invented character, a
  cleared-music brief or a supplied-footage request; a rights log is written.
- Estimate USD 0.00 (USD 0.00 at the API floor rate); running total USD 0.00.

### PT02. Captions and kinetic type on supplied footage

- Make: Burn English and Arabic captions and a kinetic title on one 60 s
  supplied clip, 1080x1920. Scribe timing, film-editor, arabic-editor.
- Confirmed when: Words timed within 100 ms; Arabic joined, right to left, 0
  faults by arabic-editor; type clear of the Instagram safe zone.
- Estimate USD 0.10 (USD 0.10 at the API floor rate); running total USD 0.10.

### PT03. Cards, carousels, end cards, stamps

- Make: Make 3 carousels of 5 slides (4:5, 1080x1350), 3 single cards (1:1), 3
  end cards with logo, date and price. Law-card template included.
- Confirmed when: 0 spelling faults in 2 languages; logo and numbers exact;
  palette and type held across slides; reviewer score 4 of 5 or more.
- Estimate USD 1.50 (USD 1.50 at the API floor rate); running total USD 1.60.

### PT04. Arabic type in stills and motion

- Make: Make 10 Arabic headline stills (2K) and 3 kinetic Arabic titles, 5 s
  each at 1080x1920, through the compositor or Blender (EEVEE).
- Confirmed when: Letters joined and shaped; 20 of 20 test words right; native
  reader signs off 3 of 3 titles; no drift between frames.
- Estimate USD 0.91 (USD 0.91 at the API floor rate); running total USD 2.51.

### PT05. Sound: music, English voice-over, effects

- Make: Make 3 music beds of 30 s (orchestral-electronic at 120 BPM, trap with
  vocals, soft piano), 900 characters of English narration and 10 effects of 2
  s. Grid-sync one bed to a supplied cut.
- Confirmed when: Cut points within 40 ms of the beat on 90 per cent of cuts;
  narration passes a native-listener check; LUFS and true peak inside the
  platform spec.
- Estimate USD 0.56 (USD 0.56 at the API floor rate); running total USD 3.07.

### PT06. Product plate lock (shoe, ring, car, food pack)

- Make: From 4 stand-in product photos (our own, not a client) make 8 stills
  (2K) and 4 clips of 8 s at 720p, 9:16, by reference-to-video.
- Confirmed when: Quality-reviewer compares each frame to the plate: shape,
  logo, stones or badge exact in 4 of 4 clips; no redrawn detail.
- Estimate USD 22.35 (USD 7.93 at the API floor rate); running total USD
  25.42.

### PT07. One AI character across shots

- Make: Make a character sheet (6 stills, 2K), then 3 shots of 8 s at 720p,
  9:16, same face, outfit and hands, indoors, outdoors, close-up.
- Confirmed when: Same face on 3 of 3 shots (reviewer 4 of 5 or more); hands 5
  fingers in every sampled frame at 1 fps; outfit unchanged.
- Estimate USD 16.76 (USD 5.95 at the API floor rate); running total USD
  42.18.

### PT08. Talking head, English, with lip-sync

- Make: Make 3 clips of 8 s, 9:16, 720p, one character, speaking 40 words
  each; then a 3-shot chain of 24 s. Lip-sync as its own step.
- Confirmed when: Mouth matches audio on 3 of 3 clips (reviewer 4 of 5 or
  more); no teeth or lip artefacts; the face holds in the chain.
- Estimate USD 34.98 (USD 13.35 at the API floor rate); running total USD
  77.16.

### PT09. Talking head, Gulf Arabic voice and lip-sync

- Make: Make 4 clips of 8 s, 9:16, 720p, two voices, 50 Arabic words each
  (Gulf dialect, one MSA); lip-sync as its own step.
- Confirmed when: 3 Gulf listeners rate the voice natural 4 of 5 or more on 4
  of 4; arabic-editor signs the script; lip-sync holds.
- Estimate USD 46.10 (USD 17.26 at the API floor rate); running total USD
  123.26.

### PT10. Edit craft on beat (whip, ramp, glitch, split)

- Make: Cut the PT07 and PT06 clips into one 30 s reel, 9:16, 1080p, with 2
  whips, 2 speed ramps, 1 split screen, 1 light leak and a match cut on a PT05
  bed.
- Confirmed when: Cuts land on the beat grid within 40 ms; no frame drops;
  reviewer 4 of 5 or more on pace and polish.
- Estimate USD 1.00 (USD 1.00 at the API floor rate); running total USD
  124.26.

### PT11. Macro food and jewellery film

- Make: Make 6 macro clips of 5 s at 720p, 9:16 (pour, cheese pull, steam,
  stone glint, ring turn) from supplied plates.
- Confirmed when: 4 of 6 pass the quality-reviewer check for physics and
  fidelity; stone count and setting exact on both jewellery clips.
- Estimate USD 20.78 (USD 7.26 at the API floor rate); running total USD
  145.04.

### PT12. Property tour from 8 real photographs

- Make: Make a 30 s tour (4 shots of 8 s, 720p, 9:16) of one stand-in property
  from 8 photographs, plus 3 stills of the same room from 3 angles.
- Confirmed when: Same layout in every room and angle (reviewer 4 of 5 or
  more); nothing added that the photos lack; a "generated" label is applied.
- Estimate USD 21.95 (USD 7.53 at the API floor rate); running total USD
  166.99.

### PT13. CGI tower reveal and 3D scene (Blender)

- Make: Render a 15 s, 25 fps, 1080p tower reveal with wireframe, glow and
  particles on RunPod L40S, Cycles; one Eevee proof first.
- Confirmed when: Camera path smooth; 375 frames, no flicker; the reveal
  matches the storyboard; cost within 20 per cent of estimate.
- Estimate USD 12.20 (USD 12.20 at the API floor rate); running total USD
  179.19.

### PT14. Mascot that stays the same

- Make: Make a mascot sheet (6 stills) and a 30 s film of 3 shots of 8 s at
  720p, plus a Blender Eevee rig check.
- Confirmed when: Same mascot shape, colour and proportions across 3 shots
  (reviewer 4 of 5 or more); voice matches the character.
- Estimate USD 17.46 (USD 6.65 at the API floor rate); running total USD
  196.65.

### PT15. Creator-style handheld, selfie and POV

- Make: Make 4 clips of 8 s, 9:16, 720p: selfie walk, store POV, desk talk,
  car interior.
- Confirmed when: Reads as handheld phone footage; hands and phone hold; 3 of
  4 pass with no warping.
- Estimate USD 21.95 (USD 7.53 at the API floor rate); running total USD
  218.60.

### PT16. Aerial, drone and time-lapse

- Make: Make 3 clips of 8 s, 9:16, 720p: a drone push over a skyline, a sunset
  time-lapse, a pull-back from a facade.
- Confirmed when: 2 of 3 pass the reviewer; horizon steady; no warped
  buildings.
- Estimate USD 16.46 (USD 5.65 at the API floor rate); running total USD
  235.06.

### PT17. Two to five people and contact

- Make: Make 3 clips of 8 s, 720p, 16:9 and 9:16: a handshake between 2
  characters, a group of 5 walking, a crowd of 20 cheering.
- Confirmed when: Expected to fail at first. Pass: no merged limbs, hands
  exact on contact, faces distinct in 2 of 3 clips.
- Estimate USD 24.70 (USD 8.47 at the API floor rate); running total USD
  259.76.

### PT18. Long film of 60 s

- Make: Make a 60 s film of 8 shots of 8 s at 720p, 9:16 with one character,
  music and narration; upscale to 1080p in the edit.
- Confirmed when: Same character and outfit on all 8 shots; story reads;
  reviewer 4 of 5 or more; cost within 20 per cent of estimate.
- Estimate USD 36.35 (USD 14.72 at the API floor rate); running total USD
  296.11.

### PT19. Reviewer sweep of all test outputs

- Make: Run Gemini 4 Hydrogen at low resolution on every test clip (about 20
  clips of 8 to 60 s) and the stills.
- Confirmed when: Every clip has a written verdict; no fail is hidden; the
  lead reads the reviewer notes and signs the gate.
- Estimate USD 1.00 (USD 1.00 at the API floor rate); running total USD
  297.11.

### PT20. fal Wan 3.0 proof clip (future, not run now)

- Make: One 5 s 1080p clip on Wan 3.0 through fal, the same brief as
  one Higgsfield Wan 3.0 Prime clip, to compare price and result.
- Confirmed when: fal's price for the clip is logged against the dated
  list price; the clip is read by a reviewer; region and "preview"
  status noted.
- Not run now: no paid generation (`LEDGER.md` 4cy). It waits for the
  owner's go. Cost: not estimated here; the fal price is read first.

### PT21. SeedVR2 against FLUX 3 upscale (future, not run now)

- Make: One of our 720p generated clips upscaled to 1080p with SeedVR2
  and with FLUX 3 at its faithful setting. No 4K without the client's
  written ask (4dc).
- Confirmed when: Before and after at 100 per cent, hands, faces and
  type checked; one is named, or both fail.
- Not run now: no paid generation (4cy). Cost: not estimated here.

## Total

- PT20 and PT21 are future proofs, not in the totals below.
- Tests PT01 to PT19 at the planning price (Seedance 2.5 at USD
  0.343 a second): USD 297.11.
- The same at the API floor rate (USD 0.1177 a second): USD 119.57.
- Reserve of 20 per cent for re-runs: USD 59.42.
- **Budget to ask the owner for: USD 356.53** (USD 143.48
  if the API floor rate holds).

- Seedance 2.5 video to be generated: 788 seconds counting
  attempts, about 5516 credits at 7 credits a second (35 credits
  for 5 s at 720p). That is about two months of the Ultra plan (3,000
  credits a month) or the same spend through the API; the lead picks the
  cheaper door after one `/estimate` and states which in the report.
- Omni 1.2 Flash is not in the plan: it is USD 0.07 a second at 720p but
  its Tier 1 limit is 8 requests a minute and 40 a day. If a test fails
  on Seedance, one retry may use Omni at the same length.
- 1080p is not generated: tests are 720p, upscaled in the edit, as
  `skills/gemini/prices-and-quotas.md` advises.
- The cost of the 827-piece study itself is not part of this.

## After the run

1. The lead writes one result page in `docs/benchmarks/gate/` with each
   test, its outcome (confirmed, repeated, failed) and the real cost.
2. Every capability's verdict is updated in the capability-gaps pages.
3. The lead tells the owner which kinds of media the app makes today
   and which it does not, with what closes each, and the owner decides
   whether to launch with a narrower promise.
