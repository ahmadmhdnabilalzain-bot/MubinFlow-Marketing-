# Small-screen composition

## When to use

Use for every asset that will be seen on a phone, which is almost all
social and display work. Skip it for large-format print, where distance
rather than screen size sets scale (see print basics).

## The method

1. Preview at real size: a 1080 px wide canvas shown at 360 px wide is
   one third scale. Judge there, not zoomed in.
2. Stop the thumb with one of four devices, chosen in the brief:
   a human face looking at or past the viewer; a number or price too
   big to miss; a visual contrast break from the feed around it; a
   question or tension in the first line [judgment].
3. Put the stopping device in the top 40% of the frame and clear of the
   platform's overlays (zones from `platform-specs`).
4. Keep copy to what survives at 360 px: headline at most 7 words in
   English, 6 in Arabic; one supporting line; one call to action
   [judgment].
5. Size the smallest text to at least 24 px on a 1080 px canvas, which
   is 8 px at 360 px wide [judgment]. Prefer 32 px or more for anything
   the viewer must read.
6. Touch targets on web components: 44 x 44 CSS px is the WCAG 2.2
   AAA figure (2.5.5); the AA figure (2.5.8) is 24 x 24 [S1]. Design
   to 44.
7. Test in grey: desaturate. If the first-level element vanishes, it
   was relying on hue alone. Done when it still leads.

## What stops a thumb, and when not to use it

- Faces: strong in lifestyle, weak for products people do not feel
  anything about (boilers, VAT services). Use a number or a diagram.
- Bold colour fields: strong when the feed is full of photography, weak
  inside an already loud category (food delivery).
- Text-only cards: strong for opinion and for news, weak for visual
  products. Keep under 25 words [judgment].
- Motion: strong in video and animated banners, but motion in the first
  second counts only if the still frame also works, because many feeds
  show a frozen preview.

## The first-frame rule

Treat frame one of every carousel, video cover and animation as a
standalone ad. If the first frame cannot carry the message or the
curiosity, the rest never gets seen.

## Worked mini-example

Brief: Rimal Roastery, new Ethiopian beans, feed post. Device chosen:
contrast break plus number. Canvas 1080 x 1350, deep green field
#12372A, cream headline "7 days from roast to door" at 88 px, with
"7" at 300 px in amber #F2A33A as the focal point, top 40% of frame.
Bag photo bottom half. Smallest text, the origin note, 32 px. At 360 px
the "7" is 100 px tall: readable from arm's length. Done.

## Failure modes

- Designed at 100% zoom on a monitor, then unreadable on a phone. Always
  preview at 360 px.
- Text near edges clipped by rounded corners or overlays.
- Low-contrast grey captions inside photographs.
- Over-crowding for "value". Cut to the one message first; add back
  only what the brief requires.

## If results are bad, check first

Thumb-stop rate and 3-second views point to the first frame; click rate
points to the call to action and offer. Ask the measurement owner which
number is weak before redesigning (see `measurement`).
