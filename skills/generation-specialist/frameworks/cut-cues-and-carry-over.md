# Cut cues and carry-over elements in a multi-shot prompt

Verified: 2026-12-13

Read to write a prompt of several shots that must cut well, in one call
or in a chain of calls. One example, not a template (4gx), is the
owner's public reference film [S88]; its prompt cues and what the film
did are in [sample patterns](sample-patterns.md), and the measured cut
times are in
`docs/benchmarks/higgsfield/reference-the-fall-edit.md`. The editor's
rules are in `film-editor` (`frameworks/action-cut-rules.md`); the plan
comes from `film-producer` (`playbooks/plan-a-multi-shot-action-film.md`).

## The method

1. Open the prompt with the format line: ratio, number of shots, real
   time. The reference states "Nine shots. Real time."
2. State the carried element once in the world section: "Fine dust
   hangs in the air." Then add a rule line: "Carry debris and
   suspended dust across cuts."
3. For each shot, write the head (what is in frame first, where the
   dust sits, which side each party is on) and the tail (the movement
   that is still going when the shot ends).
4. Write the cut cue as the last sentence of the shot, in the form
   "Cut on that lift." / "Cut before contact." / "Cut during the swing."
   / "Hold on that deadlock." One cue a shot, naming a movement that the
   shot's own text has shown.
5. Give each far shot a handheld cause ("a pan that jerks after a
   falling slab") and each near shot the shake of a contact.
6. For the hit that outruns the frame, write the lag: "for a beat the
   lens is still pointed at the dust where its head had been. Whip
   right after it."
7. End the last shot on a held empty frame: "stay on the empty strip of
   sky; one last footfall rattles the windows."
8. Name the sound at each cut in one line (the reference prompt does
   not, and its sound is untested): "a hit on the cut". Say the
   dip before the first hits.

## Cues that read in the reference

| Cue | Where | What the film did |
|---|---|---|
| "Cut on that lift." | shot 4 | shield rising in the last and first frame |
| "Cut before contact." | shot 3 | in dust, before the foreknuckle lands |
| "Cut during the swing." | shot 7 | the fist's blur on the cut frame |
| "Hold on that deadlock." | shot 6 | 5.9 s; the longest near shot |
| "Carry debris and dust across cuts." | all | dust at 3-4 and 8-9 |

The prompt asked for 2.39:1; the film is 16:9. A cue changes the cut,
not the frame: set the ratio in the settings, not in the text.

## Carry-over lines (copy and change)

- "Dust from the last frame of the previous shot hangs at the left edge
  of this one and clears in half a second."
- "The red shield is at the upper left of the frame in the first frames."
- "Mech on the left, creature on the right, in every shot."

## The trap

- Cues for a cut you did not describe: the model cuts where it likes.
- A carried element in the world section only, not in a shot's head: it
  is dropped at the first cut. Name it in the head of each shot.
- Time codes in place of cues: 27 clips with time codes did not mark
  higher and followed the prompt a little less (`higgsfield-samples.md`);
  use cues on movement, not clock times.
- A prompt for nine shots in one call to a model that gives fewer: the
  cues are ignored. Check the clip limit first.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Veo 3.1 preview models (veo-3.1-generate-preview and the fast and lite ones)
  were shut down on 22 October 2026 in the Gemini API; Google points to Gemini
  Omni Flash (gemini-omni-1.2-flash), 3 to 15 s with native audio [S16406].
- Kling 3.0 image to video: prompt shots as shot n, seconds, words; 1 to 6
  shots, each at least 1 s, summing to the total, 512 characters a shot; up to
  3 Elements written @name, no name inside another; first frame at least 300
  px, up to 50 MB, ratio 1:2.5 to 2.5:1; a last frame needs a first; 720p,
  1080p or 4k, 3 to 15 s, audio native or off [S16410].
- Runway lists 78 models by id, among them kling_4 (3 to 30 s, 720p or 1080p)
  and gemini_omni_flash_1.2 (360p to 4K) [S16409]; per-second credits include
  kling3.0_pro 12 (17 with audio), veo3.1 20 (40 with audio), seedance2_5 480p
  20 [S16408].
