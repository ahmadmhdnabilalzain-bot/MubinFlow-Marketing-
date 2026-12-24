# Sound off

Verified: 2026-12-14

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read to test a film muted and to cut so it holds with no sound. The
step-by-step of sound-off editing and of hook variants is in the
[video-editing](../../video-editing/SKILL.md) pack (its sound-off and
variants file); this file is the editor's test and its limits.

## Why

Many short vertical films are seen with the sound off [judgment].
TikTok lists sound or music among its basics and asks for captions or text
overlays to give an ad context [S2]. Treat both as true: a film must work
silent and be better with sound.

## The test (do it for every rough cut)

Run this for every plan, including a second plan for the same job.

1. Render the draft with the audio muted (the suite's `render`, mode
   `draft`).
2. List what the sound carries: every claim, number, name, price, call to
   action, and every beat that depends on a sound (a drop, a stinger).
3. For each, find its visible carrier: a title, a caption, or a shot that
   shows it. Done when the list is 100 per cent carried.
4. Watch the first 48 frames muted. Say in a sentence what the film is
   about. If you cannot, change the opening.
5. Watch the whole film muted for beats that now do nothing: a joke, a
   sting. Give each a visual equivalent or cut it.
6. Write the result in the `rough-cut`'s `openIssues` if anything is open.

## Mandatory elements in a short bumper

The legal line, the price, the name and the call to action must each be
on screen for their full reading time ([reading time](reading-time.md))
while the film is muted.

1. Compute each element's reading time first, then sum them against the
   film length; elements may share a frame range only if they are read
   one after another or sit in separate zones and each still gets its
   full time.
2. If the sum does not fit, shorten the element (not the claim's
   meaning) or lengthen the film; a change of length is a plan change.
3. Never carry a mandatory item by voice alone; its visible carrier is a
   title or a caption.
4. Write the sum, element by element, in the `rough-cut`.

## Limits of what you can say

You cannot hear. A beat that depends on a sound is judged from the
voice asset's timing and the sound pass; the `quality-reviewer`'s
viewer confirms by hearing. Write `automated check` for the final
listen.

## Captions

- Burn captions into the vertical master where the plan says so; add a
  sidecar file for platforms that take one. Burned-in text cannot be
  switched off or resized, so it is not the only provision for access [S5].
- Caption the speech as spoken: Gulf speakers mix Arabic and English; do
  not translate it away.
- Time and break by [reading time](reading-time.md).

## Failure modes

- Captions that carry the voice but no hook in picture.
- A number spoken but not shown.
- A sound-led joke with no picture: remove or add a shot.
- Subtitles under the platform's interface.

## Traps

- Counting a caption as carrying a beat that is a sound effect.
- A claim on screen for fewer frames than its reading time.
- Testing muted only on a desktop screen: test it on a phone, where the
  platform's own buttons cover the lower part of the frame.
- A muted film that makes sense but has no reason to be watched.

## Choosing

- **Full burn-in captions** fit a speech-led film seen muted; **a few
  titles** fit a music-led film with a short claim.
- **A visual equivalent** fits a joke or a sting that the sound carried;
  **cutting the beat** fits one that cannot be shown.
- **One test per rough cut** fits any film for a feed; a film for a
  cinema screen or a venue with sound on skips the muted test and says so
  in the note.
- **A sound-on-only hook** fits no feed film; if the opening needs sound,
  change the opening, not the test.
