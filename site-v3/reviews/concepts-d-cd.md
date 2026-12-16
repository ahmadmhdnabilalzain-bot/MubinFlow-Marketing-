# Creative review: five hero concepts for MubinFlow

## 1. Distinctiveness across the five routes

Every pair differs on at least two levers (tension, product role, feeling,
device, and format world):

- **D1 vs D3:** D1 shows two flat UI workspaces in use, with six faint
  background tiles; D3 is an architectural glass slab with eight volumetric
  blocks. They differ in device (demonstration vs map), role (hero workspaces
  vs platform model), and world.
- **D2 vs D5:** Both show a path of work ending in approval, and both carry
  the same two module cards on a yellow light thread. They differ in world
  (brushed metal figure-of-eight vs upright glass arc) and feeling (continuous
  flow vs overnight relief), which passes the two-lever rule. However, visually
  they risk converging into "two small cards riding a glowing path".
- **Single change to separate D2 and D5 further:** In D5, make the time cue
  concrete rather than atmospheric—engrave short hour marks (`02:00`, `05:00`,
  `08:00`) on three slabs or focus on one morning summary card at the bright
  end so it reads immediately as overnight completion, not a second flow loop.

## 2. Fit to business read and kill tests

- **D1 (owner-r1.jpg):** Fits the business read well—shows real tasks for
  Marketing and Insurance Brokers plus six "Coming soon" tiles. However, it
  currently contains a green "Settled" pill in the bottom-right Claims table,
  breaking the no-green rule (must be recoloured to warm yellow or off-white
  if D1 wins, alongside the text fixes). Passes its kill test.
- **D2 (Ribbon):** Fits Marketing, Insurance Brokers, palette, and rules; omits
  the six upcoming sectors (acceptable per accept row 2, which asks for
  "Coming soon" *or* approval). Passes its kill test, provided the ribbon stays
  secondary to the two glass cards and does not copy the green glow or page
  chrome from `owner-3.jpg`.
- **D3 (Table model):** Strongest fit to the whole business read: serious
  architecture, two live lit sectors, six matte modules on the way. Note a
  geometry clash in the prompt: "fills the right 60 per cent" overlaps "left
  45 per cent ... calm deep ink" by 5 per cent. Tighten to "right 55 per cent".
  Passes its kill test ("two live, more coming").
