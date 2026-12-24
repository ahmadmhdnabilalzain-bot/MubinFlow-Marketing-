# Accessibility

Verified: 2026-12-14 (W3C Understanding pages read today: [S19702]
to [S19707]).

## When to use

Use on every public asset: alt text, contrast, motion and text
settings. This is craft and platform hygiene, not a compliance claim;
no pack file says an asset is "compliant".

## Rules

1. Contrast: see the colour framework; text 4.5:1, large text 3:1
   [S19702], graphics and UI 3:1 [S19706].
2. Alt text: every informative image needs a text alternative that
   serves the same purpose [S1]. Decorative images get empty alt on the
   web; on social, add a short description anyway if the platform
   has the field.
3. Write alt text as: what is shown, then what it means for the
   message, in 1 to 2 sentences, about 125 characters or fewer for the
   web [judgment]. Do not begin "image of". Put text burned into the
   image in the alt text verbatim.
4. Provide alt in each language the post carries. For Arabic posts the
   Arabic alt is primary; English alt goes in the deliverable.
5. Motion: anything that moves automatically for more than 5 seconds
   alongside other content needs a way to pause, stop or hide [S19704].
   Animated banners: play 15 s or less and stop, which also meets
   network rules (see banners playbook).
6. Flashing: no more than 3 flashes in any one second [S19703]. Avoid
   full-frame strobing transitions entirely [judgment].
7. Text spacing: layouts used on the web must survive line height 1.5,
   paragraph spacing 2, letter spacing 0.12 and word spacing 0.16 times
   the font size without clipping [S19705]. Test the component with those
   settings.
8. Colour is never the only carrier of meaning [S1]. Add text or an
   icon.
9. Captions and transcripts for video are set with `video-production`;
   design the caption style so it passes contrast on any background
   (box or outline).
10. Touch targets: on phones 44 x 44 px or more, 48 for the main action and
    icon-only buttons; the WCAG AA figure is lower [S19707] and is not our
    line.
11. Reading order in carousels and PDFs: number slides, keep text live
    in PDFs, tag the PDF where the tool supports it [judgment].

## Method

1. Run the contrast pass and record ratios.
2. Write alt text per asset and per language in the deliverable table.
3. Check motion length, loops and flashes against rules 5 and 6.
4. Done when each public asset has alt text or a decorative mark, and
   every moving asset has a stated duration.

## Worked mini-example

Rimal carousel slide 3. Image shows hands pouring water over coffee with
text "92 C, 30 seconds". Alt (EN): "Hands pouring hot water over ground
coffee in a V60 dripper. Text reads: 92 C, 30 seconds." Alt (AR):
"أيدٍ تسكب الماء الساخن على القهوة المطحونة. النص: ٩٢ درجة، ٣٠ ثانية"
(Hands pouring hot water on ground coffee. Text: 92 degrees, 30
seconds). Numerals follow the client's convention (see Arabic
typography).

## Failure modes

- Alt text that repeats the caption: adds nothing. Describe what the
  caption does not say.
- Keyword-stuffed alt text: it harms screen-reader users.
- Auto-play motion with no stop, looped past the limit.
- Contrast passes on the artboard but not on the platform's dark mode.

## If results are bad, check first

Have the reader panel (`packages/reader-panel`) read the alt text
alone: could they tell what the
post is selling? If not, rewrite.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

- Informative image on the web: alt text that does the image's job.
  Decorative: empty alt. Not a filename or "image of".
- Text burned into a social image: the same words in alt and caption.
  Not alt that describes only the picture and drops the offer.
- Video or banner with motion: a pause or stop, or 15 seconds then
  still. Not a looping decoration beside text.
- A chart or colour-coded status: add labels or icons. Not hue alone;
  the contrast rule covers lightness, not colour naming [S15809].
- A client who asks for "an accessible site": the pack gives craft,
  not a conformance claim; a full audit is theirs to commission.

## Traps

- Contrast measured on the token, not the rendered pixel (see colour).
- Alt text longer than the caption; trim to 1 to 2 sentences.
- Spacing override test never run: fixed-height boxes clip at the 1.5,
  2, 0.12 and 0.16 settings [S15811].
