# Website visuals (`website-visuals`)

- Client: Najma Dental Clinic (fictional)
- Version: v1, 2027-06-14
- Author: `generation-specialist`
- Status: in review
- Built from: `website-concept-pictures` v1 (signed off, 2027-06-08),
  `brand-guidelines` v1 (signed off, 2027-05-20)
- Reviews: `creative-director`: agree, 2027-06-15;
  `quality-reviewer`: agree, 2027-06-15
- Sign-off: `creative-director`, 2027-06-16

## Base
- Concept: glass-smile
- Asset: home-hero

## Picture plan
| Page | Slot | Assets | Moving elements |
|------|------|--------|-----------------|
| home | hero, wide | home-hero, home-hero-ring, home-hero-cards | 2 |
| home | hero, phone | home-hero-phone | 0 |
| home | hero, Arabic | home-hero-ar | 0 |
| home | product, live 3D | kit-packshot | 0 |
| services | list | services-icons | 0 |

## Assets

### Asset home-hero
- id: home-hero
- page: home
- kind: image
- maker: generation-specialist
- route: chosen-concept-picture
- reason: for a parent choosing a clinic, to make them book a first
  visit; from the home page script
- prompt: the concept picture the creative director chose, glass-smile,
  taken as it is: a glass tooth sculpture floating above pale oak, soft
  daylight, wide framing with calm ground on the right for the headline
- model: Nano Banana 3
- size: 16:9, 2400 px long edge
- format: WebP, 180 KB budget
- alt: A glass tooth sculpture floating above pale oak in soft light
- words in the picture: none
- checks:
  - brand green and cream only, as in the brand guidelines
  - the right third is calm enough for the headline at phone width
- licence: generated for the client; no supplied file used

### Asset home-hero-ring
- id: home-hero-ring
- page: home
- kind: layer
- maker: generation-specialist
- route: edit
- edit of: home-hero
- prompt: from home-hero, keep the tooth, the oak and the light as they
  are; show only the thin ring of light around the tooth, on a
  transparent ground
- model: Nano Banana 3, edit
- size: 16:9, 2400 px long edge, same frame as home-hero
- format: WebP with alpha
- alt: Not applicable: decorative
- words in the picture: none
- checks:
  - the ring sits on the same pixels as in home-hero
  - the edge is clean on the dark and the light header
- licence: generated for the client from home-hero

### Asset home-hero-cards
- id: home-hero-cards
- page: home
- kind: layer
- maker: generation-specialist
- route: edit
- edit of: home-hero
- prompt: from home-hero, keep everything as it is; show only the three
  floating cards beside the tooth, blank, on a transparent ground
- model: Nano Banana 3, edit
- size: 16:9, 2400 px long edge, same frame as home-hero
- format: WebP with alpha
- alt: Not applicable: decorative
- words in the picture: none
- checks:
  - the cards sit on the same pixels as in home-hero
  - the cards are blank: the page sets their words as live text
- licence: generated for the client from home-hero

### Asset home-hero-phone
- id: home-hero-phone
- page: home
- kind: image
- maker: generation-specialist
- route: edit
- edit of: home-hero
- prompt: from home-hero, re-frame to 4:5 with the tooth centred and calm
  ground above it; keep the object, the light and the colours
- model: Nano Banana 3, edit
- size: 4:5, 1600 px long edge
- format: WebP, 90 KB budget
- alt: A glass tooth sculpture floating above pale oak in soft light
- words in the picture: none
- checks:
  - the tooth reads on a phone in sun
  - the top third is calm enough for the headline
- licence: generated for the client from home-hero

### Asset home-hero-ar
- id: home-hero-ar
- page: home
- kind: image
- maker: generation-specialist
- route: edit
- edit of: home-hero
- prompt: from home-hero, move the calm ground to the left for the Arabic
  headline; keep the object, the light and the colours; do not mirror
- model: Nano Banana 3, edit
- size: 16:9, 2400 px long edge
- format: WebP, 180 KB budget
- alt: A glass tooth sculpture floating above pale oak in soft light
- words in the picture: none
- checks:
  - the left third is calm enough for the headline
  - nothing is a mirror image of the English picture
- licence: generated for the client from home-hero

### Asset kit-packshot
- id: kit-packshot
- page: home
- kind: scene-3d
- maker: blender
- route: blender-exact-shape
- exact shape of: the clinic's own whitening kit box
- prompt: the supplied box model on a cream plinth, slow quarter turn,
  soft studio light, brand green backdrop; the box label reads NAJMA WHITE
- model: Blender 4.2, Cycles render, GLB for the page
- size: 1600 x 900 render; GLB under 1.5 MB
- format: GLB, with a WebP poster
- alt: The Najma whitening kit box turning slowly on a cream plinth
- words in the picture: NAJMA WHITE; spelling: checked
- checks:
  - the box matches the client's own box in shape and label
  - the Home page's depth (`LEDGER.md` 5bb): live 3D; the flat hero layers
    are not depth on their own
  - GLB under 1.5 MB and the poster under 120 KB
- licence: the client's supplied box model; the client's own only

### Asset services-icons
- id: services-icons
- page: services
- kind: graphic
- maker: graphic-designer
- route: graphic
- prompt: six line icons for the services list, one stroke weight, brand
  green on transparent, square, no words inside the icon
- model: vector drawing, SVG (small one-colour menu icons)
- size: 64 x 64 grid, scalable
- format: SVG
- alt: Not applicable: decorative, the service name sits beside each icon
- words in the picture: none
- checks:
  - one stroke weight and one corner style across the six
  - each icon reads at 24 px on a phone
- licence: drawn for the client; the icon set is original

## Prompt review
| Asset | Verdict | Note | Date |
|-------|---------|------|------|
| home-hero | agree | The chosen picture, no change asked | 2027-06-10 |
| home-hero-ring | change | Name what must stay as it is | 2027-06-10 |
| home-hero-ring | agree | Keep list added | 2027-06-11 |
| home-hero-cards | agree | Blank cards; words are live text | 2027-06-11 |
| home-hero-phone | agree | Edit of the base, not a redraw | 2027-06-11 |
| home-hero-ar | agree | Calm ground moved; not mirrored | 2027-06-11 |
| kit-packshot | agree | The box shape is the client's | 2027-06-11 |
| services-icons | agree | Brief is clear for the icon set | 2027-06-11 |

## Alternatives rejected

- home-hero-ring, home-hero-cards: Chosen: edit prompts on home-hero,
  because the layers then sit on the same pixels.
  - Rejected 1: draw each layer again from zero. Why: the layers did not
    line up with the base in the first test. Tried: yes (two layers
    drifted by more than 20 px).
  - Rejected 2: cut the layers from the flat picture. Why: the parts
    hidden behind the tooth are missing. Tried: no.
  - Reopen when: the picture model cannot keep a frame between edits.
- home-hero, home-hero-phone, home-hero-ar, kit-packshot,
  services-icons: Not applicable: the route follows from the rule; the
  base is the chosen picture, an edit keeps it, only the box needs
  Blender, and graphics are drawn.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Client file of the whitening kit box | `client` | 2027-07-01 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `web-developer` | Place each asset on its page from the plan | - |
| `graphic-designer` | Draw the icon set from the brief | 2027-06-18 |
| `seo-specialist` | Read the alt texts and file names | - |
| `creative-director` | Review and approve the set | 2027-06-16 |
