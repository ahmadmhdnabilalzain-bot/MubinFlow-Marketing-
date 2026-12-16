# Site-v3 pictures R1 and R2: creative director review

Role: creative director agent. Method: `frameworks/critique-method.md`
(brief fit, hierarchy, legibility, craft, distinctiveness, risk), my
kill tests (`site-v3-route-review.md`, section 3) and the accept rows in
`site-v3/PICTURES.md`. Pictures read: `site-v3/concepts/r1.jpg` and
`r2.jpg` (branch `claude/site-v3`, commit 63043bcf1, 2720 by 1530).
Nothing generated; no paid call. I looked at each picture full size and
reasoned about a thumbnail and a phone crop.

Scope of this critique: does each picture serve the business read and
the owner's bar ("capable, we want to work with them"), and is it a sound
base for the Blender build (LEDGER 4jx). Taste notes are reframed as
goals.

## Recommendation

Take **R1** to the Blender build, with the fixes in section 4. Keep R2
as the alternate, not the lead. No round 2 is needed: both pictures
follow their prompts, and every defect below is fixed in the Blender
scene or in the finishing prompt (exact line in section 4), where it
costs no extra model call.

## R1 The product is the hero

Right:
- Brief fit: says "real software for two jobs" at once. Left screen:
  post cards, a wide banner block, a website outline, a draft queue
  with ticks. Right screen: client list, a renewal grid, three quotation
  cards of unequal height, a claims column.
- The tension is answered in the picture: the dot ends its trail on a
  lit tick, and the waiting cards hold empty boxes. "Done, then
  approved" reads without a word.
- The Insurance screen stays still, as I asked (no AI claim there).
- No people, no lettering, no numerals. Bars stand for text.
- Legs: the left screen alone crops to a clean phone poster.

Wrong:
- Palette and hierarchy: the screens are large pale-grey fields, so the
  eye lands on two bright rectangles, not on the yellow. Yellow is a
  few small marks. Accept row 4 ("ink ground and yellow") is only
  partly met. Pale grey also flattens the screens into wireframes.
- Form: tall portrait stands read as shop signage, not as the
  workspace a manager opens on a laptop or a phone.
- Count: the dark panels behind number about eight and sit half hidden
  behind the screens. Accept row 2 asks for "six waiting" at a glance.
- The yellow dot and trail are the whole AI story and are small;
  at thumbnail size it reads as "two dashboards".
- Distinctiveness: remove the logo and it is any dark SaaS hero. The
  tick-and-trail is the only ownable part.

Accept rows: 1 pass (software yes; AI at work weak). 2 partial (two
live clear, six not counted). 3 pass. 4 partial (palette).
Kill test (visitor says what each screen does in five seconds): **pass**.
Squint test: two bright slabs, empty centre: acceptable for a page whose
headline sits between them.

## R2 The AI team

Right:
- The approval answer is the strongest of the two: each hub sends its
  cards along a lane to a square gate with a tick, and approved cards
  rest in a stack beyond it. "Work, then check" is plain.
- Two lit hubs, dark ones around them, cards that match the products:
  post cards and a banner (left hub); folder tabs, calendar, shield
  (right hub). Rows 2 and 3 pass in spirit.
- Palette: ink ground and yellow, a real match for row 4. Depth and
  light have the richer look; it is the more striking frame.
- Better than R1 for a live scene: lanes, travelling cards and a camera
  move are natural motion.

Wrong:
- Round workers with glowing eyes swarm the second hub. They read as
  small robots, which the business read forbids ("the AI is shown doing
  a task, never as a robot"). They also put an AI claim on the
  Insurance side, the gap I flagged in the route review.
- The second hub is a chip with pins on a circuit-trace floor. The
  whole picture reads as a circuit board or a factory line more than
  as business software; the card icons are small and read late.
- The first hub is a gold crystal block. Gold and glass lean toward
  jewellery, the round 0 error in a quieter form.
- Count: about seven dark hubs, not six; two are cut by the frame.
- Distinctiveness: remove the logo and it is a generic AI graphic. Only
  the gates and the approved stacks are ownable.

Accept rows: 1 partial (technology yes; "software for a business" no).
2 partial (seven dark). 3 pass. 4 pass.
Kill test (visitor says "the work is checked before it goes out"):
**narrow pass**; a visitor can as easily say "a circuit board". The gates
carry the pass and the robots and chips pull against it.

## Side by side (critique order)

| Step | R1 | R2 |
| --- | --- | --- |
| Brief fit | strong: real software | medium: AI team, approval |
| Hierarchy | pale slabs first | lit hub, then gate: better |
| Legibility, phone | left screen crops well | hub and gate crop well |
| Craft | soft, flat, grey | richer, but chip and eyes |
| Distinct | low, tick and trail | low, gates and stacks |
| Risk | none new | robots, Insurance AI claim |

R1 wins on brief fit and risk; R2 wins on picture and approval. The
owner's complaint about round 0 was "nothing about technology"; R1 shows
the technology as the product, R2 shows a metaphor for it. The risk
column decides: R2's flaws are claims the client has not made.

## Blender scene fixes

For R1 (the base):
1. **Screens**: landscape, thin bezel, standing on a slim base; or one
   laptop-height panel each. No portrait signage. Faces made of
   separate meshes, so the page can animate a card or a tick.
2. **Face colour**: deep ink panels with off-white cards and mid-grey
   bars, yellow only on ticks, the agent dot and its trail. Yellow
   reaches about one tenth of the frame, so the eye goes to it first.
3. **Agent trail**: a real emissive curve, longer and brighter, running
   card to card on the left screen and ending on a tick; the ticks
   switch from empty to lit as the trail passes (the signature scroll
   motion). Right screen stays still.
4. **Six waiting parts**: exactly six matte dark panels in one clear
   row or shallow arc, spaced so none hides behind a live screen; the
   same rhythm in the phone crop (live pair large, six small).
5. **Light and floor**: soft key, cool rim, a dark floor with a faint
   reflection; no gold glow, no polished-floor shine from round 0.
6. **Render passes**: beauty, depth, normal and object masks per part,
   so the model finishes the look without moving a card, a tick or a
   panel. Clean bars, no text-like marks the model must spell.
7. **Phone**: a second camera, portrait, on the left screen with the
   row of six small parts below it.

Finishing prompt line for B1 (added after the PICTURES.md B1 text, one
sentence): "Finish the screens as deep ink panels with off-white cards,
and keep the yellow for the ticks and the agent trail." Positive
wording; the closing line stays "No people and no lettering anywhere."

If the owner picks R2 instead, remove the eyes (plain round beads),
make the second hub a plain block instead of a chip, make the first hub
matte with a yellow inner light instead of gold crystal, and set
exactly six dark hubs inside the frame.

## Notes for the lead

- Both pictures follow their prompts well; the faults are the model's
  look, not the wording. No reword is needed for round 1.
- Open from my first review: the owner has not said whether the
  Insurance product may be called AI-driven. R1 does not claim it.
- This is the agent's view, formed from the pictures and the frameworks;
  the owner chooses.
