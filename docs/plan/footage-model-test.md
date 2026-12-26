# Footage model test: Seedance 2.5 against HappyHorse 1.1 (LEDGER 4hk)

Status: ready, not run. Nothing is generated until the owner says
go (4hk).

## 1. Purpose

The quote stays on Seedance 2.5 at USD 1 a second, the worst case
(4hi, 4hj). This test does not change the quote. It shows where each
model is stronger, so that after it each kind of shot is made on the
model that suits it best, and the agency may use a mix. The same
prompt, the same reference picture and the same settings go to both
models, and two scorers judge the clips without knowing which model
made which.

## 2. The shots

Six shots of 5 seconds, one per risk, plus the owner's piece of 15
seconds. Every shot: aspect ratio 9:16, resolution 1080p. Each prompt
is written once and pasted unchanged into both models. A reference
picture is made first, once, with the same image model for both
(Nano Banana 3, as in 4hi), and the same file goes to both.

Names in prompts are invented. No real business, brand or person.
### Shot 1. Physics (liquid, cloth, smoke)

Reference: none.

Prompt: "Close shot, a brass pot pours dark coffee into a small glass
cup on a marble counter. The coffee rises, swirls and a few drops
splash on the marble. Behind the cup a sheer white curtain moves in
a soft breeze and a thin thread of steam curls upward. Warm morning
light, shallow depth of field, slow and steady, no camera movement."

### Shot 2. People (face, hands, walking)

Reference: a portrait of one woman in her thirties, front-facing,
plain neutral background, hands holding a plain paper coffee cup at
chest height, five fingers visible on each hand, no logo on the cup.

Prompt: "The woman from the reference picture looks at the camera and
smiles slightly, then turns her head and walks forward along a bright
corridor, holding the cup in both hands. Her face, fingers and
steps stay natural. Medium close shot, camera moves back at her
walking pace, soft daylight."

### Shot 3. Product kept true to a reference picture

Reference: a studio picture of an invented product, a tall matte
green glass bottle with a cream cap and a white label that reads
"LABEL 7" in simple black capitals, on a plain light grey surface.

Prompt: "The bottle from the reference picture stands on a wooden
table and a hand lifts it, turns it slowly to face the camera, and
sets it down. The bottle shape, colour, cap and the label wording
stay exactly as in the reference picture. Soft window light,
medium close shot, steady camera."

### Shot 4. Gulf street at dusk with Arabic signage

Reference: none.

Prompt: "A quiet street in a Gulf city at dusk, low sandy buildings,
palm trees, a few parked cars and warm street lamps coming on. Two
shop signs glow clearly above the doors: one reads
\"مقهى النخيل\" and the other reads \"حلويات الواحة\" in clean Arabic
script. A few people walk past on the pavement. The camera drifts
slowly forward along the street. Calm, golden-blue light."


### Shot 5. Camera move (orbit and push-in)

Reference: a studio picture of one invented object, a hand-cut
brass lantern with a lit candle, on a dark stone plinth.

Prompt: "The camera makes a slow half orbit around the lantern from
the reference picture, then pushes in towards the flame. The
lantern, plinth and light stay the same shape and size as the camera
moves, with steady motion and no wobble. Dark room, warm glow."

### Shot 6. Two-shot scene that stays consistent

Reference: one picture of a man in his forties and one of a woman in
her thirties, side by side at a table, he in a navy shirt with rolled
sleeves, she in a long cream jacket and a dark green scarf. Both
shown front-facing, the same light.

Prompt: "The man and the woman from the reference picture sit across
a small café table and talk. Cut once at the middle of the clip:
first a wide shot of both of them, then a close shot of the woman
laughing and the man looking at her. Same faces, same navy shirt, the
same cream jacket and green scarf in both views. Warm indoor light,
steady camera."

### The owner's piece, 15 seconds (fictional Dubai café)

Reference: a picture of the invented café "Qahwa Lane": a small
modern café front with a plain wooden door, a glass window, warm
lights, no real brand marks, shown in the evening.

Prompt: "A short cinematic clip for a café called Qahwa Lane in
Dubai. Opening: the glowing front of the café at dusk, the camera
pushing in slowly. Then: inside, a barista pours coffee into a cup,
steam rising. Then: a customer lifts the cup and takes a first sip,
eyes closing with pleasure. Last: a wide shot of the room with the
Dubai skyline lit behind the window. Smooth, warm, cinematic,
consistent barista and customer in every shot."

One extra take of this piece is made with native audio on (section 3).

## 3. Settings

- Same reference pictures, same prompts, same aspect ratio (9:16) and
  resolution (1080p) on both models. If one model cannot make 1080p
  or 9:16, record it and use the nearest setting on that model.
- Same seed on both where the model allows a seed. Where it does not,
  note "no seed" and the take is simply a second try.
- Audio off for every take used to score picture.
- Two takes per shot per model. The prompt is not changed between
  takes. No retries beyond the two.
