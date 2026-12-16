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

## Four routes (R3 and R4 dropped by the review)

Source: skills/creative-director/frameworks/concept-routes.md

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

Prompt, verbatim (R1, new text of the review, docs/reviews/
site-v3-route-review.md section 3):
> Wide 16:9 picture, 2048 by 1152. A dark ink-blue ground (close to #10151c)
> and two large product screens standing side by side in a clean studio, each
> turned a few degrees toward the viewer. The left screen is the Marketing
> workspace: a grid of blank post cards, a banner shape, a website page
> outline and a queue of drafts. Finished cards carry a lit square tick-mark
> control in warm yellow (close to #f5d442); waiting cards carry an unlit one.
> A small round agent marker, a soft warm yellow dot with a thin trail, moves
> between the cards and ends each trail on a tick. The right screen is the
> Insurance Brokers workspace: a client record list of blank rows, a renewal
> calendar block, three side-by-side insurer quotation cards of unequal height
> and a claims column, all calm and still. Six smaller dark panels stand in a
> row behind, matte charcoal and unlit. Every surface is made of plain blank
> bars and shapes. Soft off-white (close to #f4f6f8) highlights. Matte
> surfaces, crisp edges, a calm studio light. No people and no lettering
> anywhere.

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
> holding a tidy layout of small rounded agent nodes that travel along fine
> warm yellow lanes (close to #f5d442), seen from a slightly raised angle. Two
> large hubs stand lit and busy. Each hub sends its finished cards along a
> lane to a small square gate with a tick-mark shape, and a short stack of
> approved cards rests beyond it. The first hub's cards are post-card shapes
> and a banner shape. The second hub's cards are folder tabs, a calendar block
> and a shield outline, and it is served by plain round workers. Six more hubs
> stand quiet in the distance, matte cool charcoal and unlit. Straight lanes,
> clear spacing and soft depth of field. Off-white (close to #f4f6f8) only as
> small highlights. No people and no lettering anywhere.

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
> Dropped by the creative director's review (LEDGER 4kb). Not generated.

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
> Dropped by the creative director's review (LEDGER 4kb). Not generated.

Accept rows for each of R1 to R4 (the reviewer looks for these):
1. It reads as software and AI at work for a business, in five seconds.
2. Two live parts and six waiting ones are plain at a glance.
3. Both live panels show their product's job and nothing else.
4. No figure of a person, no lettering, no numerals; palette is the ink
   ground and yellow.

## B. After the owner picks one route (step D, R1 chosen, passes made)

Route R1 was picked (LEDGER 4kd). Order (LEDGER 4jx): Blender built the
scene; scene-kit passes are made (site-v3/passes, free); Nano Banana 3
finishes the look. Three calls, one attempt each and one redo at most,
as edits of the beauty pass. The generation specialist's review points
are answered in site-v3/reviews/prompt-review.md.

Text-safe box (the headline and buttons are live HTML, never pixels),
measured on the object mask: wide English, the left 45 per cent of the
width and the top 30 per cent of the height hold no object; wide
Arabic, the same on the right side, from its own Blender layout (windows,
lights and camera flipped in Blender; each window's own layout and the
check marks are not flipped); phone: the copy sits in HTML above the
picture, the top eighth of the poster holds no object, no box needed.
The wide ground has a horizon at about half height; the prompts keep it
as image 1 shows it, and the Web Developer confirms text contrast at
build.

| Slot | Ratio | References, in order | Passes |
| --- | --- | --- | --- |
| B1 hero, wide EN | 16:9 | beauty, depth, mask, r1.jpg | passes/wide |
| B1 hero, wide AR | 16:9 | as B1, Arabic passes | passes/wide-ar |
| B3 poster, phone | 9:16 | beauty, depth, mask, r1.jpg | passes/phone |

Settings, as pairs, for every call: ratio 16:9 or 9:16 (a settings field,
never in the prompt); image_size 2K; thinking_level medium (a dense
layout, the adapter default is minimal); mime_type image/png; background
auto; no task. The output follows the clay's ratio and comes back at the
2K size of the ratio (about 2720 by 1530 wide, 1530 by 2720 phone). Four
references, well inside the limit of 14. The normal pass is not sent; it
can be added if a drift check fails.

Second attempt, only after a failed drift check (an object moved,
resized or dropped against its mask edge): a hard-mask edit, specified in
one place, the second-attempt block below: the base is the first render,
the mask is the drifted parts only, the clay and the style reference go
untagged. A third attempt is never made: the shot or the layout changes.
The thin parts at risk are the trail, the lit check marks, the dot and
the panel edges.

### B1 prompt, verbatim (wide English)

> Image 1 is the clay layout of the finished picture: keep every window, card,
> check mark, the agent dot and its trail, the six waiting panels, the horizon
> and the camera exactly where image 1 places them. Image 2 is its depth:
> nearer parts stay nearer. Image 3 marks each part with its own flat region;
> the region colours are labels for parts only, and every part stays inside
> its own region. Image 4 supplies surface finish and light only: satin metal
> frames, soft contact shadows, a low key light and fine grain; every shape
> comes from image 1. Render image 1 as the finished picture. Two large
> software windows float side by side with thin satin frames and deep ink
> faces; their cards and bars are soft grey and off-white blocks. Yellow
> (close to #f5d442) is limited to the check marks, the agent dot and its
> trail in the left window, the trail ending on a lit check mark beside the
> dot. The right window is calm and still, with client rows, a calendar grid,
> three quote cards of unequal height and a claims list, and the thin dark
> seam between the tallest quote card and the calendar grid stays as image 1
> draws it. Six smaller matte dark panels wait in one level row below, unlit.
> The ink-blue ground (close to #10151c) continues across the left 45 per cent
> of the frame and the top 30 per cent of the frame as image 1 shows it,
> steady in tone and smooth. The key light falls from the upper left. No
> people and no lettering anywhere.

### B1 prompt, verbatim (wide Arabic)

> Image 1 is the clay layout of the finished picture: keep every window, card,
> check mark, the agent dot and its trail, the six waiting panels, the horizon
> and the camera exactly where image 1 places them. Image 2 is its depth:
> nearer parts stay nearer. Image 3 marks each part with its own flat region;
> the region colours are labels for parts only, and every part stays inside
> its own region. Image 4 supplies surface finish and light only: satin metal
> frames, soft contact shadows, a low key light and fine grain; every shape
> comes from image 1. Render image 1 as the finished picture. Two large
> software windows float side by side with thin satin frames and deep ink
> faces; their cards and bars are soft grey and off-white blocks. Yellow
> (close to #f5d442) is limited to the check marks, the agent dot and its
> trail in the right window, the trail ending on a lit check mark beside the
> dot. The left window is calm and still, with client rows, a calendar grid,
> three quote cards of unequal height and a claims list, and the thin dark
> seam between the tallest quote card and the calendar grid stays as image 1
> draws it. Six smaller matte dark panels wait in one level row below, unlit.
> The ink-blue ground (close to #10151c) continues across the right 45 per
> cent of the frame and the top 30 per cent of the frame as image 1 shows it,
> steady in tone and smooth. The key light falls from the upper right. No
> people and no lettering anywhere.

### B3 prompt, verbatim (phone poster)

> Image 1 is the clay layout of the finished picture: keep every window, card,
> check mark, the agent dot and its trail, the six waiting panels, the horizon
> and the camera exactly where image 1 places them. Image 2 is its depth:
> nearer parts stay nearer. Image 3 marks each part with its own flat region;
> the region colours are labels for parts only, and every part stays inside
> its own region. Image 4 supplies surface finish and light only: satin metal
> frames, soft contact shadows, a low key light and fine grain; every shape
> comes from image 1. Render image 1 as the finished picture. Two large
> software windows are stacked, the second above the first, with thin satin
> frames and deep ink faces; their cards and bars are soft grey and off-white
> blocks. Yellow (close to #f5d442) is limited to the check marks, the agent
> dot and its trail in the lower window, the trail ending on a lit check mark
> beside the dot. The upper window is calm and still, with a thin dark seam
> between the tallest quote card and the calendar grid as image 1 draws it.
> Six smaller matte dark panels wait in a grid of three by two below, unlit.
> The ink-blue ground (close to #10151c) continues across the top eighth of
> the frame as image 1 shows it, steady in tone and smooth. The key light
> falls from the upper left. No people and no lettering anywhere.

The phone poster is one picture for both languages: the stacked layout
does not flip, and the copy sits above it in HTML. That makes 3 model
calls for 4 page slots (wide EN, wide AR, phone EN, phone AR share one).

### Second-attempt prompt, verbatim (any slot, hard-mask edit)

> Image 1 is the first render: keep every pixel outside the white mask of
> image 2 exactly as it is. Image 3 is the clay layout: inside the white mask,
> put each part back at the place, size and shape image 3 shows, finished in
> the look of image 1. Image 4 supplies surface finish and light only; every
> shape comes from image 3. Yellow (close to #f5d442) is limited to the check
> marks, the agent dot and its trail in the window that carries them in image
> 3. The key light falls from the same side as in image 1. No people and no
> lettering anywhere.

What is white: only the parts that drifted (their object ids from the
object masks, grown by 12 pixels); everything else, the ground included,
is kept from the first render, so the delivered file is one render.
Settings, as pairs: base first, mask a same-size binary PNG (the size of
the first render, 2K at most), ratio as the slot, image_size 2K,
thinking_level medium, mime_type image/png, background auto, no task. The
clay and the style reference go untagged.

Final-picture rows: the text-safe box is empty in the final of every
slot, measured with the overlay (object edges, 1.5 points of tolerance);
the Web Developer's confirmation above exists before the first paid call.
Open question for the Web Developer: whether AVIF or WebP keeps the
content credentials is not found; the PNG masters keep them.

Accept rows added by the review: counts hold at 100 per cent (two large
windows, six waiting panels, five lit check marks including the end
mark); yellow is inside the band below, measured, and none lies
outside the marketing window (the left window in English, the right in
Arabic, the lower on phone); the trail still reads at phone size; no panel
is cropped at its edge (the Web Developer keeps the right edge on wide
English, the left edge on wide Arabic and the bottom edge on phone).

Web Developer's confirmation (before any paid call): the widest slot is
the wide hero at up to 1920 CSS pixels across; the 2K output (about 2720
pixels wide) serves it at 1.4 times density, the smallest tier that does.
Delivered files are AVIF or WebP made at build at 1920 and 1280 pixels
wide with a byte budget of 250 KB each for the hero and 120 KB for the
phone poster; the PNG masters are sources only. Layout facts the
pictures are built for: the headline column is 43 per cent of the width
or less; the picture is pinned to its object side (right in English,
left in Arabic, bottom on phone) with object-fit cover, so a narrower
viewport crops the empty side and never the objects. The phone poster
slot is up to 480 CSS pixels wide, delivered at 828 and 1152 pixels wide
(its 1530 pixel master serves 3 times density).

Drift and box tolerances: the box check uses the object edges on the
mask, with 1.5 points of width as the tolerance; the drift overlay scales
the clay and its masks to the output size (1920 by 1080 to about 2720 by
1530; 1152 by 2048 to about 1530 by 2720) before the edge check.

Yellow band (a judgment value, to be measured on the first picture): the
clay's lit yellow is about 0.014 per cent of the frame; the accept row is
between 0.005 and 0.1 per cent, so the trail cannot vanish and a large
yellow glow from the style reference cannot leak in. Face tone stays deep
ink against the brand sheet, and no kiosk or card shape from image 4
appears.

Delivery facts (no picture is wired into the page yet): the masters are
2K PNG; the hero is the likely LCP element, so it gets
fetchpriority high and no lazy load.

Alt text source (for the Copywriter): both editions show two software
windows, the first with marketing work and an agent marker at a check
mark, the second a still insurance workspace, and six waiting panels. It
is a content picture, not decorative. No lettering or claim beyond the
client's lines. The Arabic edition shows no Arabic interface text, so it
claims no Arabic product screen.

## Count against the cap of 25

- Round 0 (made): 4 calls.
- Round 1 routes: R1 and R2 only (R3 and R4 dropped by the review, LEDGER
  4kb): 2 calls, one attempt each.
- Spare for an edit or redo of the chosen route: 4.
- B (step D): 3 slots (wide English, wide Arabic, phone), 3 calls, one
  redo each at most (6).
- Total at most 16 of 25 (4 + 2 made; 4 spare; 6 for B).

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

## D. Five hero concepts for the landing page (LEDGER 4kn to 4ku)

The owner judged the B pictures cheap and shared four Gemini heroes as the
bar (docs/references/owner-heroes). The old route (Blender layout copied
by the model) is retired: the picture model composes the scene freely, in
the manner of owner-1 (glass lattice) and owner-3 (metal ribbon), as one
premium object carrying a few glass product cards. Five concepts, one
landing hero each; the owner's own R1 picture is concept 1. The CD checks
the five are distinct before any call, and ranks the pictures against the
owner's four (premium bar), approving one. Brand tokens for every prompt:
ink ground close to #10151c, warm yellow close to #f5d442 for light and
threads (no green), off-white close to #f4f6f8 for highlights. Words in a
picture are few and short, never a claim; the quality check reads every
word. No "AI" anywhere (4kl). Wide, quiet side for the live headline
(left 45 per cent and top 30 per cent in English; the Arabic and phone
editions follow only for the winner, by edit).

Concept lever lines (different central idea, device and world each):

| # | Central idea | Device | World |
| --- | --- | --- | --- |
| 1 | Two live workspaces | Demonstration | A product page |
| 2 | One loop of work | Mechanism | A metal ribbon track |
| 3 | A platform of sectors | Map | An architect's table model |
| 4 | One tap decides | Close-up detail | A product macro shot |
| 5 | Done by morning | Timeline | A night to day arc |

### D1: Two live workspaces (the owner's R1 picture)

Central idea: show the real working surfaces of the two live products side
by side, with the work moving between cards. Role of product: hero.
Feeling: confidence. Source: docs/references/owner-heroes/owner-r1.jpg
(made by the owner in Gemini from the R1 prompt of section A). No call.
Known faults, fixed by edit only if it wins: "In rpelnel", a garbled
calendar row, "Nams". Kill test: a visitor says what each window does in
five seconds. Risk: dense small text.

### D2: One loop of work (ribbon)

Central idea: the work of a business is one continuous loop; a post or a
renewal goes round and comes back approved. Role of product: the track
the work rides. Feeling: flow and calm. Device: mechanism. World: a
precision metal track in a dark studio. Why it fits: the Marketing line is
approved work; the platform is a system, not a screen. Kill test: a
visitor says "the work keeps moving and I approve it". Risk: reads as a
decorative knot; the two named cards keep it about software.

Prompt, verbatim (D2):
> Hero picture. A dark ink ground (close to #10151c). One looping band of
> dark brushed metal in a smooth figure of eight, seen from a slight three-
> quarter angle, with a thin channel of warm yellow light (close to #f5d442)
> running along it and a few fine yellow light threads and soft light dots
> leaving the channel. Two glass product cards ride the band: one titled
> "Marketing" with a small tick, one titled "Insurance Brokers" with a small
> calendar mark. Cool off-white (close to #f4f6f8) rim light on the metal edges,
> a soft reflection in a polished floor, a shallow depth of field and fine
> grain. The left 45 per cent of the frame and the top 30 per cent of the frame
> are calm deep ink with a soft falloff of light only, steady in tone. The
> subject stays inside the lower right block of the frame, from 45 to 98 per
> cent of the width and 32 to 95 per cent of the height, and the deep ink ground
> and floor continue across the rest. Apart from the quoted labels, every line
> on a card is a plain soft grey bar. The only colours are ink, warm yellow and
> off-white; images 1 and 2 supply material finish, depth and light quality
> only, and nothing else from them is taken. Only the quoted labels appear; no
> faces and no flags.

### D3: A platform of sectors (table model)

Central idea: one platform with a system for each UAE sector; two are
live and the rest are on their way. Role of product: the model of the whole.
Feeling: order and ambition. Device: map. World: an architect's table
model in glass. Why it fits: the page sells one system per sector. Kill
test: a visitor says "two live, more coming". Risk: reads as a chip or a
city block; the two titled modules keep it about software.

Prompt, verbatim (D3):
> Hero picture. A dark ink ground (close to #10151c). A low slab of frosted
> dark glass with polished edges, seen from a high three-quarter angle, carries
> a grid of glass modules like an architect's table model. Two modules in the
> front row are taller and lit from within with warm yellow light (close to
> #f5d442): one shows a small calendar and a tick and is titled "Marketing", the
> other shows a small shield and a quote card and is titled "Insurance Brokers".
> Fine yellow light threads run along the slab between them. The other modules
> are shorter, dark and matte, and one single long plate reading "Coming soon"
> runs along their front edge. Cool off-white (close to #f4f6f8) rim light on
> the glass edges, soft contact shadows, a shallow depth of field on the back
> row and fine grain. The left 45 per cent of the frame and the top 30 per cent
> of the frame are calm deep ink with a soft falloff of light only, steady in
> tone. The subject stays inside the lower right block of the frame, from 45 to
> 98 per cent of the width and 32 to 95 per cent of the height, and the deep ink
> ground and floor continue across the rest. Apart from the quoted labels, every
> line on a card is a plain soft grey bar. The only colours are ink, warm yellow
> and off-white; images 1 and 2 supply material finish, depth and light quality
> only, and nothing else from them is taken. Only the quoted labels appear; no
> faces and no flags.

### D4: One tap decides (macro)

Central idea: the whole service comes down to one calm decision: the
client approves. Role of product: one card, in close-up. Feeling:
control and ease. Device: close-up detail. World: a product macro shot,
the system soft in the distance. Why it fits: the Marketing promise is
that the client approves every piece. Kill test: a visitor says "I just
approve". Risk: too small a claim for the platform; the soft cards behind
show the second product.

Prompt, verbatim (D4):
> Hero picture, a product macro shot with a shallow depth of field. A dark
> ink ground (close to #10151c). One thick glass card floats at a slight angle
> in sharp focus, close to the viewer: it is titled "Marketing", shows a small
> post preview as a soft warm gradient, and carries a button reading "Approve"
> with a small tick lit from within in warm yellow (close to #f5d442), the
> yellow glow spilling softly onto the glass edge. Behind it and slightly
> recessed, in clear readable focus, a second glass card titled "Insurance
> Brokers" with a small calendar mark, joined to the first by a fine yellow
> light thread that runs off into the dark. Cool off-white (close to #f4f6f8)
> rim light on the card edges, fine dust-like light dots and fine grain. The
> left 45 per cent of the frame and the top 30 per cent of the frame are calm
> deep ink with a soft falloff of light only, steady in tone. The subject stays
> inside the lower right block of the frame, from 45 to 98 per cent of the width
> and 32 to 95 per cent of the height, and the deep ink ground and floor
> continue across the rest. Apart from the quoted labels, every line on a card
> is a plain soft grey bar. The only colours are ink, warm yellow and off-white;
> images 1 and 2 supply material finish, depth and light quality only, and
> nothing else from them is taken. Only the quoted labels appear; no faces and
> no flags.

### D5: Done by morning (timeline)

Central idea: the work is done while the owner is away; the night turns
to morning with the approvals waiting. Role of product: the time it
saves. Feeling: relief. Device: timeline. World: an arc from night to
day, in glass. Why it fits: owners of small businesses buy back hours.
Kill test: a visitor says "my work is waiting for me to approve". Risk: a vague
mood; the two named cards on the thread keep it about the products.

Prompt, verbatim (D5):
> Hero picture from a low eye-level side-on camera. A dark ink ground
> (close to #10151c). Three tall glass panels stand in a gentle arc, like a
> night turning into morning: the first is dark and cool and shows a small clock
> mark, the second carries a warm yellow glow (close to #f5d442), is titled
> "Marketing" and shows a small post preview, the third is bright, is titled
> "Insurance Brokers" and shows a small renewal calendar. One fine yellow light
> thread passes through all three panels and ends at a small glass card reading
> "08:00" with a button reading "Approve" and a tick lit warm yellow. Cool off-
> white (close to #f4f6f8) rim light on the glass edges, a soft reflection in a
> polished floor, a shallow depth of field and fine grain. The left 45 per cent
> of the frame and the top 30 per cent of the frame are calm deep ink with a
> soft falloff of light only, steady in tone. The subject stays inside the lower
> right block of the frame, from 45 to 98 per cent of the width and 32 to 95 per
> cent of the height, and the deep ink ground and floor continue across the
> rest. Apart from the quoted labels, every line on a card is a plain soft grey
> bar. The only colours are ink, warm yellow and off-white; images 1 and 2
> supply material finish, depth and light quality only, and nothing else from
> them is taken. Only the quoted labels appear; no faces and no flags.

Settings, as pairs, for D2 to D5: aspect_ratio 16:9 (a settings field,
never in the prompt); image_size 2K; thinking_level medium; mime_type
image/png; background auto; no task. References, in order, untagged, no
base image and no mask: image 1 the lattice object of owner-1, image 2
the ribbon object of owner-3, both cropped to the object with their cards
blurred (reviews/picture-media/style-lattice.jpg and style-ribbon.jpg), so
no page chrome, flag or payroll word reaches the model. One call per
concept, once each; no redo without the lead's word. Host estimate for the
2K tier: 0.0504 USD plus a small input allowance, about 0.07 USD a call
(measured 0.055 to 0.075 in earlier calls). Pre-submit waiver: the cards
carry a few quoted words (the plan's pre-submit rule expects none);
accepted here because the picture is the concept itself and the quality
check reads every word; the live headline stays real HTML.

Accept rows for D2 to D5 (looked at, or measured as stated):
1. It reads as software working for a business within five seconds
   (the CD says so).
2. "Marketing" and "Insurance Brokers" are both legible, or both absent
   by design; D3 shows a "Coming soon" plate; D4 and D5 show "Approve".
3. Object bounds, from a dark-versus-lit mask, sit inside 45 to 98 per
   cent of the width and 32 to 95 per cent of the height; ground brightness
   in the quiet box varies under 6 per cent.
4. Every word is spelled right, few and short, none a claim; every other
   line on a card is a grey bar, not letters.
5. Palette: ink, yellow and off-white; under 0.1 per cent of pixels in the
   green hue range (90 to 170 degrees).
6. No person, face, flag or avatar; no "AI" on any card.
7. The CD's premium bar says "premium" against the owner's four.
8. Nothing leaked: no lattice, no ribbon outside D2, no payroll or "WPS"
   word, no page layout.
9. Output 2720 by 1530 (2K tier, 16:9).
10. The five silhouettes differ at thumbnail size.

Cost: four calls at about 0.07 USD each (about 0.28 USD). Round 0 and B
spend is in SPEND.md; the Google cap for this site is 5 USD in total.

### D results (16 Dec)

Made: D2 to D5, one call each (0.0674, 0.0647, 0.0643, 0.0798 USD; 2720 by
1530), stills in reviews/picture-media/concept-d2.jpg to concept-d5.jpg;
D1 is the owner's picture (concept-d1.jpg). Reviews: the CD's distinctness
check (reviews/concepts-d-cd.md: revise, all applied), the specialist's
prompt loop (reviews/prompt-review-d.md: two rounds, approved), the CD's
ranking with the premium bar against the owner's four (reviews/
concepts-rank-cd.md) and the quality reviewer (reviews/concepts-qa.md).

CD ranking: 1 D5, 2 D4, 3 D1, 4 D3, 5 D2. Premium bar: "not premium" for
all five, so none is approved (per the lead: report, no loop). D5 scored
highest (6 of 10 on brief fit, finish, distinctiveness, clarity); words in
D2 to D5 are spelled right; D1 carries the text slips and a green pill.
The CD's main reason for "not premium" on D2 to D5 is that the cards hold
grey placeholder bars, not dense crisp interface. That follows from the
grey-bar rule the specialist asked for (to stop invented small text); the
owner's references carry dense readable detail. A next prompt should name
the real lines of each card (a short, spelled list) in place of bars.

The old B pictures under the same bar, against the owner's four: all three
"not premium" (reviews/premium-review-old.md); the bar works.

Quality reviewer (reviews/concepts-qa.md, measured): all four RETURN on row
3 (subject top edge at 24 to 29 per cent against 32; D3 left edge 40 and D5
44.4 against 45; D4's thread runs to the right edge; quiet-box spread 2.7
for D2, 6.8 to 11.7 for the others). Spelling right in all four; D3 has a
faint mirrored ghost of "Coming soon"; D5 adds the unlisted words "Post"
and "Renewal". Green share about zero; sizes 2720 by 1530. Fewest fixes by
edit: D2, D5, D4, D3.
