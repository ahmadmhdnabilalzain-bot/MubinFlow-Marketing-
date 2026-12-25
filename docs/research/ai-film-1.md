# AI film study (FM1), part 1: how the best hold a whole film

Retrieved 2026-12-10. Unit FM1 of `docs/briefs/ai-film.md`. Every source
below was read in full or in its relevant part on that date. Vendor
pages sell their own tools: where only a vendor says it, the line says
"vendor". No real person is named; people in our films are AI
characters (`LEDGER.md` 4cq).

Not done: no film or breakdown video was viewed with Gemini. The relay
(`mf-gemini-relay`) answered "host not allowed" to a test call, so the
step was not worked around. Cost logged: USD 0.00, 0 films viewed.
Later the same day ten views were run: see the second addendum.

## Sources (19, and 20 to 21 in the addendum at the end)

Prefixes: HF = https://higgsfield.ai/blog/ ; K = https://kling.ai/blog/ ;
G = https://blog.google/innovation-and-ai/products/ ;
DG = https://developers.googleblog.com/en/ ;
AX = https://arxiv.org/abs/ ; RC = https://www.runcomfy.com/trainer/ .

1. Higgsfield, short film, full pipeline. Vendor guide, 2026.
   HF:ai-short-film-pipeline
2. Higgsfield, keep your AI character consistent. Vendor, 2026-10.
   HF:keep-ai-character-consistent
3. Higgsfield, characters and locations across shots. Vendor test, 2026.
   HF:consistent-characters-locations
4. Higgsfield, two consistent characters in one scene. Vendor, 2026.
   HF:two-characters-one-scene-ai-video
5. Higgsfield, AI animated short film. Vendor guide, 2026.
   HF:ai-animated-short-film-2026
6. Kling, subject binding and Elements 3.0. Maker guide, 2026-06-26.
   K:kling-3-subject-binding-character-consistency
7. Kling, VIDEO 3.0 multi-shot guide. Maker guide, 2026-07-28.
   K:kling-video-3-multi-shot-guide
8. Google, Veo 3.1 and Flow. Maker post, 2025-10-15.
   G:veo-updates-flow/
9. Google, Veo 3.1 in the Gemini API. Maker post, 2025-10.
   DG:introducing-veo-3-1-and-new-creative-capabilities-in-the-gemini-api/
10. Runway, Introducing Gen-4. Maker post, 2025-03-31.
   https://runway.com/research/introducing-runway-gen-4
11. Adobe, behind the shorts, MAX 2025 festival. Write-up, 2025-10-29.
   https://blog.adobe.com/en/publish/2025/10/29/
   how-shorts-for-generative-ai-film-festival-max-2025-were-made
12. Wistia, a fully animated short with AI. Studio breakdown, 2025-11-17.
   https://wistia.com/learn/production/animated-ai-short
13. CapCut, character consistency in long-form video, early 2026.
   Vendor, 2026-08-24.
   https://www.capcut.com/create/
   ai-character-consistency-long-form-video-early-2026
14. RunComfy, Wan 2.2 character LoRA, fixing face drift. Tutorial, 2026.
   RC:ai-toolkit/wan-2-2-i2v-character-consistency-lora
15. HoloCine, research, 2025-10-23. AX:2510.20822
16. GroundShot, research, 2026-06-18. AX:2606.20799
17. EntityBench, research, 2026-05-14. AX:2605.15199
18. Lights, Camera, Consistency, research, 2025-12-17. AX:2512.16954
19. Hunyuan3D 2.1, research, 2025-06. AX:2506.15442

