# Creative Director Review: MubinFlow Site Hero

## 1. Check of the business read

The business read gets the category, buyer, live products and leader
benchmarks right. It names the round 0 error plainly: rings and a
glowing thread (a1.jpg to a4.jpg) look like lighting fixtures, paper
craft or sci-fi portals, with four finishes on one abstract sculpture.

Three gaps in the read are misleading the routes:

- **Hero composition and HTML copy.** The plan notes that page text
  stays real HTML, yet every prompt places two busy subjects across
  both halves of a 16:9 frame. On a real site hero, the headline and
  two buttons (Start, Book a demo) need calm negative space on one
  side, flipped when mirrored for Arabic.
- **First on a phone.** The read says buyers arrive first on a phone,
  yet all four routes compose wide eight-part landscapes that collapse
  to unreadable specks on a vertical screen.
- **Human approval is half the trust.** For UAE business owners and
  regulated insurance brokers, "AI agents do the work, the client
  approves" is the core tension ("I want speed, but I cannot risk bad
  output"). Only R1 puts approval in the picture, and only as tiny
  ticks.

## 2. Judgement of routes R1 to R4

From round 0 (a1.jpg to a4.jpg), avoid three things across every route:

- Tiny embossed icons (folders, calendars, clocks, shields) floating
  inside physical sculptures; they read as museum dioramas (a2.jpg,
  a3.jpg), not working software.
- Physical props (acrylic plates, hanging wires, floor pedestals, tiled
  floors) dominating the frame over the interface.
- Counting games: a3.jpg rendered nine rings instead of eight. Asking
  an image model to count two lit and six dark items reliably fails or
  clutters the frame.

### R1: The product is the hero

- **Fit to strategy: 3.** Directly follows the software-leader rule:
  show the product as itself and in use.
- **Distinctiveness: 2.** Paired Marketing and Insurance Broker
  workspaces with an active agent marker and six queued module slots
  are specific to MubinFlow, though dark blank-bar UI risks looking
  like generic SaaS wireframe art if flatly lit.
- **Legs: 3.** Crops cleanly to a vertical phone poster (one active
  window foregrounded, second stepped behind) and holds beside HTML.
- **Craft potential: 3.** Flat UI planes, crisp cards and dark studio
  lighting translate cleanly into Blender passes and Nano Banana 3.
- **Kill test and risk.** In five seconds, a viewer sees two software
  workspaces, an active agent cursor, and waiting modules, provided the
  UI shapes look like crisp software controls rather than the frosted
  plaques in a1.jpg and a3.jpg. Risk: placing two large screens left
  and right leaves nowhere for the hero headline and CTAs.

### R2: The AI team

- **Fit to strategy: 2.** Shows multi-agent handoff, which fits the
  platform story, but hides the actual software product.
- **Distinctiveness: 1.** Fails the category-cliché and swap tests:
  glowing nodes and connecting lines on dark blue are default AI
  wallpaper. Any automation vendor could put its logo on it.
- **Legs: 2.** Fine lines and tiny floating post-card or shield icons
  turn into visual noise on a phone screen.
- **Craft potential: 2.** Asking Nano Banana 3 for tiny blank cards
  travelling along 3D lines invites the same toy-diorama clutter seen
  in a2.jpg and a4.jpg.
- **Kill test and risk.** Fails its own kill test: nothing in a node
  graph says "I approve", only "things are connected". Risk: generic AI
  network cliché. Keep as a secondary visual only if anchored to real
  UI cards, not a 3D constellation.

### R3: The owner's city

- **Fit to strategy: 1.** Shifts from "serious software company" to an
  abstract smart-city metaphor.
- **Distinctiveness: 0.** Out on Gate 2. Glowing yellow road networks
  on a dark night map could belong to telecoms, logistics, ride-hailing
  or real estate. Fails the swap test completely.
- **Legs: 1.** Top-down map details plus tiny translucent UI panels
  above districts are illegible on mobile.
- **Craft potential: 2.** Combining aerial city blocks, waterfront
  highlights and floating UI widgets splits focus and looks muddy.
- **Kill test and risk.** Fails the kill test: a visitor sees a smart
  city or delivery map, not B2B software modules for marketing and
  insurance. Drop R3.

### R4: One crafted object

- **Fit to strategy: 0.** Out on Gate 1. It repeats the exact conceptual
  error of round 0: turning a software platform into a studio hardware
  sculpture (swapping a1.jpg's eight rings for an eight-drawer metal
  cabinet). The business read explicitly states: "Not a luxury object:
  a technology company that ships software."
- **Distinctiveness: 1.** Memorable as industrial design, wrong for the
  category.
- **Legs: 2.** Simple silhouette, but the tiny screens tucked inside
  two open drawers disappear on mobile.
