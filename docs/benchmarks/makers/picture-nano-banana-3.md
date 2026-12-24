# Nano Banana 3: how to write for it

Read 2026-12-24 from Google's prompting guide (Cloud blog, 2026-12-09),
Google's image generation and model pages, fal's guide and fal's eight
endpoint pages. Our words, not theirs. `official` = the maker's or fal's
page says it; `reported` = our own tests or practice. Fields, limits and
price:
[picture-nano-banana-3-road.md](picture-nano-banana-3-road.md).

## Order and form

- Official: write a scene in full sentences, not keywords: subject,
  action, place, composition, then style.
- Official: be specific: say the product's exact material, colour and
  finish; in a text-only run the model has nothing else.
- Official: say what the picture is for.
- Official: for a complex scene, give the steps in order: ground,
  foreground, then the last object.
- Official: say which part of the frame stays empty, and its colour.
- Official: leave quality words ("8K", "award-winning") out; size is a
  field.
- Official: say the positive thing ("an empty street"); keep "no" for a
  clean exclusion (no logos) or a removal.
- Official: the best languages include English and Egyptian Arabic; Gulf
  Arabic is not listed.

## Camera, light and people

- Official: for realism, write a photographer's brief: camera, lens, film
  stock, light and one imperfect texture, with a short avoid line.
- Official: use camera words for composition: wide-angle, macro,
  low-angle.
- Official: name each light source and its direction; to change mood,
  change only light, surface and film words.
- Official: change lens and art style separately, holding likeness and
  wardrobe.
- Official: ask for skin texture (pores, fine lines, freckles), natural
  fabric weave and creases; avoid airbrushed skin, HDR and CGI sheen.
- Official: for people who look pasted on, vary pose and head angle and
  say how the scene's light falls on skin, hair and eyes.
- Official: for packaging, describe the surface physics: curve or crease,
  ink finish, metal rims, condensation.
- Official: give brand colours as HEX beside the name, and name a font or
  give a specimen.

## References

- Official: up to 14 pictures: up to 10 objects kept faithfully and up to
  4 characters.
- Official: name each as "image 1", "image 2", and give each one role:
  talent, palette, props or place, and say what not to copy.
- Official: a real photograph of the real product is the anchor; a
  drawn circle or arrow works if the prompt says what it means and asks
  for the marks to be removed.
- Reported: with 14 pictures small details slipped; at 4 and 8 they held.

## Edits

- Official: name the change first, then what stays, and close with
  "change nothing else".
- Official: point at one thing by position, image number or mark.
- Official: one change a turn; branch from one approved master in one or
  two hops; upscale last.
- Official: use the lightest control that fits: a prompt, then a marked
  picture, then a mask where pixels must stay locked.
- Official: a mask covers the old object, its shadow and reflection, with
  a small margin; keep such edits at 2K or under.
- Reported: even with a mask the whole frame is redrawn; composite the
  approved edit onto the original where pixels must not move.

## Transparent pictures, layers and vector

- Official: ask for "isolated on a transparent background" or omit the
  background; avoid "white", "black", "solid" or "checkerboard" words.
- Official: name floors and plinths only if wanted; say "no cast shadow"
  or ask for a soft semi-transparent contact shadow.
- Official: for layers, name each object or depth, ask to restore hidden
  parts and keep positions; use high thinking.
- Official: match the source ratio to stop layers drifting; layers are
  pictures, so set editable words separately.
- Official: for layered SVG say "layered" and "editable text", and quote
  each copy block with its role.

## Text, grounding and video

- Official: quote every word with its role; unspecified small text
  invites filler.
- Official: the model renders text best if the wording is settled first.
- Official: search grounding takes no web pictures of real people; check
  dates and figures it brings.
- Official: for video or PDF input, say what to take from it and in what
  visual form.
- Official: an image count written in the prompt may be ignored.

## Judging

- Reported: fail a picture with invented text, a moved kept detail or a
  product unlike its photograph.
