# Website visuals (`website-visuals`)

- Client: Najma Dental Clinic (fictional)
- Version: v1, 2027-06-14
- Author: `generation-specialist`
- Status: in review
- Built from: `website-concept` v1 (signed off, 2027-06-08),
  `brand-guidelines` v1 (signed off, 2027-05-20)
- Reviews: `creative-director`: agree, 2027-06-15;
  `quality-reviewer`: agree, 2027-06-15
- Sign-off: `creative-director`, 2027-06-16

## Assets

### Asset home-hero
- id: home-hero
- page: home
- kind: image
- maker: generation-specialist
- prompt: a bright dental waiting room in Dubai, pale oak, soft daylight
  from the left, a green plant, wide framing with an empty area on the
  right for the headline; no people, no signs, no lettering
- model: GPT Image 2.6, high quality
- size: 3:2, 2400 px long edge
- format: WebP, 180 KB budget
- alt: A bright, quiet waiting room with pale wood and a green plant
- checks:
  - no text, logo or person anywhere in the frame
  - brand green and cream only, as in the brand guidelines
  - the right third is plain enough for the headline at phone width
- licence: generated for the client; no supplied file used

### Asset home-tooth-scene
- id: home-tooth-scene
- page: home
- kind: scene-3d
- maker: blender
- prompt: one smooth ceramic tooth on a cream plinth, slow quarter turn,
  soft studio light, brand green backdrop, no text
- model: Blender 4.2, Cycles render, GLB for the page
- size: 1600 x 900 render; GLB under 1.5 MB
- format: GLB, with a WebP poster
- alt: A smooth white tooth model turning slowly on a cream plinth
- checks:
  - the loop closes without a jump at the turn point
  - GLB under 1.5 MB and the poster under 120 KB
- licence: modelled for the client in Blender; no stock model used

### Asset services-icons
- id: services-icons
- page: services
- kind: graphic
- maker: graphic-designer
- prompt: six line icons for the services list, one stroke weight, brand
  green on transparent, square, no lettering inside the icon
- model: vector drawing, SVG
- size: 64 x 64 grid, scalable
- format: SVG
- alt: Not applicable: decorative, the service name sits beside each icon
- checks:
  - one stroke weight and one corner style across the six
  - each icon reads at 24 px on a phone
- licence: drawn for the client; the icon set is original

## Prompt review
| Asset | Verdict | Note | Date |
|-------|---------|------|------|
| home-hero | change | Remove the sign on the wall | 2027-06-10 |
| home-hero | agree | Sign removed; exclusions now name it | 2027-06-11 |
| home-tooth-scene | agree | Brief fits the Blender scene list | 2027-06-11 |
| services-icons | agree | Brief is clear for the icon set | 2027-06-11 |

## Alternatives rejected

- home-hero: Chosen: a generated plate, because the clinic has no
  photograph of an empty room.
  - Rejected 1: a stock photograph. Why: the licence line allows no use
    on a commercial site for this set. Tried: no.
  - Rejected 2: a photograph of the clinic. Why: the fit-out is not
    finished. Tried: no.
  - Reopen when: the fit-out is finished and photographed.
- home-tooth-scene: Not applicable: Blender is the only route that
  gives a loop the page can hold under its weight budget.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Client photographs of the finished room | `client` | 2027-07-01 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `web-developer` | Place each asset on its page from this list | - |
| `graphic-designer` | Draw the icon set from the brief | 2027-06-18 |
| `seo-specialist` | Read the alt texts and file names | - |
| `creative-director` | Review and sign the set | 2027-06-16 |