- One extra take of the 15-second piece on each model with native
  audio on. It is scored for audio only (section 4, audio line) and
  is not counted in the picture totals.
- Log model, prompt, reference, seed, settings, date and cost.

## 4. Score sheet

### Blind marking

Someone who is not a scorer downloads every clip and renames it with
a code, for example S1-A-1, S1-B-1 (shot 1, model A or B, take 1).
They keep the key (which letter is which model) in a separate file
and hand it over only after both scorers have finished. A and B are
set by a coin toss for each shot. Two scorers work apart and do not
compare notes until both have finished.

### Scores, 1 to 5

5 = no fault seen. 4 = small fault, only seen when looking for it.
3 = clear fault, a viewer might notice. 2 = bad. 1 = fails.

One table per shot and per take, one per scorer:

| Line                          | Score 1 to 5 |
|-------------------------------|--------------|
| Prompt followed               |              |
| Physics (liquid, cloth, smoke)|              |
| Faces and hands               |              |
| Identity kept (person, product)|             |
| Text and signage              |              |
| Camera                        |              |
| Artefacts (flicker, warping)  |              |
| Usable in a client reel without a fix: pass or fail | |

Lines that do not apply to a shot are marked "n/a" and left out of
the total:

| Shot | Lines scored                                         |
|------|------------------------------------------------------|
| 1    | prompt, physics, camera, artefacts                   |
| 2    | prompt, faces and hands, identity, camera, artefacts |
| 3    | prompt, identity, text, camera, artefacts            |
| 4    | prompt, text and signage, camera, artefacts          |
| 5    | prompt, identity, camera, artefacts                  |
| 6    | prompt, faces and hands, identity, camera, artefacts |
| 15 s | prompt, physics, faces and hands, identity, camera,  |
|      | artefacts                                            |

Shot 3 text means the label wording. Shot 4 text means the two signs
read correctly in Arabic, letters joined and in the right order.

For the audio take of the 15-second piece, each scorer adds one line,
"audio fits the picture, voice and sound clean", scored 1 to 5, and
a note on any speech.

### Pass or fail

"Usable in a client reel without a fix" is a plain yes or no. Yes
means an agency could post the clip as it is: no visible fault a
client would query, no wrong text, no changed product, no extra
fingers. Each scorer gives it for each take.

### Totals and decision

1. For each take, average the two scorers' scores over the lines that
   apply. That is the take score.
2. For each shot and model, count the usable takes (0, 1 or 2). A
   take counts as usable only when both scorers say pass; if they
   differ, a third person looks and decides, still blind.
3. For each shot and model, the shot score is the average of the two
   take scores.
4. For each kind of shot, the winner is the model with more usable
   takes. If usable takes are equal, the winner is the model with the
   higher shot score. If the scores are within 0.3 of each other,
   it is a tie.
5. A tie goes to the cheaper model, HappyHorse 1.1 on the figures of
   section 5 [unverified].
6. A kind of shot where neither model has a usable take is marked
   "neither: needs a fix or an edit" and is not decided by this test.
7. The key is opened only after the scores are locked. Results are
   written to the table in section 7.

Two takes is a small sample: a close result is a tie, not a win.

## 5. Cost of running the test

Seconds generated per model:

- Six shots of 5 s: 6 x 5 = 30 s.
- The 15-second piece: 15 s.
- One set: 30 + 15 = 45 s.
- Two takes: 45 x 2 = 90 s.
- One extra take of the piece with audio: 15 s.
- Total per model: 90 + 15 = 105 s. For both models: 210 s.

Cost:

| Model             | Rate (USD a second) | 105 s        |
|-------------------|---------------------|--------------|
| Seedance 2.5      | 1.00 (owner's)      | 105.00       |
| HappyHorse 1.1    | 0.13 to 0.28 [unverified] | 13.65 to 29.40 |

Arithmetic: Seedance 105 x 1.00 = USD 105.00. HappyHorse low
105 x 0.13 = USD 13.65. HappyHorse high 105 x 0.28 = USD 29.40.
Test total, both models: USD 118.65 to 134.40.

[unverified] The HappyHorse rates are resellers' listings (OpenRouter,
fal.ai, HiAPI) at 1080p. No official price sheet has been read. The
audio take may be priced differently on either model.

Not counted: the reference pictures (about eight, at USD 0.113 each
for Nano Banana 3 at 4K, 4hi) and platform credit rounding.

## 6. Access

Seedance 2.5 is reachable through Higgsfield. HappyHorse 1.1 is not in
Higgsfield's model list, so it needs an account with a reseller
(OpenRouter, fal.ai or HiAPI are the listings seen) or with Alibaba
Cloud Model Studio, which is the owner's decision (spend and an
account).

## 7. What happens after

The result goes to the generation-specialist pack as a per-shot model
choice: for each kind of shot, which model to use, with the scores and
the date of the test. The project manager prices each shot on the
chosen model, while the quote stays on the worst case (Seedance 2.5 at
USD 1 a second). A new test is run again when either model is
updated.
