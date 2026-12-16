# Playbook: a website hero from a Blender scene

Verified: 2026-12-16

## Trigger

A site order's `website-visuals` step needs the hero or a section
picture, and the shape is built in Blender and rendered by Nano Banana 3
(`LEDGER.md` 4jx). Read [Blender scene, then
render](blender-scene-then-render.md) first: it holds the passes, the
references, the drift check and the adapter limits. This file adds only
what a page needs on top. The flow is in
[website order](../../industry-playbooks/website-order.md).

## Inputs

The order file (`org/order-file.json`: read it before work, note its
version in the record), the `website-concept` (the chosen picture), the
business read, the `website-copy` (headline and button words, both
languages), the brand sheet, the Blender scene and its passes, and the
Web Developer's hero slot: widths shown, `sizes`, byte budget.

## Steps

1. Name the hero's one job in a line: what the visitor must understand
   in the first screen. Done when the line is in the plan row.
2. Ask for calm ground. The headline and buttons are live HTML text,
   never pixels, so one side of the frame stays quiet: no detail, no
   bright edge, steady tone. Write the text-safe box into the Blender
   brief as a rectangle in the frame and check it empty in the clay
   beauty before any model call. A start point: the text side about 40
   per cent of the width and 70 per cent of the height [judgment]; the
   Web Developer confirms the real layout. If the concept put the
   headline between two subjects, the box is a departure from the chosen
   concept: the Creative Director approves it before the build (`LEDGER.md`
   4kd). Done when the box is empty in the pass.
3. One scene, one camera per slot. A narrow screen needs its own crop of
   what matters, not the wide picture shrunk [S40211]. Ask Blender for a
   wide camera (16:9 or 21:9) and a tall one (4:5 or 9:16) from the same
   scene, each with its own text-safe box; each is its own render and its
   own drift check. Design the phone one first: most UAE visitors arrive
   on a phone [judgment]; confirm from the client's analytics.
4. Arabic is its own composition. The text side flips (the start side of
   the line is the right in Arabic), so the quiet ground moves with it
   [S40212]. Flip the layout in Blender, never the finished picture:
   a flipped picture reverses any mark, label or dial on the product.
   People and arrows are re-aimed, not mirrored. A stacked phone layout
   (text band on top) does not flip; only what is inside the picture
   does. Say which subject sits beside the text, and keep it the same
   in both editions. Screens drawn as a right-to-left workspace claim
   an Arabic product interface: that is a claim about the product, so ask
   the Account Manager before the Arabic edition shows it. Done when both
   language editions have a clay beauty with the box empty.
5. Prompt through the [prompt method](../frameworks/prompt-method.md) and
   the [passes table](blender-scene-then-render.md). Positive words
   only: say what the quiet ground is ("a plain pale wall on the left
   third"), not what to leave out. Ask for no words, logo or Arabic
   lettering.
6. Hand the Web Developer, per slot, the delivery facts: the widths
   asked and the byte budget. The model gives PNG or JPEG masters; AVIF
   or WebP is the developer's build step, and whether it keeps the
   content credentials is not found: ask. Two slots in two editions are
   four files, one source each in the `<picture>`. The widths, `sizes`
   and budget are the developer's input; never invent them. The LCP
   element is usually the hero image, and its bytes are only one of four
   parts of the wait (server, discovery delay, download, render delay)
   [S40209]. So the developer, not you, sets `fetchpriority="high"` and
   no lazy loading on it [S40210]; do not spend credits on size you
   cannot deliver.
7. Write, for the Copywriter, a plain description of what the picture
   shows (the alt text source) and say whether it is decorative. The
   words are the Copywriter's; Arabic is Modern Standard Arabic
   (`LEDGER.md` 4ke). Describe each edition and crop as it is, quote no
   lettering, and claim nothing the client has not said (for example,
   that a product uses AI).
8. Send the finals to the Creative Director with the text-safe box
   overlaid; its review runs before the owner sees them (`LEDGER.md`
   4kd).

## Accept rows (add to the plan's three or more)

- The text-safe box is empty in the final at every slot and in both
  editions, measured with the overlay.
- Every slot is a render of its own camera; none is a crop of another
  unless the plan says so and the crop was checked.
- The object masks sit on their edges in each slot (drift check).
- The brand colours match the sheet; no lettering came from the model.
- The Web Developer confirmed the slot's width and byte budget in
  writing before the first paid call.
- Counts hold (screens, panels, marks the brief names) at wide and
  phone size; a colour that is meant to be a small share is measured on
  the frame against the brand sheet; the subject reads on a phone view.
- No mark in the picture asserts a claim the client has not made.

## Failure modes

- A wide picture cropped for the phone: the subject becomes a speck.
- Busy subjects across both halves, so the headline sits on detail.
- The finished picture mirrored for Arabic: a reversed label.
- Text baked into the picture for the headline: not editable, not read
  by a screen reader, not translatable.
- Judging the hero on a studio monitor: look at it on a phone, in sun.

## Cost

Two slots in two editions is four renders and four model calls at
least, each counted against the picture cap and the plan's attempts
([write the plan](write-the-generation-plan.md)). Say so in the plan
before the quote.
