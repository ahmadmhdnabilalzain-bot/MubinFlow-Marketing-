# Accessibility on social: what to set, per post

Verified: 2026-12-13

The legal and design side is in the
[digital accessibility file](../../../compliance/digital-accessibility.md).
This file is the per-post checklist for a social manager.

## When to use, and when not

Use at every post, as part of the
[pre-publish check](../../checklists/pre-publish.md). It is not
optional for a government, health, education or bank client, and is
good practice for all. Do not trust a platform's auto-description or
auto-caption without reading it; both guess.

## What to set, per item

**Alt text** (images, carousels)
- Rule: describe what matters, include the words in the image, keep it
  under about 125 characters. [S5312]
- Start: subject, action, the text on the image. No "image of".
- Depart when the image is data: put the numbers in the caption and
  keep the alt short.
- Trap: pasting the caption into alt text; a screen reader then reads
  it twice.
- Check: run `caption-check.mjs --alt "..."` (run here; see its test).
- Most platforms put alt text in an advanced or accessibility step of
  the composer; where the path is not known, ask the client's admin
  to look it up and log the path in the
  [publishing log](../../templates/publishing-log.md). This pack states
  no menu path it has not read.

**Captions and subtitles** (video)
- Rule: burn in captions for the muted viewer and upload a caption
  file where the platform takes one, so the viewer can resize or hide
  them. [judgment]
- Start: the language spoken; for a bilingual piece two files, one per
  language; check names, numbers and Gulf words.
- Depart when the video has no speech: caption the sound that carries
  meaning (a door, a call to prayer, applause).
- Trap: auto-captions on an Arabic dialect, which are often wrong.

**Text on images and video**
- Rule: contrast and size that survive a bright phone outdoors; do not
  put the only message in a narrow decorative script.
- Start: large sans-serif, 2 lines, safe margins from the platform
  overlay.
- Trap: text over a moving busy shot.

**Hashtags and emoji**
- Rule: CamelCase a multi-word hashtag (#DubaiFoodWeek) so a screen
  reader splits it; keep emoji to 2 or 3, never in the first words.

**Motion and flashing**
- Rule: no flashing more than three times a second; avoid fast strobing
  cuts. [judgment, from general accessibility practice]

**Audio descriptions**
- Rule: when the picture carries meaning the voice does not, say it in
  the voice-over or the caption.

## Per-platform notes

- **Instagram, Facebook, LinkedIn, X**: alt text on images is available
  in each composer; confirm the step on the day.
- **TikTok, Reels, Shorts**: add on-screen text and burned captions;
  confirm the platform's own caption tool before relying on it.
- **Stories**: stickers are not read by screen readers; put the point
  in the caption or the voice.
Not run here: the platforms' composers need a client account.

## Choosing

- **Burned-in captions** fit short video for a muted feed; not a long
  video where a file lets people resize.
- **Caption file** fits long video and YouTube; not a Story, which has
  no upload.
- **Short alt text** fits a photo; not a chart.
- **Caption-as-description** fits a chart; not a decorative image,
  which gets a brief or empty alt.

State in the brief why the choice fits and why the nearest does not.

## Quality gate

Alt text on every image; captions proofed in each language; contrast
read outdoors; hashtags capitalised; no strobing; paths logged.
