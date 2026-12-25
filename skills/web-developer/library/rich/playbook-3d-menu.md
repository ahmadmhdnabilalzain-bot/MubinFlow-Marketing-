# Playbook: a 3D restaurant menu that rotates and reveals each dish

Use for a restaurant, cafe or bakery whose menu is a scene: a dish
turns, a lid lifts, the layers and the price appear, the visitor moves
to the next dish. Not for a menu that is a PDF or a photo grid (use
[hero first](../../playbooks/hero-first.md)).

Decision rule: every dish is a real page with its own URL, name, price
in AED, description, allergens and photograph in HTML; the 3D view is a
way to look at it. If the scene never runs, the menu still reads, ranks
and takes orders. A dish never exists only on the canvas.

Verified: 2026-12-13

Methods: [search visibility](search-visibility.md) (one URL per dish, JSON-LD,
history), [loading order](loading-order.md), [accessibility of
3D](accessibility-3d-motion.md), [threads and budgets](threads-and-budgets.md),
[fonts](fonts-arabic-english.md). Scanning and modelling the dishes
(photogrammetry, Blender) belongs to the Blender pack; this playbook sets the
limits and the page.

**Trigger**: a food business wants a 3D or animated menu.
**Inputs**: the menu with prices and allergens, the client's own photographs
or scans (we run no shoots), brand, the order path (WhatsApp, a delivery app
link or a booking link), the languages, the date.
**Output**: a prerendered menu site, a scene rung and a poster rung, a
beacon and a launch record.

## Steps

1. **Write the menu as data**: section, dish, price, allergens, Arabic
   and English names, photo, the colour or model id. One file feeds the
   pages, the scene and the JSON-LD. Done when the client signs the
   file; prices and allergens are theirs to confirm, never the
   agent's.
2. **Choose the visual per dish by what the dish needs**, in this order
   of cost: a photograph with a light turn (a few frames), a looped
   short video turntable, a modelled 3D dish. Default: photographs for
   all, 3D only for the six dishes the client wants to sell. Done when
   each dish has its rung chosen and costed.
3. **Generate one page per dish** (static generation): `/menu/<dish>/`
   in each chosen language (`/ar/menu/<dish>/`
   for Arabic), with title, description, `h1`,
   canonical, text, price, allergens, links to the next and previous
   dish, and the JSON-LD `Menu` data. Done when `curl` on each URL
   shows all of that.
4. **Build the poster rung**: the dish photograph at frame zero's
   framing, fast, with the same layout. This is what search, slow
   phones and reduced motion get. Done when the page sells with the
   scene removed.
5. **Build the scene rung** as a progressive upgrade: a link click swaps the
   dish in place, pushes the same URL, updates `h1`, title and a status line,
   and handles Back ([search visibility](search-visibility.md), section 2).
   Rotate by drag and by buttons; reveal steps (lid, layers) by buttons with
   names. Done when keyboard only walks the whole menu.
6. **Limits per dish model** [judgment]: one item starting point of 20,000
   triangles and one 1024 square texture set per dish on the mid tier; load
   only the visible dish and
   the next; dispose the one before. Done when the checker passes on a
   manifest for the heaviest dish.
7. **Text in the scene** (a price tag, a label): HTML first; if drawn
   on a canvas texture, load the face first and draw the Arabic with
   `direction` set ([fonts](fonts-arabic-english.md), section 5).
8. **Order path**: a visible "Order on WhatsApp" link with the dish
   name filled in, in HTML; no step needs the scene. Done when the link
   works on the poster rung.
9. **Beacon, checks, handover** as in [the configurator
   playbook](playbook-3d-configurator.md), steps 8 to 12.

## Quality gate

- Raw HTML of every dish URL: unique title, `h1`, price in AED,
  allergens, links, canonical, parsable JSON-LD that matches the page.
- Poster rung: LCP 2.5 s or less and layout shift 0.1 or less in the
  field at the 75th percentile.
- Scene rung: INP 200 ms or less at the 75th percentile; one WebGL
  context alive; the previous dish disposed.
- Keyboard walks every dish and every reveal; the status line names the
  dish; reduced motion shows stills.
- `rich-site-check.mjs` passes on the dish template.
- Allergen text identical in HTML and on the scene; the client signed
  the allergen list. No health or halal claim is added by the agent;
  the client's own statement is used as given. [judgment]

## Worked example (invented business)

Marsa Table, a Levantine restaurant in Abu Dhabi. Invented menu.

- Dishes: lamb kofta (AED 68), hummus with pine nuts (AED 34), knafeh
  (AED 42), and 21 more in four sections.
- Visuals: photographs for 18 dishes; short video turntables for 3
  desserts; a modelled 3D knafeh whose top lifts to show the cheese,
  and the kofta platter.
- URLs: `/menu/`, `/menu/kofta/`, `/menu/hummus/`, `/menu/knafeh/` and
  the Arabic set; the page for each dish was built and fetched with no
  script: four unique titles in four URLs, three links, three menu items
  in the JSON-LD, AED in the HTML.
- Behaviour built: a click on a dish name changes URL, `h1`, title and
  status in place; Back returns; with reduced motion or no WebGL the
  photograph stays.
- Budget (mid tier): 20,000 triangles and one 1024 square texture set
  per dish (starting points); the checker on a 3-texture manifest of 1024
  square RGBA is about 16 MiB, inside the 96 MB tier.
- The client may read after two weeks (we keep no watch): share of visits per
  rung, p75 INP on the
  scene rung, order-link taps per dish split by rung. No figures are
  given here; any would be invented. A high poster share is a finding
  for the client (in-app browsers of delivery and social apps show the
  poster rung), not a defect.

## Choosing

- **3D menu**: a few to a dozen dishes whose shape sells them, a venue
  that can check the models against the real dish and a booking path
  that works without the scene.
- **Photo menu with depth images**: most dishes, a changing menu or no
  model budget; the safer default.
- **Configurator instead**: the guest builds a dish or a set meal with
  priced options; a plain menu does not need one.
- **Story instead**: a venue selling an experience or a chef's journey,
  not dishes.
- Decide by how many dishes need shape and who owns model approval.
  [judgment]

## Fits and does not fit

This playbook fits a 3D menu; it does not fit a brochure site with a model as
decoration, or a client who cannot supply the data it starts from. Name
the playbooks you rejected and why: the configurator for a choice-led
site, the menu for a content-led catalogue, the story for a linear
narrative. The worked example is one case, not a template.

## Failure modes

- One page for the whole menu with the dish list inside the scene.
- Prices drawn only on the canvas; a price edited in one place and not
  the other.
- A modelled dish for every item before the photographs exist.
- An allergen shown only after a click.
