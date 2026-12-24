# Higgsfield public samples: what the best of them do (HS1)

Dated 2026-12-10. Unit HS1 of `docs/briefs/higgsfield-samples.md`
(`LEDGER.md` 4dh). Public pages only: no sign-in, no account, no paid
generation. Rows: `higgsfield-samples-film.md` (and `-film-2.md`),
`-animation.md`, `-motion-graphics.md`, `-pictures.md`. Tools list:
`higgsfield-tools.md`. Patterns written into the packs:
`skills/generation-specialist/frameworks/sample-patterns.md` and
`skills/motion-design/sample-patterns.md`.

## In short

1. 408 public samples were viewed by Gemini: 202 film, 125 animation, 24
   motion graphics, 53 pictures, 4 other, and the owner's reference.
   73 are written up as rows (18 a type, plus the reference).
2. The owner's reference is a 45 s, 1080p, nine-shot film made with Happy
   Wan from one prompt of 1,823 words. It is good because of how the prompt
   is built (plan, scale, design in visible parts, camera rules, cut cues,
   sound), not because of anything a viewer's mark shows.
3. Gemini cannot rank the best from the typical. It marked the reference
   6 of 10 on a strict rubric; the 408 samples average 5.7. Every mark
   lies between 4 and 7, and 249 of 408 are a 6. Our eight-trait count does
   separate them: the reference has 7 of 8, the average sample about 2.
4. Naming the sound in the prompt is the one clear lever in the data: 5.6
   on sound against 3.4 (65 clips against 18).
5. Longer prompts did not mean fewer faults: about 1.5 faults named a clip
   under 1,000 characters, about 2.3 over 2,000. Structure helps, not bulk.
6. The most common faults are texture warping or flicker (45 per cent of
   film clips), impossible contact (36), hands and limbs (26 in film, 45
   in stills), mouth (23) and floaty motion (23).
7. No evidence here that our film picks are wrong. One gap: a single-pass
   sequence of 30 to 45 s. See "Model picks".

## Method

- Pages read with the pre-installed Chromium (Playwright). Sources: the
  community "generations" page (348 samples, 295 films and 53 pictures,
  the highest "aesthetic" scores the feed showed, up to 22 a model), the
  effects (preset) example pages for Comic and Scrapbook Collage (23),
  the Marketing Studio and Ads Studio pages (24), the Happy Wan model page
  (12), and the owner's reference. Each community sample was opened by
  its public `?shot=` link; the prompt, model and size were read from the
  page where shown (83 of 355 films showed a prompt; 14 of the 18
  documented pictures were chosen for having one).
- Viewer: `gemini-3.5-flash` through the relay, medium media resolution
  for every sample, high for the reference. One JSON answer a sample:
  type, shots, camera, motion, light, subject held, text, sound, faults,
  seven or eight scores, an overall mark, one reusable pattern. The prompt
  was given where shown so the viewer could judge adherence.
- Files were downloaded to a scratch folder for viewing and deleted
  after. Nothing from Higgsfield (picture, film, frame) is committed.
- Prompts are in the type files as found (first 420 characters; the
  reference in full), with the link; the packs state patterns in our words.
- Second look: a person checked 12 frames of the reference, its length,
  frame rate, bit rate and audio levels with ffprobe and ffmpeg.
- Eight "anchor traits" are our own count, not a Gemini mark: a shot plan,
  camera language, light and colour, subject held, physics cues, sound
  named, delivery size, sound present. See the generation pack.
- Spend: 451 Gemini calls, 822,000 tokens in and about 546,000 out
  (including thinking). Priced at USD 0.50 a million in and 3.00 a million
  out, deliberately high, about USD 2.05 of the USD 5 cap. The relay
  returns no price, so the figure is an estimate. A first batch of films
  was viewed without prompts and 39 were viewed again with them.
- Not done: the Seedance 2.5 model page (its own samples did not load as
  separate files), model pages other than Happy Wan, a view at high
  resolution of any sample but the reference.

## The owner's reference, in detail

Page: `https://higgsfield.ai/s/d1NjFzX9VVY`. Made 2026-12-07 with Happy Wan,
1080p, 1920 by 1080, 24 frames a second, 45.04 s, H.264 at about 27.6
Mbit/s, AAC sound with a peak at 0 dB and a mean of minus 14.8 dB.

- Content: a red mech and a grey horned creature fight in a fogged
  downtown avenue; the mech falls through a tower, the creature charges,
  the mech braces behind a shield, takes the shove, throws one punch, and
  the creature is flung out of frame; the mech walks after it.
