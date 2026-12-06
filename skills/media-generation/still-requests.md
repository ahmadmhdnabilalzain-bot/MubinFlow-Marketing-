# Requests for still pictures

Verified: 2026-12-06

A still is the cheapest component and the one that fixes the look
for everything after it. Write the still request as if it were the
only chance, because under the budget it nearly is.

## The anatomy

Order, from the makers' own guides: the photographic template from
Google is type of shot, subject, setting, light, camera angle and
lens [S27]. Black Forest Labs asks for subject, setting, style,
lighting and composition, and says to refer to input images by
position ("image 1", "image 2") [S28]. Use one order for every model
and adjust the wording to the model's guide:

1. Type of picture (photographic product shot, flat lay, interior).
2. Subject: what it is, in two or three fixed visual facts.
3. Action or state (steaming, closed, arranged).
4. Setting: surface, background, props.
5. Light: direction, softness, time of day.
6. Camera: angle, distance, lens, depth of field.
7. Style: documentary, editorial, clean catalogue.
8. Composition and clean space: where the renderer will lay words
   (see never-in-a-request.md).
9. Exclusions, written as things to leave out.
10. Size and aspect ratio, set in the parameters, not the prose.

Done when each of the ten is answered or deliberately empty.

Keep the request plain. Long lists of quality words ("8k, masterpiece")
add nothing a guide recommends. [judgment]

## Exclusions

Google's Veo guide says to describe what you do not want as a noun
list ("wall, frame") rather than "no walls" [S24]. That guide covers
video; apply the same habit to stills unless the model's own page
says it has a negative field. Black Forest Labs has a page on working
without negative prompts [S28]: read the model's page and, if it
takes none, state the wanted scene positively (a "clear, empty
white surface") instead. [judgment]

## By subject

### Product on clean background

- Start from the client's photo when the model takes references.
  Marketing Studio Image takes up to 16 URLs for editing when prompt
  enhancement is off; with enhancement on it needs a preset and one or
  two images, product first [S22]. Use enhancement only with a preset
  the brief names; otherwise keep it off so the wording stays yours.
- Request: edit the photo (image 1): same product unchanged, new
  surface and light. Name what must not change: shape, colour,
  label, proportions.
- Aspect: the destination's, set in the field. Marketing Studio takes
  1:1, 3:2, 2:3, 4:3, 3:4, 16:9, 9:16 and 21:9 [S22].
- Quality field: use `medium` unless the picture is the final
  deliverable at large size; the tiers are `low`, `medium`, `high`
  [S22]. Which costs more: read the estimate. [judgment]

### Food

- Real dishes: use the client's photograph as reference. A generated
  dish is not the menu item and is a claim problem.
- Generated is acceptable for mood only: steam over a neutral plate,
  ingredients scattered, a table setting without the dish named.
- Fix: light from the side or behind, shallow depth, one hero item.
  Specify the state (freshly poured, cut open). Avoid counts.

### Interior and property

- Never generate a real property or a unit for sale: the buyer will
  compare it with the real thing. Use photographs; generate only
  abstract textures or lifestyle plates with no claim attached.
- If the brief asks for a staged room, state it is illustrative and
  take the claim to the compliance pack before the request.

### People

- A person with no likeness on file: describe by role, clothing
  and setting, never by resemblance to anyone. Give two or three
  fixed features if the person must repeat across pieces, and see
  references-consistency.md.
- Keep hands in pockets, behind objects or out of frame. Keep to one
  or two people. Backs, silhouettes and side views are safer than
  close faces looking at camera, which expose small errors.
  [judgment]
- Dress and setting: say exactly what is worn and where, in plain
  terms. Models fall back on clichés when left alone. Check frames
  for cultural error before release.
- A real person (founder, staff, a customer): consent on file or no
  request (never-in-a-request.md).

### Abstract backgrounds

- Describe colour fields, gradient direction, grain and light, never
  objects. State "empty, no objects, no text" in the exclusions.
- Ask for the destination aspect and 1k or lower; backgrounds scale
  with the renderer.
- Brand colour: describe the mood, then match the exact colour in the
  renderer. Models drift on exact colours.

## Seeds

Soul 2 takes a seed from 1 to 1,000,000, random by default [S21].
Record the seed in the sheet. A seed with an unchanged request is for
reproducing a result, not for retrying: on a changed request it
helps only to hold the rest steady while one thing changes. [judgment]

## Worked request (fictional client: Rimal Roastery)

Brief: square product still of the real 250 g coffee bag on a
terracotta surface, space on the right for the renderer's price panel.
Assets held: product photo of the bag (front, even light).

- Model and mode: Marketing Studio Image, edit, enhancement off,
  quality medium, resolution 2k, aspect 1:1 [S22].
- References: product photo as image 1.
- Request text: "Photographic product shot. Edit image 1: keep the
  coffee bag exactly as in the photo, same shape, colour and printed
  design. Place it on a matte terracotta surface in the left
  two thirds of the frame. Soft window light from the left, gentle
  shadow to the right, shallow depth of field, eye-level camera, plain
  warm wall behind. Keep the right third of the frame empty and
  uncluttered. Leave out: extra bags, hands, steam, text, labels
  other than those on the bag, logos."
- Why this lands: the bag comes from the photo, the empty third is
  asked for in positive terms, exclusions are nouns.
- Judge: the bag's printed design against the photo, as described by
  the analysis (judging.md).
