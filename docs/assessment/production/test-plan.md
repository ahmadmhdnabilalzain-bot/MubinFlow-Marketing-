# Paid production test plan (for the owner to approve)

Written 2026-12-10 for PQ1 (LEDGER 4cm). Nothing here has been run
or bought. Companion to `quality.md` and `quality-2.md`.

## What is tested

Two fictional brands, no real brand, athlete or person:
- Brand S, a sportswear brand: one running shoe in a dark red and
  white colourway, a plain wordmark on the heel and tongue.
- Brand C, a coffee brand: a ceramic cup, a bag with a printed label,
  a pour, crema and steam.

For each brand: one 15 s film and one 6 s cut, both 9:16, 1080 x
1920, with English and Arabic versions of the on-screen text and
voice-over. The 6 s cut re-uses two shots of the 15 s film plus one
new hook shot. The product is invented; its reference pictures stand
in for the client's own photographs (`media-generation/reference-
method.md`). The test answers the eleven qualities in `quality.md`.

## Steps, models and tools (per brand)

1. **Plan and sheets.** `generation-specialist` writes the plan;
   `media-generation/request-sheet.md` lists every step and its
   worst-case calls (two per step, `attempt-budget.md`); each body is
   quoted with `/estimate` before it is sent. No third attempt.
2. **Reference set.** GPT Image 2.6 (1.75 credits a still): product
   front, three-quarter and back views, plus three scene stills.
   Soul 2.0 (0.12 a still) for one invented character, three to six
   stills (`references-and-consistency.md`).
3. **Storyboard drafts.** Wan 3.0 at 480p, 5 s, audio off (3.75
   credits each): four shots for the 15 s film plus the hook shot.
4. **Finish.** Seedance 2.5 reference-to-video at 1080p, 5 s, audio
   off, ratio 9:16 (80 credits each): five shots, the three product
   references first (`seedance-2-5.md`). The 15 s film is four 3.75 s
   trims of four 5 s takes; the hook is the fifth.
5. **Product composite.** A person lays the generated packshot over
   the plate for the label and wordmark frames in a desk compositing artist
   (`compositing/`); Blender for any 3D hero move
   (`blender/playbook-product.md`). No credits; person time.
6. **Sport extras (Brand S only).** One Genjutsu motion-transfer shot
   at 1080p (60 credits a shot) to test running motion from a real
   reference clip; one Seedance 2.0 4k shot, 5 s (110 credits) to
   read native fps and bit depth. Upscale: not priced; a quote is
   asked before any call (`transformations.md`).
7. **Edit and finish.** `video-editing`: cut to the music, one master
   in the ProRes family, 10-bit 4:2:2; `colour-grading`: one look, match
   and skin, grain and dither; `motion-design`: English and Arabic
   titles and end card in code with real fonts and the real logo
   file; a person who reads Arabic confirms each Arabic row.
8. **Sound.** ElevenLabs: Eleven v4 voice-over in English and Arabic
   (four takes at most), `music_v2_5` instrumental, text-to-sound v3
   effects (6 to 10 per brand); `sound-design` mix and loudness
   check (`loudness-standards.md`).
9. **Export and review.** One master, then 9:16 H.264 files at each
   platform ceiling (`export-and-delivery.md`); the scoring in
   `higgsfield/judging-output.md` on sampled frames at full size
   (product shots at 8 to 12 frames a second), then the blind judge.

## Number of generations, with retries

Per brand, one to two attempts per step:
- Pictures: 9 to 18 (six product and scene stills, three to six
  character stills).
- Drafts: 5 to 10. Finishes: 5 to 10. Per brand 19 to 38 calls.
- Brand S adds Genjutsu 1 to 2 and Seedance 2.0 4k 1 to 2: 21 to 42.
- Both brands: 40 to 80 picture and film calls.
- Audio, per brand: voice 8 to 16, music 2 to 3, effects 12 to 20.

## Credit cost in AED

Rate used: AED 3.6725 to the USD (the peg). A credit is USD 0.049 on
Plus (AED 0.180) or USD 0.043 on Ultra (AED 0.158) from the plan
prices in `pricing-and-estimates.md`. The pack's finance-team rate
overrides this if the owner uses another.

| Item per brand | Credits, low | Credits, high |
|----------------|-------------:|--------------:|
| Pictures (stills, character) | 11 | 22 |
| Drafts, Wan 3.0 480p | 19 | 38 |
| Finishes, Seedance 2.5 1080p | 400 | 800 |
| **Brand C** | **430** | **860** |
| Brand S extras (Genjutsu, 2.0 4k) | 170 | 340 |
| **Brand S** | **600** | **1,200** |

- Both brands: 1,030 to 2,060 credits. With the pack's 20 per cent
  reserve: 1,240 to 2,470 credits.
- In AED: 1,240 x 0.158 = about 196; 2,470 x 0.18 = about 445. The
  generation range is **AED 195 to 445**.
- ElevenLabs at list prices (`elevenlabs/pricing-and-quotas.md`,
  whole-minute billing assumed): voice 5,600 characters at USD 0.08
  per 1,000 is USD 0.45; music 4 to 6 takes at USD 0.15, USD 0.60 to
  0.90; effects 24 to 40 calls at USD 0.12, USD 2.88 to 4.80. Total
  USD 3.93 to 6.15, **AED 14 to 23**.
- **Total usage: about AED 210 to 470.**
- Not in that range: the plan months if no plan is held. 1,240 to
  2,470 credits does not fit one Plus month (1,000 credits, USD 49,
  about AED 180); Ultra (3,000 credits, USD 129, about AED 474)
  does. Free ElevenLabs forbids commercial use, so Starter (USD 6,
  about AED 22) or Creator (USD 22, about AED 81) is needed. Person
  time for steps 5 and 7 is not priced.
- Caveats: Seedance 2.5 4 s and 3 s pricing is not on the page, so 80
  is used for every shot; the API door may be cheaper (the floor
  quoted is USD 0.1177 a second, about AED 2.16 for 5 s, against AED
  14.40 at 80 credits) and the two do not reconcile; a quote with
  `/estimate` on each body decides, and the plan stops at the ceiling
  the owner approves. The attempt cap makes the high figure the true
  ceiling per piece.

## How a blind judge compares the result with the category

1. **Benchmark set.** The owner picks, in private, three recent
   Gulf social films per category from global brands. Names stay out
   of the repository and out of the judges' view; only the clips are
   used, at the same ratio and cropped or cut to 15 s and 6 s.
2. **Blind pack.** Per category, our 15 s film and 6 s cut and the
   three benchmark clips are shuffled, renamed with codes, loudness
   matched, with no captions that give the maker away. Whoever builds
   it holds the key; judges never see it.
3. **Judges.** Three, not told how many are AI: a post-production
   professional, a brand marketer, a native Arabic reader. Each
   watches full-screen on a phone and a monitor, sound on and off.
4. **Scores.** Each judge scores every clip 0 to 3 on the eleven
   qualities that show on screen (1 to 9 and 11, from the clip
   alone), adds "would this run on a global brand's channel" yes or
   no, and guesses which clips are AI. Scores are written before the
   reveal.
5. **Reading.** A quality is **Match** if our mean is within 0.25 of
   the benchmark mean, **Beat** if more than 0.25 above, otherwise
   **Gap**. The test passes if at least 9 of 11 qualities are Match
   or Beat, no judge scores product fidelity 0, and the "would run"
   yes rate is at least that of the weakest benchmark clip. The AI
   guess rate is reported, not a pass mark. A tie is "not matched".
6. **Output.** A table of means per quality per brand, written in a
   private owner file (not in the public repository); verdicts in
   `quality.md` are then updated from measured results, and the
   measured fps, bit depth, wall times and defects go into the packs.

## Stop rules

Stop at the credits the owner approves; no third attempt on any
step; no real person's likeness; a zero on product fidelity or legal
rejects a shot whatever else it scores; every Arabic row waits for a
reader. Nothing here claims compliance, certification or regulator
acceptance.