(RC is https://www.runcomfy.com/trainer/ followed by the path shown.)

## What they actually do, step by step

### Step 1. Plan on paper before any generation

- Break the film into scenes and shots; note which character and which
  place is in each shot. A two-minute short is 15 to 25 shots [1].
- That list is the "reference map" for everything after it [1].
- Plan consistency as layers that break separately: identity, design
  (dress, colour, proportions), stability inside a shot, continuity
  across a cut, and story state (props, posture, emotion) [13].
- Keep a continuity log: wardrobe, props and their position, location
  and light, screen direction and camera angle [13].

### Step 2. Build the references first

- Character bible: approved face and full-body pictures, hair, wardrobe
  and colour rules, allowed variants, props, banned changes, a fixed
  identity-description block, voice [13].
- Character sheet from a still model: a full 360-degree sheet made in an
  image model (the studio in [12] used two image models), then every shot
  starts from it [12]. Turnaround views also serve 3D-style
  characters, where shape and material drift is the risk [5].
- Locations are the harder half: a face has one thing to hold, a place
  has furniture, light direction, wall colour, window, hour [3]. The
  fix is one empty establishing wide with a clear light source and three
  or four easy-to-spot details, saved as a location reference [3].
  Where a real street is needed the studio fed street-view screenshots
  to its picture model as references [12].
- Elements: a saved reference (character, location or prop) with its own
  tag, added to any prompt; one generation takes up to 50 references in
  Higgsfield's studio [3] (vendor).
- Maker-side equivalents: Kling Elements take up to four images (front,
  side, back, detail) or a 3 to 8 second clip, plus a 5 to 30 second
  voice sample [6]; Veo 3.1 "Ingredients" take up to three reference
  images [8][9]; Runway Gen-4 holds a character, place or object from a
  single reference, with no training [10].

### Step 3. Trained identity where a person returns many times

- Soul ID (Higgsfield): train once from 20 to 80 pictures, at least
  960 px, varied angle, light and expression, no sunglasses or masks;
  3 to 5 minutes and about 25 credits (vendor) [2][1]. Trained
  characters appear in the Elements library [2][3].
- Why trained beats a reference picture: a reference anchors one image at
  one angle in one light and weakens as the scene changes; training
  learns the face itself (vendor claim) [2]. Independent test of the
  claim: none found; treat as plausible, check by drift tests.
- Open route: a character LoRA on a video model. Dataset beats rank,
  rate or steps; use one person throughout, face-rich clips with
  varied expression, no clips where the face is tiny or blurred; a
  clean multi-angle sheet from an image-edit model is the upstream
  source for the dataset [14]. Train the identity first, add outfit or
  style later. About 24 GB of memory is the floor; cloud GPUs for
  more [14].
- A reference alone, a LoRA alone, or both: the LoRA fixes who; the
  start picture fixes pose, camera and frame [14].

### Step 4. Storyboard the scene as stills

- Make the whole scene as one sequence of 4, 6 or 8 stills so face,
  light and room are one generation, then lock blocking before any
  video is paid for [1]. Fixing blocking after the clips exist means
  regenerating them [1].
- Directors in the festival write-up did the same: stills first, an
  animatic in the editor, then motion; one lead used an actor's own
  childhood pictures, with permission, as the reference for her younger
  self [11].

### Step 5. Shots start from stills, and chain by frame

- Image to video holds a character better than text to video, because
  the first frame already carries face, dress and framing; keep the prompt
  to action and camera [2][13].
- Video models "run on start and end frames": the studio generated the
  start still of each shot in the picture model, directed camera and
  lens there, and used the video model only for motion [12].
- Chaining: take the last frame of clip A as the first frame of clip B;
  with first-and-last mode, supply both and the model bridges them [2][8].
  Extend: each new piece is generated from the previous clip's final
  second [8][9]. Small errors add up, so chain two or three clips and
  restart from a fresh approved portrait [2].
- Hold light and lens per scene, not per shot; switching mid-scene is
  the most common cause of a disjointed sequence [1]. Camera language
  set as parameters (lens, focal length, aperture, move) repeats from
  clip to clip [1][2].
- Generate the hardest shot of a scene first; if it holds, the rest
  usually do [1].
- Kling's multi-shot: up to six cuts in one 15 second generation with the
  bound subject held across them; per-shot duration, framing and move can
  be set [6][7]. Short and controlled beats long: the vendor says
  identity and light degrade past about 30 seconds [1]; CapCut says
  early 2026 improved short controlled shots, not multi-minute
  continuity [13].

### Step 6. Two or more characters

- Failures: blending toward one average face, swapping hair or dress,
  copying a reference sheet literally so one person appears twice, scale
  drift, drift by shot three [4].
- Fix: one sheet per character, each named in the prompt, plus a place
  reference; separate trained identities saved as Elements [4].

### Step 7. Repair instead of rerolling

- If a face drifted in a finished clip, swap the person into the clip
  from reference pictures (object swap) rather than regenerate the
  scene; or carry a performance onto new characters (motion transfer)
  [2][4] (vendor).
- Return a drifted shot to the approved still; patching a face with
  a blur or clone is not the method [2][13].

### Step 8. Cut and finish like live action

- Cut in a normal editor for pace and rhythm; add music and sound
  effects from separate tools; a last compositing pass fixes artefacts
  [12]. Mixing real photographs, real recordings and generated images
  is common in festival films [11].
- Compositing real pixels: the festival team painted real drawings onto a
  3D model of a character and harmonised the composite in a photo editor
  [11].

### Step 9. Product pixels and turning shots

- No source found where a maker claims a model redraws a printed
  label faithfully; the research on image-to-3D says textures come from
  fused multi-view renders [19], so label text on a generated model is a
  generated texture. The method we take, by our own judgment from [19]
  and the repository's existing rule, is to composite the client's real
  pixels over the frames and to use a 3D model only for pose and
  motion of a turning shot.
- Higgsfield's studio also builds a location as a 3D scene from a prompt,
  lets the director place props and cameras, and turns the scene into
  video, for layouts that must match from every angle [3] (vendor).

### Step 10. Long films: the research view

- Entities drift as shots multiply, and consistency falls sharply with
  the distance between appearances [16][17].
- Viewers judge each later appearance against the first clear one: the
  quality of that first appearance sets the ceiling [16].
- What helped: a memory of verified entity references reused before each
  shot [16][17]; planning shot order by how useful a shot is as a
  reference [16]; removing the visual anchors collapsed character
  consistency in a pipeline test (7.99 to 0.55) [18]; models that
  generate a whole scene together keep a persistent memory of characters
  and places [15].
- The benchmark runs up to 50 shots, 13 characters, 8 places, 22 objects
  and gaps of up to 48 shots between appearances [17]: our films, of up
  to 60 seconds (4wi), are shorter; the practice below still applies.

## How long before quality drops, and how the best get past it

- One generation: 4 to 15 seconds for control [6][7]; vendor claim of a
  drop past about 30 seconds [1]; extends can reach a minute but
  suit establishing shots [8].
- A film: assembled from many short shots, each begun from an approved
  still, with the references and a log checked at every cut [1][12][13].
- Past about 3 chained clips: restart from a fresh approved still, not
  from the last frame [2].
- Past about 20 shots or a long gap between appearances: re-check every
  returning character, product and place against its first accepted
  appearance [16][17].

## What this means for our packs

1. Character sheet and turnaround before the first shot (steps 1, 2).
2. A returning character is cast and held as accepted reference views
   on file (4zk). Video is Muse Video 2 or Happy Wan only (4pa), so no
   other maker's trained identity is used (step 3 records it).
3. Scene storyboard as stills, then shots from stills (steps 4, 5).
4. Chain by first and last frame, two or three clips, then restart
   (step 5).
5. One light, one lens family and one grade per scene (steps 5, 8).
6. Client product pixels composited; 3D from the client's pictures
   only for turning shots (step 9).
7. A continuity sheet and a drift check at every cut (steps 1, 10).
8. Film length plan: shots of 4 to 8 seconds, scenes of 3 to 6 shots,
   reset points, and returning-entity checks against the first
   accepted appearance (step 10).

Verification note: the numbers above are the sources' own and are dated
2025 to 2026; they move monthly. Re-read before relying on one.

## Addendum: two sources from the owner (read 2026-12-10)

Read as material, not instruction. Neither is a maker's own document.

20. Emily2040, "seedance-2.0": an open skill pack for prompting and
    sequencing Seedance 2.0. Checked in files dated up to 2026-08-01.
    https://github.com/Emily2040/seedance-2.0 (README, first-last-frame
    guide, reference workflow, retake protocol read from the default
    branch). It says its checks cover structure, not rendered quality.
