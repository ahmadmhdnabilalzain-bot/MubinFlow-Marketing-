# Picture plan (owner approved the four concepts, LEDGER 4jy)

Nothing is generated until the lead says go. Model: Nano Banana 3 through
mf-gemini-relay. Every model call counts against the cap of 25 (4jm).

## Output form and cost

- Cost (lead, maker benchmark page): the 2K tier is 0.0504 USD a picture plus
  a small input allowance. A is about 0.21 USD.
- Each concept is asked for whole, one call each, 2048 by 1152. Layers (PNG
  layers, panels also as layered SVG) come when the adapter can send them.
  Page text stays real HTML; the art holds no lettering.
- Refinements are instruction edits of the chosen picture (keep the rest,
  change one part). Each edit counts as a picture.

## A. Four concept pictures

The two live products are shown only by what the client's lines say they do.
Marketing makes posts, ads, logos, websites and search content. Insurance
Brokers holds client records, renewal reminders, quotations from several
insurers, premiums, commissions and claims. Coming-soon stations show nothing
of their sector.

Pack pages: library/craft/art-ordering.md, library/craft/gpu-studio.md,
frameworks/makers-picture-nano-banana.md (generation-specialist).

### A1: prompt, verbatim

> Wide 16:9 picture, 2048 by 1152. One continuous thread of warm yellow light
> (colour close to #f5d442) travels across the picture and passes through
> eight round ring-shaped stations set in a row, receding in depth. The first
> two stations are lit and warm. The other six are dark, switched off, cool
> charcoal with a plain matte surface. The ground is a clean dark ink-blue
> (close to #10151c), with soft off-white (close to #f4f6f8) only as small
> highlights. Every panel and surface is made of plain blank shapes. Style A,
> night studio, photographic. Brushed dark steel rings with a clear coat, a
> glass bead on the thread, soft contact shadows on a matte black floor, a low
> warm key light and a cool rim light, shallow depth of field, fine film
> grain. The two lit stations each hold a floating flat glass panel facing the
> viewer. The first panel shows a grid of small blank rounded post cards, a
> banner shape and a plain website page outline. The second panel shows rows
> of blank list lines, a calendar-like block, three side-by-side quote cards
> of unequal height and a small shield outline. No people and no lettering
> anywhere.

Asked whole for now. When the adapter can send layers: background, thread,
stations, panels as PNG layers, and the panels also as layered SVG.

### A2: prompt, verbatim

> Wide 16:9 picture, 2048 by 1152. One continuous thread of warm yellow light
> (colour close to #f5d442) travels across the picture and passes through
> eight round ring-shaped stations set in a row, receding in depth. The first
> two stations are lit and warm. The other six are dark, switched off, cool
> charcoal with a plain matte surface. The ground is a clean dark ink-blue
> (close to #10151c), with soft off-white (close to #f4f6f8) only as small
> highlights. Every panel and surface is made of plain blank shapes. Style B,
> editorial paper and light. A matte paper-textured dark scene with large soft
> shadows. The rings are thick folded off-white card with clean edges, and the
> thread is a thin glowing wire. The two lit stations carry layered paper-cut
> panels in yellow, ink and off-white. The first panel is a set of stacked
> post-card shapes, a speech-bubble shape and a browser-frame outline. The
> second is a stack of file-folder tabs, a renewal clock face with plain ticks
> and a row of three comparison sheets. No people and no lettering anywhere.

Asked whole for now. When the adapter can send layers: background, thread,
stations, panels as PNG layers, and the panels also as layered SVG.

### A3: prompt, verbatim

> Wide 16:9 picture, 2048 by 1152. One continuous thread of warm yellow light
> (colour close to #f5d442) travels across the picture and passes through
> eight round ring-shaped stations set in a row, receding in depth. The first
> two stations are lit and warm. The other six are dark, switched off, cool
> charcoal with a plain matte surface. The ground is a clean dark ink-blue
> (close to #10151c), with soft off-white (close to #f4f6f8) only as small
> highlights. Every panel and surface is made of plain blank shapes. Style C,
> architectural and quiet. A vast dark hall seen from low and wide in
> symmetrical perspective, with a polished black stone floor that holds a long
> reflection of the thread. The rings stand like tall gates. Colour comes only
> from the yellow thread and the two lit gates, with soft haze and volumetric
> light. Each lit gate frames a tall translucent panel. The first panel is an
> abstract layout of image tiles and a plain video frame shape. The second is
> columns of blank ledger rows and a stack of document sheets. No people and
> no lettering anywhere.

Asked whole for now. When the adapter can send layers: background, thread,
stations, panels as PNG layers, and the panels also as layered SVG.

### A4: prompt, verbatim

> Wide 16:9 picture, 2048 by 1152. One continuous thread of warm yellow light
> (colour close to #f5d442) travels across the picture and passes through
> eight round ring-shaped stations set in a row, receding in depth. The first
> two stations are lit and warm. The other six are dark, switched off, cool
> charcoal with a plain matte surface. The ground is a clean dark ink-blue
> (close to #10151c), with soft off-white (close to #f4f6f8) only as small
> highlights. Every panel and surface is made of plain blank shapes. Style D,
> abstract data-sculpture. Matte ceramic-white and ink rings on a gradient ink
> background, geometric and precise, like a scientific instrument. The thread
> splits into fine parallel filaments near the first two stations and gathers
> again. The lit stations show solid panels made of simple geometric blocks.
> The first panel uses circles, squares and a bar of blocks that suggest
> posts, ads and a logo mark. The second uses a ladder of blocks that suggests
> records, renewals and claims. No people and no lettering anywhere.

Asked whole for now. When the adapter can send layers: background, thread,
stations, panels as PNG layers, and the panels also as layered SVG.

### Accept rows for each of A1 to A4 (the reviewer looks for these)

1. Eight stations on one thread, two lit and six dark, readable at a glance.
2. Both lit panels show their product's job and nothing else, with blank
   shapes only.
3. No lettering, no figures of people, no numerals anywhere in the picture.
4. The ink ground and yellow thread match the palette; the look fits its style
   line.

## B. After the owner picks one look

Order (LEDGER 4jx): (B) the chosen look is built in Blender as the
station glb with a real camera and clay materials; (C) scene-kit passes
are rendered free on the GPU studio with renderScene: beauty, depth,
normal and object-mask passes of the hero camera; (D) Nano Banana 3
makes the final hero and the poster from the passes, with the chosen
concept as the style reference.

| Slot | Size | References given | Prompt |
| --- | --- | --- | --- |
| B1 hero, desktop EN | 2560x1440 | chosen concept (style), beauty pass, depth
pass | Finish this render as the chosen concept. Keep the camera, the eight
stations, the panels and the thread exactly where the passes place them.
Richer material and light, fine grain. No people and no lettering anywhere. |
| B3 poster, phone EN | 1152x2048 (9:16) | chosen concept, phone beauty pass |
Finish this vertical render as the chosen concept. One lit station large in
the upper third, the thread running down the picture. No people and no
lettering anywhere. |

The Arabic hero and poster are the English ones mirrored (the art
holds no lettering). A separate Arabic call is made only if a mirrored
picture fails review. Each B slot may be redone once (two attempts).

## Count against the cap of 25

- A: 4 calls, one attempt each.
- Spare for owner-requested redo or edit of A: 4.
- B: 2 slots, at most 4 calls with one redo each.
- Total at most 12 of 25.

## Plan review (skills/generation-specialist/checklists/plan-review.md)

- Coverage: the owner's four concepts and two final slots are all served;
  no asset serves nothing. PASS.
- Each asset: model named (Nano Banana 3, 2K tier, mf-gemini-relay);
  no words on screen, nothing to place; accept rows are four each and
  checkable by looking; attempts 1 (A) and at most 2 (B); no person
  shown, so no consent id is needed. PASS.
- Reference roles: B takes passes (layout, camera) and the chosen
  concept (style only); nothing else. PASS.
- The whole: first wave has no dependency; B waits on the pick, the
  Blender build and the passes; the fall-back for a failed B is the
  captured poster of the live scene. PASS.
- Money: A about 0.21 USD plus allowance; the total is the worst case
  of 12 calls, about 0.61 USD plus allowance, inside the cap of 25.
  PASS (cost basis: the lead's figure above, dated 2026-12-11).
- No result is promised; lines are at most 80 characters. PASS.
- Not checked: a signed production plan and the risk screen are the
  generation specialist's own steps, not run here. NOT RUN.
