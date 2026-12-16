# Picture plan, round 1 of art (after the business read, LEDGER 4jz)

Nothing is generated until the lead says go. Model: Nano Banana 3 through
mf-gemini-relay. Every model call counts against the cap of 25 (4jm).

## Business read: MubinFlow

- Category: B2B software and AI platform for UAE businesses. Not an agency,
  not a brand, not a luxury object: a technology company that ships software.
- What is sold: AI agent modules, one system per UAE sector. Live today:
  Marketing (AI specialists make posts, ads, logos, websites and SEO and GEO
  content; the client approves every piece) and Insurance Brokers (client
  records, renewal reminders, quotations from several insurers, premiums,
  commissions, claims). Six more sectors are coming and carry a name only
  (source.js, the client README).
- To whom: owners and managers of UAE businesses, first on a phone, in Arabic
  or English; today insurance brokers and any business that needs marketing
  work done.
- How money is made: not supplied by the client and not in the brief, so not
  stated here and never invented. The two actions the page can sell are Start
  (Marketing) and Book a demo (Insurance Brokers); where a price ever appears
  it is plain AED with no VAT line.
- How leaders present themselves (pack: skills/taste/library/websites,
  content-software.md, rasa-mantle.md, airtix.md, cat-labs.md; read for
  judgement only): the product is the hero, shown as itself and in use; the
  diagram or interface is the picture; one clear claim a screen; evidence
  beside the promise; calm dark or light ground; the AI is shown doing a task,
  never as a glowing brain or a robot.
- What the hero must make true: this is a serious technology company; its AI
  agents do real work in the two live products; it is one platform with a
  system for each UAE sector, and more are on the way.
- What would look wrong: abstract decoration that says nothing about software
  (round 0 made this error: rings and a thread read as a jewellery or lighting
  brand); gold on black as luxury; people or faces; invented figures, ratings
  or compliance marks; the stock UAE skyline; lettering the model must spell;
  any claim of the smartest or the best.

Round 0 (made, kept for the record): A1 to A4, concept-ring pictures, in
site-v3/concepts/a1.jpg to a4.jpg; cost 0.2207 USD for 4 calls. Their
prompts are in git (commit 8fa75d06). They count in the cap.

## Output form and cost

- Cost per picture (lead, maker benchmark page): the 2K tier is 0.0504 USD
  plus a small input allowance (real cost in round 0: about 0.055 USD).
- Each route is asked for whole, one call each, 16:9 at the 2K tier (2048 by
  1152 asked; the model returns 2720 by 1530). Layers come when the adapter
  can send them. Page text stays real HTML; the art holds no lettering.
- Refinements are instruction edits of the chosen picture (keep the rest,
  change one part). Each edit counts as a picture.

## Four routes (skills/creative-director/frameworks/concept-routes.md)

Each route differs from the others on at least two levers: role of the
product, feeling sought, device, format world.

### R1: The product is the hero

Central idea: Show the real working surface of the two live products, with an
AI agent visibly at work.
Role of product: hero. Feeling: confidence. Device: demonstration. World: a
software product page.
Why it fits: the leaders put the product on screen; it answers 'is this real
software'. Kill test: a visitor says what each screen does in five seconds.
Risk: screens read as generic dashboards; keep them to the two products'
actual jobs.

