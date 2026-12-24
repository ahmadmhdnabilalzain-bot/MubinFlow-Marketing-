# The picture side of a dub

Verified: 2026-12-14

Read when a signed film needs an Arabic version (or an English one from an
Arabic film) with a new voice: conforming the picture to the new voice,
syncing any visible mouth, and timing subtitles and on-screen text. The
voice side is the `sound-designer`'s: casting, register (formal Modern
Standard Arabic; a dialect only when the client asks, never a generated
Emirati dialect in an ad, 5az),
direction, performance and mix, delivered as a `sound-pass`. You take its
stems and phrase table; you do not direct, re-time or speed the voice.
A line of Arabic on screen passes the Arabic gate with its Opus second
check before release (4me, 4mn); the reader panel alone passes nothing.

## When to use it, and when not

Use it when the voice changes and the picture stays. Do not use it for a
film that is only subtitled (that is
[words and captions](../playbooks/words-and-captions.md)) or for a new
film in another language (that starts from the plan). Do not use it to
repair a script that does not fit: a line too long for its shot goes
back to the `copywriter`.

## First: which of three cases

- **A. Voice-over, no visible speaker.** No lip-sync. Work is timing:
  conform cuts and titles to the new phrases. This is most generated
  film. Start here.
- **B. A visible speaker, mouth readable.** Sync matters. Choose in order:
  (1) hide the mouth in the dubbed cut (a cutaway, a back or side view, a
  hand over mouth, a product in front); (2) match key mouth shapes by
  where the phrase sits; (3) ask the `generation-specialist`, through the
  Creative Director, for the shot made again with the speech made in it by
  Muse Video 2 or Happy Wan with the recorded voice (a new `rough-cut`
  version). No lip-sync tool moves a mouth on a finished clip.
- **C. A real person on camera, dubbed with another voice or a generated
  voice.** A person's face with a voice they did not speak is a likeness
  question first. Stop and ask the Creative Director to rule with
  compliance (generated content and people-in-media files in
  [compliance](../../compliance/SKILL.md)); a real doctor, founder or
  customer is never dubbed or lip-synced without their written consent on
  record. Cut nothing until the answer.

## Conform: the arithmetic

The picture is locked and the voice is fixed, so the difference between
the two languages has to go somewhere. Measure it; do not assume that
one language runs longer. [judgment]

1. For each phrase, take the source phrase's frames from the locked cut
   (start, end, length) and the dub phrase's frames from the voice file's
   silence gaps of 0.2 s or more
   ([cut to voice and music](../playbooks/cut-to-voice-and-music.md)).
2. Overrun = dub length minus source length (negative is slack).
3. Slot = frames from the phrase's start to the next phrase's start, minus
   a 6-frame floor gap (0.25 s at 24 fps) between phrases. [judgment]
4. If dub length is within the slot, the phrase fits; keep the cut. If
   not, absorb the overrun in this order, none of which moves a cut: (a)
   the gap after it, down to the floor; (b) start the phrase up to 6
   frames after its cut, or lead into the next cut by up to 8 frames (an
   L- or J-cut); (c) the hold at the end, if at least 24 frames remain
   after the last word; (d) ask the `sound-designer` for a tighter read,
   at most 8 per cent faster than natural [judgment]; (e) a copy change
   from the `copywriter`.
5. If a phrase still does not fit, the picture must give: any change that
   moves a cut or retimes a shot is a new `rough-cut` version that
   re-opens the three passes ([picture lock](picture-lock.md),
   [change after lock](../playbooks/change-after-lock.md)). Offer (d) and
   (e) first; they cost less.
6. Never retime the picture to fit a voice by more than 5 per cent, and
   never to fit a speaker's mouth ([speed and time](speed-and-time.md)).

### Worked example (fictional, Rimal Roastery, 24 fps, 360 frames)

English phrases: P1 8 to 70 (62), P2 84 to 176 (92), P3 200 to 262 (62),
end line 300 to 336 (36). Arabic phrases measured: P1 74, P2 88, P3 80,
end 40. Overruns: +12, minus 4, +18, +4.

- P1 starts at 8 and ends at 82; the gap to P2 was 14 and the floor is
  6, so P2 can start at 88, 4 frames after the English start (84). Cut
  s03 stays on 84; the first Arabic word lands 4 frames after the cut,
  inside the 6 allowed.
- P2 runs 88 to 176: it ends where the English did.
- P3 starts at 200 and runs 80, ending 280. The end line is 40 frames,
  and the film needs 24 frames of hold after it, so it must end by 336:
  it starts at 296, a lead of 4 frames into the end card (inside the 8
  allowed), and the gap after P3 is 16, above the floor.
- Result: every phrase fits its slot and the floor gap, the end holds 24
  frames, and no cut moved. The overrun was 34 frames (9.4 per cent of the
  film) and it cost no picture, because the English had gaps. The test is
  the fit, not the sum: state both numbers in the `video-deliverable`.