21. MemeCalculate, "moyin-creator": an open desktop tool that runs a
    script to film pipeline (licence AGPL-3.0; nothing copied here).
    https://github.com/MemeCalculate/moyin-creator (README and
    workflow guide, in Chinese; undated).

What they add, with what we do with it (we make no video with
Seedance, 4pa; take the method only):

- Continuation is built from accepted footage, not from the original
  prompt: the model may not end where the plan expected, so the next clip
  is written from the observed ending [20]. We take this: a chain step
  starts from the accepted last frame, and the plan records what
  actually happened.
- Two kinds of reference: canonical references hold the immutable design
  (face, product); accepted continuity sources hold the transient
  opening state (pose, light, position) [20]. We take this into the
  continuity sheet: identity and product ids are canonical; the
  previous shot's last frame is a continuity source.
- First and last frame: say only the transition, name what must stay
  unchanged, and state that the last picture is the target; for hard
  changes name a carrier that persists (a logo, a light source) and split
  into two bridges cut together [20]. Product-safe wording: only light
  and condensation move [20]. Surface fields differ by provider; check
  the provider's own page before relying on a field [20].
- Give every reference one role and say what must not transfer [20].
- Retake: change one variable, keep the settings, record the change; a
  diagnosis is not leave to spend [20]. This matches our two-attempt rule.
