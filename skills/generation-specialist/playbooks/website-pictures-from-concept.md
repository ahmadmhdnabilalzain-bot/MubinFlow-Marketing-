# Playbook: website pictures from the chosen concept

Verified: 2026-12-16

## Trigger

A site order's `website-concept-pictures` or `website-visuals` step needs
pictures (`LEDGER.md` 4kp, 4kq, 4ku). The picture model makes them
directly from a picture prompt; there is no Blender layout first.
Blender is used only where a real object must keep its exact shape (a
client's product packshot): [Blender scene, then
render](blender-scene-then-render.md) and the
[Blender packshot](../../blender/website-product-hero-scene.md). A grey
clay layout is never copied into the picture model. The flow is in
[website order](../../industry-playbooks/website-order.md).

## Inputs

The `website-concept`, the business read, the `website-copy` (headline
and button words, both languages), the brand sheet, the owner's or the
client's references, the Web Developer's slots: widths shown, `sizes`,
byte budget.

## Steps

1. **Five concept pictures.** The Creative Director writes five distinct
   concepts for the landing page. Turn each into one picture prompt
   ([prompt method](../frameworks/prompt-method.md)): subject, setting,
   light, framing, style, exclusions. You review every prompt before a
   paid call and record a verdict per concept; the last is `agree`.
   One picture per concept, five in all. Done when five prompts are
   `agree` and the plan holds five calls.
2. **Words stay out.** Words a visitor reads or clicks (headline,
   buttons, prices, legal lines) are live text in code, never pixels. A
   picture may carry a decorative word (a brass plate, a label); list
   each word in the plan and check its spelling letter by letter before
   the picture goes on. Do not ask the model for the headline.
3. **The Creative Director chooses.** It ranks the five against the
   references and gives each `premium` or `not premium`; a `not premium`
   picture returns. The owner and the client do not approve here. If
   none is `premium`, the five are retired, not polished, and five new
   concepts start; words, logic and legal text carry over.
4. **Plan the set from the winner.** The list of pictures follows where
   each is used on the page and how many elements move there: hero wide,
   phone, Arabic, one per section, share images. Each moving element is
   its own layer. Done when each plan row has the page, the slot, the
   assets and the count of moving elements, and the count equals the
   layers.
5. **Edits, never redraws.** Every picture after the base is an edit of
   a picture already made, on the same base so the layers line up. An
   edit prompt names only what changes and says what must stay as it is.
   An approved picture is never redrawn from zero: a redraw changes the
   frame and breaks the layers. A phone picture is its own frame of the
   same base, made by an edit, not the wide picture shrunk [S40211]. The Arabic
   edition is an edit that moves the calm ground to the start side of the
   line (the right in Arabic) [S40212]; the finished picture is never mirrored,
   because a flip reverses any label or dial on the product.
6. **Calm ground.** One side of the frame stays quiet for live text: no
   detail, no bright edge, steady tone. A start point: the text side
   about 40 per cent of the width and 70 per cent of the height
   [judgment]; the Web Developer confirms the real layout.
7. **Hand-off.** Per slot, give the Web Developer the delivery facts:
   the widths asked and the byte budget. The model gives PNG or JPEG
   masters; AVIF or WebP is the developer's build step. The widths,
   `sizes` and budget are the developer's input; never invent them. The
   hero is usually the LCP element and its bytes are one of four parts
   of the wait [S40209]; the developer, not you, sets
   `fetchpriority="high"` and no lazy loading on it [S40210]. Write, for
   the Copywriter, a plain description of what each picture shows (the
   alt text source) and say whether it is decorative.
8. **Approval.** The Creative Director approves the set. After it,
   `website-motion` follows: animation concepts for the approved layers,
   never before them.

## Accept rows (add to the plan's three or more)

- Five concept pictures, one per concept, each prompt `agree` before a
  paid call.
- The chosen picture is `premium` and rank 1; the set is its edits.
- Every picture after the base is an edit of one already made.
- Each moving element is its own layer and the plan's counts match.
- Every word in a picture is listed and checked for spelling; no
  headline, button, price or legal line is in a picture.
- The calm ground is empty at every slot and in both editions.
- The Web Developer confirmed the slot's width and byte budget before the
  first paid call.

## Failure modes

- A grey clay layout copied into the picture model.
- Text a visitor reads drawn into a picture.
- An approved picture redrawn from zero: the layers drift off the base.
- The owner or the client shown the set to approve what the Creative
  Director approves.
- A rejected look polished instead of retired.
- A wide picture cropped for the phone: the subject becomes a speck.
- The finished picture mirrored for Arabic: a reversed label.
- Judging the hero on a studio monitor: look at it on a phone, in sun.

## Cost

Five concept pictures, then the set: each edit is a call. Count them
against the picture cap and the plan's attempts ([write the
plan](write-the-generation-plan.md)) and say so in the plan before the
quote.