- If P3 had run 100 frames, it would end at 300; the end line would start
  at 306 and end at 346, 10 frames past its limit of 336. Ask the
  `sound-designer` for a read at most 8 per cent faster (93 frames: it
  would still end 3 past), then
  the `copywriter` for a shorter line. Moving the end card is the last
  resort and a new version.

## Sync of a visible mouth (case B)

- Human tolerance is uneven: sound ahead of the picture is noticed more
  easily than sound behind it. ITU-R BT.1359 puts the detectable limits
  at about 45 ms for sound early and 125 ms for sound late, and the
  acceptable limits at about 90 ms and 185 ms [S22]. Working rule at 24
  fps (one frame is 41.7 ms):
  a voice no earlier than 1 frame and no later than 3 frames against the
  mouth's movement. [judgment]
- Sync is made at the closures: Arabic lips close for ب (b), م (m) and و
  (w) rounding, and open wide for long vowels; find the frame the lips
  close and the frame they part, and place the dub's closing consonant on
  it. Sync the first and last mouth movements of each phrase and two
  closures in between; do not try to match every syllable.
- If no word in the phrase has a closing consonant at the right place,
  move the cut so the mouth leaves the frame before the unsynced word, or
  cut to the listener, the product or the hands for that word (a cutaway
  of 6 to 12 frames).
- A generated mouth drifts ([faults](generated-faults.md)): check it at
  the shot's middle, where it is cleanest, and write the frames you
  synced. Say "synced to 2 frames at 4 points" only if you looked at all
  four at speed with the sound on.
- Judge at phone size and with the sound on: a close at laptop size looks
  fine and fails at arm's length, and the reverse.
- Never mirror the picture to fit right-to-left layout: logos, text,
  faces and clocks flip. A mirrored product shot is a different product.

## Subtitles and on-screen text in the Arabic version

1. Take the strings from the approved `copy-deliverable` and the
   `arabic-brand-sheet`; do not translate yourself, and do not shorten a
   claim, price or call to action.
2. Re-time every line from the dub's phrases, not the source's: in 0 to 3
   frames before the first word, out 6 to 12 frames after the last, and
   never less than the Arabic hold ([reading time](reading-time.md)).
3. Use the stricter of the phone limit and the television limit for
   subtitles. The reading-speed and line-length table is in
   `video-production` captions; the phone limit governs vertical film.
4. Text baked into generated pictures cannot be translated; if a shot has
   garbled or source-language text in frame, cover it, crop it, or return
   the shot, as in the source version.
5. Right-to-left layout: titles right-aligned or centred as the title
   sheet says; arrows, progress bars and slides move right to left; a Latin
   word or number in an Arabic line keeps its direction [S17][S18], and a
   price like "AED 138" is set as one unit and looked at in the render.
6. One language burned in per version unless the plan says two; the other
   goes in a sidecar file or the post copy. Name files by version and
   language (`v2-ar`, `v2-en`).
7. Confirm: a Claude Opus read-back of each line in the render, not only in a
   list,
   matches the script, and the lines have passed the gulf-reader's
   attested-usage check (`../../gulf-reader/frameworks/attested-usage.md`). Mark
   `check pending` until they have.

## What does not change, and what does

Not changed: shots, order, in and out, speed, join kinds, the cover (unless
the cover carries words), the beat grid unless the music is re-cut.
Changed: the voice stems, title strings and timings, subtitle files and
the cover's text. If any shot, in or out changes, it is a new version.
Measure both film lengths: they match to the frame unless the plan says
otherwise.

## Failure modes

- A voice that starts on the cut, then drifts: the phrase table was from
  the source language. Rebuild it from the dub.
- A dub phrase that fits by being rushed: the performance, not the
  picture, pays; send back, do not accept.
- Titles that stay at the source's frames and vanish before the Arabic is
  read.
- A subtitle that covers the mouth in a speaking shot.
- An English number or brand word read wrongly by the voice: note it for
  the `sound-designer`; do not patch in the cut.
- A mirrored shot to "feel right-to-left".

## Check before delivery

Two versions, same length in frames; every phrase inside its slot and the
floor gap; end holds at least 24 frames; every mouth shot synced to the
working rule or hidden; every Arabic line looked at in a render; Arabic
confirmed or `automated check`; stems equal the film's frames.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

- **Case A (voice-over, no visible speaker)** fits most generated film:
  conform cuts and titles to the new phrases; no lip-sync.
- **Case B (visible mouth)**: hide the mouth first (a cutaway, a back
  view, a hand, a product), match key mouth shapes second, ask for the
  shot made again with its speech in it third.
- **Case C (a real person's face, another voice)** is a likeness question
  first: stop, and ask the Creative Director to rule with `compliance`;
  written consent is on record before anything is cut.
- **The voice is never sped or re-timed by the editor**; the picture
  conforms to the voice, and the Arabic text holds are retimed from the
  new phrases.