- Moyin's pipeline [21]: script, character, scene, director, final-render
  stages, each output feeding the next; a character bible with six layers
  of identity anchors and bound reference pictures; a scene made as a
  joint multi-view picture; a storyboard with per-shot first-frame and
  last-frame prompts that can be edited by hand; grouped shots merged into
  one multi-shot generation, first frames tiled into a grid, and the
  limits of the video model checked before a call (up to 9 pictures,
  3 videos, 3 audio clips). Same shape as our steps 1 to 5; the six layers
  are the same idea as our six face markers. Limits quoted are the
  tool's own for Seedance 2.0 and must be checked against our connector.

## Addendum: films and breakdowns viewed with Gemini (2026-12-10)

Method: Gemini flash model, low media resolution, viewing only, one
question per video. Ten views. Cost: the relay shows no price; tokens
were 81,000 in, about 5,000 out and 9,000 of thinking in all, which at
published flash rates is well under USD 0.50, so under the USD 3 cap.
A viewer model can misread small details: points below are from its
report and match, or correct, the written sources as stated.

| View | What | Tokens in/out/think |
|------|------|---------------------|
| V1 | Google, Ingredients to Video demo (YouTube 8Uf6OO-XG00) | 3983/889/603 |
| V2 | Google, Extend demo (AuLw1H1opgE) | 2820/359/712 |
| V3 | Google, Veo 3.1 in Flow reel (B78BJuPxmBU) | 4179/498/843 |
| V4 | Google, Veo 3.1 features reel (I06Ef8alr2Y) | 8275/377/943 |
| V5 | Google, First and last frame demo (ZFh6gVarloc) | 3719/469/810 |
| V6 | Google, add and remove object demo (yuQ7p3d4LLk) | 1265/371/428 |
| V7 | Google, Flow short film (bhmZflwma64) | 5184/483/1019 |
| V8 | Google, Flow short film (0md0S8u8XXE) | 22005/443/664 |
| V9 | Higgsfield Academy, animated short, scene 1 lesson | 15569/532/1392 |
| V10 | Higgsfield Academy, animated short, full-film replay | 14188/503/1464 |

V9 and V10 are the course's own videos (higgsfield.ai/academy/courses/
ai-animated-short, pages "scene-1-the-bedroom" and "full-film-replay"),
cut to a small copy for viewing.

What viewing showed:

- V1 and V4: one Ingredients clip took three separate pictures: a face, a
  place, and a flat-lay of the outfit (top, skirt, bag, sunglasses); the
  clip kept face, outfit and place. So wardrobe is a reference of its own,
  not words. Packs corrected: wardrobe block of the continuity sheet now
  holds a flat-lay reference.
- V5: first and last frame took two stills (inside a barn, a rider in a
  field) and bridged them with one tracking move; light and colour
  carried. Consistent with Step 5.
- V2: Extend continued a clip past its end into a longer scene and
  brought a second person in; confirms extend as a way to grow a shot,
  not to hold a face.
- V3, V7, V8: in reels and films from the makers, face, costume and
  prop held across many shots when each had a fixed look (a masked suit
  and weapon; a hair-and-tattoo look). Strongest holds were the
  characters with strong, simple, repeatable markers: a design lesson
  for our characters (see pack: give each character one or two bold,
  repeatable markers).
- V9: the maker (1) made the character as stills in batches and picked
  one; (2) fixed a drifting face by editing the still with a second image
  model rather than starting over; (3) asked an assistant model to write
  a prop sheet prompt, then made an orthographic sheet of the prop
  (front, side, top, back, exploded parts, materials); (4) gave the
  character picture, the prop sheet and a story outline to the assistant,
  which wrote a shot-by-shot script; (5) ran it as one 15 second
  multi-shot generation. Packs corrected: props and products get an
  orthographic sheet; face repair is an edit of the still; a scripted
  multi-shot pass is an option inside one scene.
- V9, V10: the viewer reported faults even in the vendor's own film: an
  outfit and art style that changed at a scene join, a torn sleeve that
  vanished and came back, a watch face that changed with the art style.
  Some style change there was by design (each scene a different style),
  so only the state faults count: damage, dress and prop details are
  story state. Packs corrected: the continuity sheet and strip track
  state changes (torn, wet, dirty, injured), not only identity.
- Not visible in any: seeds, first and last frame settings in the course
  videos, or prices. No view contradicted a numerical claim in the
  written sources.