Prompt, verbatim (R1):
> Wide 16:9 picture, 2048 by 1152. A dark ink-blue ground (close to #10151c)
> and two large product screens floating at a slight angle in a clean studio.
> The left screen is the Marketing workspace: a grid of blank post cards, a
> banner shape, a website page outline and a queue of drafts, each with a
> plain tick-mark control for approval. The right screen is the Insurance
> Brokers workspace: a client record list of blank rows, a renewal calendar
> block, three side-by-side insurer quotation cards of unequal height and a
> claims column. A small round agent marker, a soft warm yellow dot (close to
> #f5d442) with a thin trail, moves between the cards on the left screen,
> completing work. Six smaller dark panels in a row behind, matte charcoal and
> switched off. Every surface is made of plain blank bars and shapes. Soft
> off-white (close to #f4f6f8) highlights. Matte surfaces, crisp edges, a calm
> studio light. No people and no lettering anywhere.

### R2: The AI team

Central idea: A network of agents passing work along, with the two live
products as busy hubs.
Role of product: the team behind it. Feeling: curiosity and pride. Device:
mechanism. World: a system diagram made physical.
Why it fits: the Marketing line is about AI specialists; the platform is
agents. Kill test: a visitor says 'the agents do the work, I approve'. Risk:
reads as a generic network graphic; the two hubs and the six dim nodes keep it
specific.

Prompt, verbatim (R2):
> Wide 16:9 picture, 2048 by 1152. A deep ink-blue ground (close to #10151c)
> holding a three-dimensional network of small rounded agent nodes joined by
> fine warm yellow lines (close to #f5d442), seen from a slightly raised
> angle. Two large hubs glow warm and busy, each ringed by many small nodes
> passing small blank cards along the lines: the first hub's cards are
> post-card shapes and a banner shape, the second hub's cards are folder tabs,
> a calendar block and a shield outline. Six more hubs stand dark and quiet in
> the distance, matte cool charcoal, with a few idle nodes. Soft depth of
> field, fine grain, off-white (close to #f4f6f8) only as small highlights. No
> people and no lettering anywhere.

### R3: The owner's city

Central idea: A UAE business owner's world: the city at night from above, two
districts alive, the rest waiting.
Role of product: the light in the city. Feeling: belonging. Device: story of a
place. World: an aerial night view.
Why it fits: the client sells to UAE businesses by sector; each district is a
sector. Kill test: a visitor says 'a system for each part of my city'. Risk:
the skyline cliché; use a top-down grid of blocks and roads, with no tower
silhouette.

Prompt, verbatim (R3):
> Wide 16:9 picture, 2048 by 1152. An aerial top-down view of a night city
> seen as a map of blocks, roads and a waterfront, in deep ink-blue (close to
> #10151c). Eight districts are set out as rounded plots. Two districts are
> alive: warm yellow light (close to #f5d442) runs along their roads and
> across their rooftops as fine glowing lines, and each holds a small floating
> translucent panel, the first with blank post cards and a banner shape, the
> second with blank list rows, a calendar block and a shield outline. The
> other six districts are dark, matte, quietly waiting, with a faint cool
> outline only. A single thin yellow route joins all eight. Gentle haze, soft
> off-white (close to #f4f6f8) highlights on the water. No people and no
> lettering anywhere.

### R4: One crafted object

Central idea: A precise modular cabinet of eight compartments, two open and
working.
Role of product: the object itself. Feeling: pride in craft. Device: ritual of
opening. World: a studio product shot.
Why it fits: the family idea in one object; an eight-compartment cabinet says
one platform, many sectors. Kill test: a visitor says 'eight modules, two
open'. Risk: reads as furniture or jewellery; the glowing open compartments
must show software, not objects.

Prompt, verbatim (R4):
> Wide 16:9 picture, 2048 by 1152. A single precise modular cabinet in matte
> dark metal with a satin edge, set on a clean ink-blue studio floor (close to
> #10151c), seen from slightly above and to the side. Eight square
> compartments in two rows of four. Two compartments stand open and glow warm
> yellow (close to #f5d442) from inside; each reveals a small flat screen of
> plain blank shapes, the first a grid of post cards with a banner shape, the
> second list rows with a calendar block and a shield outline. The other six
> compartments are closed, matte and dark, each with a single thin satin
> handle. Soft studio key light, a cool rim light, a gentle contact shadow,
> off-white (close to #f4f6f8) highlights on the edges. No people and no
> lettering anywhere.

Accept rows for each of R1 to R4 (the reviewer looks for these):
1. It reads as software and AI at work for a business, in five seconds.
2. Two live parts and six waiting ones are plain at a glance.
3. Both live panels show their product's job and nothing else.
4. No figure of a person, no lettering, no numerals; palette is the ink
   ground and yellow.

## B. After the owner picks one route

Order (LEDGER 4jx): (B) the chosen look is built in Blender (station glb
or the route's own parts) with a real camera and clay materials; (C)
scene-kit passes are rendered free on the GPU studio with renderScene:
beauty, depth, normal and object-mask passes; (D) Nano Banana 3 makes the
final hero and the poster from the passes, with the chosen route as the
style reference.

| Slot | Size | References | Prompt |
| --- | --- | --- | --- |
| B1 hero, desktop | 2560x1440 | chosen route (style), beauty pass, depth pass
| Finish this render as the chosen route. Keep the camera, the eight parts,
the panels and the lines exactly where the passes place them. Richer material
and light, fine grain. No people and no lettering anywhere. |
| B3 poster, phone | 1152x2048 | chosen route, phone beauty pass | Finish this
vertical render as the chosen route. One lit part large in the upper third,
the yellow line running down the picture. No people and no lettering anywhere.
|

The Arabic hero and poster are the English ones mirrored (the art holds
no lettering). A separate Arabic call is made only if a mirrored picture
fails review. Each B slot may be redone once (two attempts).

## Count against the cap of 25

- Round 0 (made): 4 calls.
- Round 1 routes R1 to R4: 4 calls, one attempt each.
- Spare for an edit or redo of the chosen route: 4.
- B: 2 slots, at most 4 calls with one redo each.
- Total at most 16 of 25.

## Plan review (skills/generation-specialist/checklists/plan-review.md)

- Business read written first (LEDGER 4jz): done above. PASS.
- Coverage: the four routes serve the lead's brief; no asset serves
  nothing. PASS.
- Each asset: Nano Banana 3, 2K tier, relay; prompts positive with one
  closing line; no lettering to place; four accept rows; attempts 1 (R)
  and at most 2 (B); no person shown, so no consent id. PASS.
- Routes differ on at least two levers each (see the lever lines). PASS.
- Money: round 1 about 0.22 USD; the whole plan at most 16 calls, about
  0.9 USD worst case at the 2K rate, inside the cap. PASS.
- No result is promised; lines are at most 80 characters. PASS.
- Not run: the signed production plan and the risk screen (the
  generation specialist's own steps). NOT RUN.
- tools/check-picture-plan.mjs (from the integration branch): plan ok.
