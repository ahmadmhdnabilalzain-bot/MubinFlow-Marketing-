# Blender: the product in a place of its own

A plain sweep is for a cut-out on a shop shelf. Do not give every
business the same wall: the hero stands where the product belongs.

- A surface from its world (stone ledge, palm wood, a workshop bench).
- The light of one time of day, with its direction (low warm sun through a
  window: the frame's shadow says so without showing a window).
- ONE true companion: something that is really there with it and says what
  it is (a clay dish of the syrup). Never a heap of props, never food
  modelled from shapes (`blender/when.md`).
- The product stays the sharpest, brightest thing, label clear.

## How to see each fault

Look at the still at full size, then crop the thing itself and enlarge it.

- **Faceted vessel.** Run your eye along the rim and belly: any straight run
  or corner is a fault. Cure: `round_off` on the profile, more points.
- **Liquid as a disc.** It must show depth (amber at the thin edge, dark in
  the middle), climb the wall a little and carry one gleam. A single flat
  tone or a hard grey slab is a fault. Cure: a closed body with a meniscus,
  absorption inside it, `visible_shadow = False` so light gets in.
- **A lamp in the glass.** A round or square spot is a fault. A window reads
  as tall soft bars with a break, bending with the shoulder. Cure: hide the
  lamps from reflections; mirror soft panes placed near.
- **Stretched grain.** A low camera squashes the ledge. If the speckle reads
  as sideways streaks, stretch the noise in depth (the mapping in `mat`).

Run on the syrup bottle; a second reader passed all four (the liquid and the
window only just):
`docs/verification/clean-pool/make-blender-stills/6-syrup-in-its-place.jpg`.
Change the surface, the companion, the sun and the colours per business; the
dish is this product's, not a template. The scripts: `blender/place-scene.md`
and `blender/place-light.md`.