- **Craft potential: 3.** Easy to model in Blender, which is a trap: a
  well-rendered cabinet is still a cabinet.
- **Kill test and risk.** Fails Accept Row 1: in five seconds it reads
  as modular storage, server lockers or luxury packaging, exactly like
  round 0. Drop R4.

## 3. Recommended routes to generate and exact prompt changes

Generate **two routes only** in Round 1, not four. Generating R3 and R4
wastes cap calls on metaphors that fail the gates, and our evaluation
rule is to present two strong, genuinely distinct software routes with
a clear recommendation. That saves 2 calls against the 25-call cap.

- **Route 1 (Recommended): R1 revised**, hero software workspaces with
  negative space for HTML copy and unmistakable approval + broker UI.
- **Route 2 (Alternative): R2 rebuilt as an agent workflow canvas**,
  replacing the cliché 3D node-constellation with a crisp software
  pipeline of specialist agent tiles feeding an approval gate, so both
  options live undeniably in the world of software.

### Exact replacement prompt for R1

> Wide 16:9 picture, 2048 by 1152. Dark ink-blue software canvas
> (#10151c) with calm open negative space on the left third for page
> text. On the right two-thirds, two crisp dark-mode application
> windows overlap at a gentle orthographic angle, crisp UI chrome, no
> physical floor or studio props. Front window (Marketing): a clean
> grid of visual post thumbnails, an ad banner layout block, and a
> highlighted approval bar with a bright warm-yellow (#f5d442)
> checkmark toggle and an active glowing yellow agent cursor completing
> a draft card. Second window stepped behind (Insurance Brokers):
> structured client rows, three side-by-side comparison bars of unequal
> height with status pills, and a clean calendar grid block. Below the
> two active windows, a neat dock of six dark charcoal inactive module
> tiles, muted and waiting. Crisp pixel-sharp dark-glass and matte
> slate UI surfaces, subtle off-white (#f4f6f8) borders, soft ambient
> occlusion. Pure software interface design, no people, no physical
> rings or cabinets, no lettering and no numerals anywhere.

### Exact replacement prompt for R2

> Wide 16:9 picture, 2048 by 1152. Dark ink-blue ground (#10151c) with
> calm open negative space on the left third for page text. On the
> right two-thirds, an isometric software workflow board showing AI
> specialist agents at work. Two bright active lanes run left to right
> with fine warm-yellow (#f5d442) routing traces. Top active lane
> (Marketing): three small dark agent nodes pass blank media cards and
> a banner layout into a bright yellow checkmark approval gate. Bottom
> active lane (Insurance Brokers): three small dark agent nodes pass
> structured record cards and three uneven comparison bars into a
> bright yellow checkmark approval gate. Stacked quietly behind them,
> six dark matte charcoal lanes sit switched off and idle, ready to
> activate. Clean flat-shaded UI cards, crisp vector-like geometry,
> subtle off-white (#f4f6f8) edge highlights, no glowing brains, no
> physical pedestals, no people, no lettering and no numerals anywhere.

## 4. Notes for the build and the lead

- **Stop blindly mirroring the hero image for Arabic.** In Section B,
  the plan says the Arabic hero is the English image horizontally
  mirrored. While placing the art on the right in English (LTR) and
  mirroring it to the left in Arabic (RTL) fits text placement,
  **mirroring reverses checkmarks, UI progress bars and comparison
  charts**, making checkmarks backwards! In Blender (Step B), keep UI
  icons symmetrical or render a true RTL camera/layout pass (free on
  the GPU studio) and spend 1 extra Nano Banana call from the 2 calls
  saved in Round 1.
- **Fix the B1 and B3 pass prompts before running Step B.** Both B1
  ("eight parts... lines") and B3 ("the yellow line running down the
  picture") still contain leftover wording from Round 0's ring-and-wire
  station (`station.glb`). Update the Blender scene and B prompts to
  match the chosen software windows or workflow lanes, not `station.glb`.
- **Check exact item counts in QC.** Image models miscount (a3.jpg has
  nine rings, not eight). Use the Blender depth/mask passes in Step B
  to lock exact geometry (2 active + 6 idle = 8) rather than trusting
  freehand generation in Round 1 for final counts.
- **Run the missing Generation Specialist gates.** Section "Plan review"
  marks the signed production plan and risk screen as `NOT RUN`. Run
  them before firing the relay.
- **Check HTML contrast over the dark ground.** Ensure `#f4f6f8` body
  copy and `#f5d442` interactive accents on `#10151c` pass WCAG contrast
  in the real HTML overlay, and test the B3 mobile crop with actual
  headline + two CTA buttons overlaid so the active software window in
  the upper third is not covered by text.

---

Model: gemini-4-carbon
Tokens: 15566 in, 2440 out, 0 thinking
Cost: USD 0.1111