- Prompt structure: title, slug line, format line ("Horizontal 2.39:1.
  Nine shots. Real time."), scale and design, camera and impact, then nine
  numbered shots of 117 to 223 words each. Full text in the film file.
- Shots (from the prompt, confirmed on frames): 1 fall seen from the
  pavement; 2 horns around a corner; 3 high helicopter view of the
  crossing; 4 charge and brace from the road; 5 the ram from the gutter;
  6 the deadlock; 7 hand over the lens; 8 the hit outruns the frame;
  9 the giant walks out. About 5 s a shot.
- Camera: alternating distant handheld telephoto and street-level close
  cover; strong irregular shake with a cause for each jolt; whip pans;
  rack from far to near inside shot 4; every cut on an action or in dust.
- Light and colour: cold blue-grey overcast, fog and pale stone; brick
  red the one saturated colour, a yellow taxi the second; orange glow in
  the palm before the punch.
- Subject held: the two giants keep their design, scale and damage in all
  nine shots (checked on frames); the shield's red centre and rim, the
  five-fingered hand and the horn plates return as written.
- Sound: impacts, hydraulics, glass and stone, a roar, a score; dense and
  loud. Gemini's description matched the track.
- Faults: the ratio is 16:9, not the 2.39:1 asked for; Gemini named small
  scale drift in the aerial view, a clipping contact with the bus shelter
  and a glow that resets before the punch. Gemini counted eight shots, not
  nine, and its colour for the visor differs from the prompt's "smoked":
  the viewer is not exact on detail.
- Price at the API list figure: 45 s at "from USD 0.050 a second" is about
  USD 2.25 a pass, before any retries (API page, read 2026-12-10).

## The bar for our own work

- Anchor: the reference. Do not promise it.
- Ship: six of eight traits in the plan, the subject identical at the
  first and last frame of every shot, none of the first-check faults, and
  the sound planned.
- Redo: a needed trait missing or a first-check fault. Change one thing.

Each row in the type files shows the viewer's mark next to the anchor's 6
and the trait count out of 8, so a reader sees both.

## What the numbers say

| Type | Viewed | Mean mark | Mean traits |
|---|---|---|---|
| Film | 202 | 5.6 | 2.2 |
| Animation | 125 | 5.6 | 2.2 |
| Motion graphics | 24 | 5.9 | 1.3 |
| Pictures | 53 | 6.1 | 2.2 |

By maker (videos at least 8, stills at least 5), mean mark, faults named a
sample: Seedance 2.5 5.5, 2.1 (162); MAGI-2 5.6, 2.2 (26); Cinema Studio
4.0 5.7, 1.8 (23); Happy Wan 5.9, 2.6 (15) and 5.6, 3.3 (the model page, 12);
MiniMax H3 5.7, 2.1 (11); Kling 3.0 5.8, 1.4 (8); reel templates 5.9, 1.8
(23); Marketing Studio 6.1, 1.6 (14); GPT Image 2.6 6.5, 2.0 (7);
Seedream 4.5 6.4, 1.8 (5); Topaz image 5.9, 2.1 (7).

Read these as "no maker stands out", not as a ranking: the spread is under
one point on a scale that cannot tell the anchor from the average, the
samples are what creators chose to publish, and the counts are small.

- Sound: clips with sound present averaged 5.7, without 5.3. Sound named
  in the prompt: sound mark 5.6 (65 clips) against 3.4 (18).
- Time codes in the prompt (27 clips) did not change the overall mark
  (5.7 against 5.8) and lowered adherence a little (6.0 against 6.2).
- Prompt length against faults named: under 500 characters 1.4 (9 clips),
  500 to 1,000 1.6 (13), 1,000 to 2,000 2.1 (21), over 2,000 2.3 (40).

## Model picks against ours (`best-tools.md`, `best-tools-2.md`)

The picks of 2026-12-10, since replaced (`org/settled`): video is Muse
Video 2 or Happy Wan only, pictures are the three models through fal, and
no upscaler is used.

- Film: our picks (Seedance 2.5, MAGI-2, with Kling 4.0 as fall-back) are
  not contradicted. The viewed marks do not separate them from Happy Wan,
  Cinema Studio 4.0 or MiniMax H3.
- One addition, with evidence: the anchor is one 45 s pass at 1080p from
  Happy Wan; Seedance 2.5 stops at 30 s, and `best-tools.md` 3i chains
  20 to 30 s shots for long films. For a sequence of six to nine shots in
  30 to 45 s that must hold one set of characters, Happy Wan is a
  candidate to prove first. Its list price a second is under half
  Seedance 2.5's (0.050 against 0.118 dollars). This is
  one sample plus a price, not a board result: a proof clip decides.
- Pictures: GPT Image 2.6 (6.5) and Seedream 4.5 (6.4) led the stills; the
  default in our pack is GPT Image 2.6. No disagreement.
- Upscalers: Topaz outputs carried the faults of their source, and two
  of three films showed flicker or morphing on a moving subject. Not a
  repair tool.
- No routing code was changed.

## Limits of this evidence

- One viewer, one model, marks that cluster at 5 to 7; absolute marks mean
  little. Counts of faults depend on how the viewer words them.
- Prompts are shown for under a quarter of the films, so prompt findings
  rest on 83 clips (22 under 1,000 characters, 40 over 2,000).
- Creators publish their best; the feed ranks by an "aesthetic" score
  we did not choose.
- Preset and studio pages show template output; they inform looks, not
  prompts.
- No claim is made about the quality of a sample beyond what is written.
  Nothing here says Higgsfield or any creator endorses us.

## Widened pass (2026-12-10, after the lead's second brief)

- Every model and tool in the read-only catalogue has an entry (facts,
  pick when, never for): `higgsfield/index.md` lists the files.
- 207 further samples were viewed shot by shot (about 20 models of
  video, 18 of pictures), with prompts where shown: `higgsfield/samples-*`
  and `higgsfield/coverage.md` (the gaps: models with fewer than five
  public samples).
- Recipes per model and piece type, with filled examples:
  `skills/generation-specialist/frameworks/higgsfield-recipe-*.md` (flat
  names; the pack checker allows one directory level only).
- The host's own blind ranking puts Happy Wan first by a clear margin
  (`higgsfield/arena.md`); this changes the first paragraph of "Model
  picks": Happy Wan is a candidate for the first model to prove, not only
  for long sequences. Still one board, run by the seller.
- Gemini spend to date: 743 calls, 1.34M tokens in and 1.03M out, about
  USD 3.8 at the same deliberately high rates (cap USD 10).