- **D4 (Macro):** Fits palette and the Marketing approval rule, and names
  Insurance Brokers behind. Weakest on platform breadth (omits the six coming
  sectors and blurs Insurance Brokers, which risks Failing accept row 2 if the
  blurred title cannot be read at a glance). Passes its narrow kill test ("I
  just approve"), though Insurance Brokers is demo-led rather than tap-led.
- **D5 (Timeline):** Fits palette and rules, but **fails its kill test** ("it
  is done when I arrive") as currently prompted. Seven dark-to-bright slabs on
  an ink ground will read as an equalizer or abstract sculpture, not night
  turning to morning. Furthermore, Marketing and Insurance Brokers carry titles
  only with no task shown, risking abstract decoration (the round 0 fault).

## 3. Premium bar vs generation risk

- **Most premium at the owner's bar:** **D2** and **D3**. D2 sits closest to
  `owner-3.jpg` (sculptural brushed metal ribbon with floating glass UI cards),
  and D3 sits closest to `owner-1.jpg` and `owner-4.jpg` (machined glass
  architecture with crisp internal lighting). Between the two, **D3** carries
  both the premium object finish and the clearest strategic story.
- **Riskiest to make well:** **D1** already exhibits the exact small-text fault
  (`"In rpelnel"`, `"Nams"`, garbled calendar numbers, `"Apqvoved"`). Among the
  four new calls (**D2 to D5**), **D3** is the riskiest to generate cleanly:
  asking the model to spell `"Coming soon"` six times on small matte plates
  alongside `"Marketing"` and `"Insurance Brokers"` invites garbled lettering.
  Keep `"Coming soon"` on one shared front rail or two plates at most, leaving
  the other four matte blocks unlabelled. **D4** has a secondary risk: asking
  for `"Insurance Brokers"` to be `"softly out of focus"` will blur the letters
  into illegible AI mush while failing accept row 2.

## 4. Prompt word, claim, and reference audit

- **No prohibited claims or AI terms:** None of the prompts contain `"AI"`,
  superlatives, invented figures, ratings, or compliance marks. UI status words
  (`"Post approved"`, `"Renewal due"`, `"Coming soon"`, `"New post"`,
  `"Approve"`, `"Approved"`) are honest task labels, not claims.
- **Reference-bleed risk (`owner-1.jpg` and `owner-3.jpg`):** Both reference
  images contain three banned elements: **emerald green light**, **full webpage
  headers/headlines/buttons**, and in `owner-1.jpg` a **UAE flag** and
  `"WPS .SIF VERIFIED"` compliance badge (`owner-3.jpg` also has tiny person
  avatars on the `"PEOPLE"` card). Saying `"Images 1 and 2 supply material
  finish, depth and light quality only"` is not enough on its own; each prompt
  must explicitly forbid webpage chrome, green/teal light, badges, and avatars.
- **Settings line conflict:** The notes state `"ratio 16:9 (a settings field,
  never in the prompt)"`, yet every prompt opens with `"Wide 16:9 hero
  picture."` Strip `"16:9"` from all four prompt texts.
- **D3 overlap:** `"right 60 per cent"` conflicts with `"left 45 per cent"`
  quiet ground (60 + 45 = 105). Change `"60"` to `"55"`.

## Verdict

REVISE

1. Remove `"16:9"` from the opening line of prompts D2, D3, D4, and D5 so ratio
   lives only in the settings field as specified.
2. Add an explicit negative guard to prompts D2 to D5 against reference bleed
   from `owner-1.jpg` and `owner-3.jpg`: `"No green or teal light, no webpage
   header, headline or buttons, no avatars, and no compliance badges."`
3. In **D3**, change `"fills the right 60 per cent"` to `"fills the right 55
   per cent"` so it does not intrude into the quiet left 45 per cent, and put
   `"Coming soon"` on one shared front rail across the six dark modules instead
   of six tiny separate plates that will misspell.
4. In **D4**, change `"softly out of focus"` on the `"Insurance Brokers"` card
   to `"slightly recessed in clear, readable focus"` so the second live product
   name does not blur into garbled text and fail accept row 2.
5. In **D5**, anchor the morning timeline and product work so it passes its
   kill test and avoids abstract decoration: add `"08:00"` on the bright final
   card (`"08:00 · Approved"`) and one short task noun under each product title
   (or swap the seven abstract slabs for three clear time steps).
6. If **D1** (`owner-r1.jpg`) enters the final edit round, log the green
   `"Settled"` pill in the Claims table alongside `"In rpelnel"`, `"Nams"`, and
   the calendar row for removal/recolouring.

---

Files sent (17):
- skills/creative-director/SKILL.md
- ../../../tmp/claude-0/s/399037649091/scratchpad/business.md
- skills/industry-playbooks/know-the-business.md
- skills/taste/score-sheet.md
- skills/taste/great-visual.md
- skills/taste/benchmark.md
- skills/taste/gulf-cliches.md
- skills/taste/award-principles.md
- skills/creative-director/frameworks/critique-method.md
- skills/creative-director/frameworks/idea-evaluation.md
- skills/creative-director/frameworks/concept-routes.md
- skills/creative-director/frameworks/ownable-idea-and-hero-story.md
- skills/creative-director/frameworks/distinctive-assets.md
- skills/creative-director/frameworks/reference-analysis.md
- skills/creative-director/frameworks/honest-picture.md
- skills/creative-director/frameworks/ai-asset-direction.md
- skills/creative-director/frameworks/sector-technology.md
Model: gemini-4-carbon
Tokens: 35241 in, 1779 out, 0 thinking
Cost: USD 0.1765
