# Framework: print processes and the choice between them

Verified: 2026-12-13

## When to use

Use it when a quote, a spec or a brief forces a process choice: offset,
digital toner, digital inkjet or liquid-toner, screen, large-format
inkjet, flexo, pad. The choice sets cost, colour control, stock range,
finishing options and lead time, so it is made before the file is
built. The printer names the machines; this file gives the reasons.

## How each process makes money and where it breaks

1. Sheet-fed offset lithography. Plates and make-ready are the set-up;
   after that each sheet costs little. Rewards long identical runs
   [S5219]. Strengths: exact Pantone match, metallic and special inks,
   varnish, foil, emboss, the widest stock range, the lowest cost per
   piece on long runs [S5218]. Limits: set-up cost on a short run,
   plates mean no per-copy variation, a day or more more lead time.
2. Digital toner. No plates; a click charge per page [S5219]. Short
   runs are cheap and variable data is possible [S5218]. Limits: stock
   range and weight limits, a toner layer that can crack on a fold
   across the grain, spot colours simulated, metallics limited.
3. HP Indigo liquid-toner digital. Images at 812 dpi [S5218]; closer to
   offset in look, Pantone matching by ink mixing on some models. Ask
   the printer which machine and which spot-colour options.
4. Production inkjet (sheet or roll). Wins high volume transactional
   work [S5219]; for a business kit, mainly books and mailers.
5. Screen printing. One squeegee pass per colour, thick opaque ink on
   almost any substrate: textiles, plastics, signs, bags, cards on dark
   stock. Limits: no fine photographic detail, a screen per colour.
6. Large-format inkjet (eco-solvent, latex, UV flatbed). Banners,
   vehicle wraps, rigid boards, exhibition graphics; see
   [large format](../playbooks/plan-large-format-and-fleet.md).
7. Flexo (labels, bags, cartons by the thousand). Plates and anilox
   rollers; economic from long runs.
8. Pad and laser engraving, sublimation, DTF and embroidery are
   decoration processes for objects and textiles; see
   [promo products](../playbooks/make-promo-products.md) and
   [uniform marks](../playbooks/make-uniform-marks.md).

## The crossover, and why it moves

Digital is generally cost-effective to about 500 copies; newer presses
push the crossover to 1,000 to 1,500 copies [S5218]. For letter-size
colour pages another source puts toner against offset near 5,000 to
8,000 [S5219]. The two numbers differ by a factor of ten because size,
coverage, stock, finishing and the shop's own machines decide it.
Rule: ask for two quotes at three quantities (for example 500, 1,000,
5,000) and read the crossover from the quotes, not from a table.
Starting point: under 500 digital, over 5,000 offset, between them quote
both. Depart when: the run must vary per piece (names, numbers,
addresses): digital at any quantity. Depart the other way when an exact
brand colour, a metallic or a foil is needed: offset or foil on digital
stock, whatever the quantity.
Trap: the vendor's price reflects its own installed machines more than
your job [S5219]. A quote that is far off is a machine fact, not a
margin fact; get another quote.

## What changes in the file

- Offset: CMYK to the printer's named profile (see
  [colour and proofs](colour-and-proofs.md)); spot colours as named
  separations; bleed 3 mm unless the printer says otherwise.
- Digital: the printer converts; send the profile they name; check
  that large solid areas do not band and that the fold does not crack.
- Screen: separations per colour, vector art, minimum line about 0.25
  mm [judgment]; halftone only if the printer asks.
- Large format: resolution from viewing distance, not from size; see
  [sign arithmetic](sign-arithmetic.md).

## Choosing

- 300 cards with two-sided foil for a boutique law firm: offset or a
  digital press plus foil as a separate pass. Not pure digital toner:
  foil needs a toner-safe sheet and a heat-set film (ask). Not screen:
  foil is not a screen ink.
- 150 invitations, each with a guest name and table: digital toner.
  Not offset: plates make every copy the same; the name pass would be a
  second run.
- 10,000 menus, one design, a bold brand red: offset with a spot red.
  Not digital: click cost on 10,000 and a red that shifts across the
  run.
- 60 tote bags with a one-colour logo: screen on cotton. Not digital
  toner: it does not print on fabric.
- 40 staff polos with a two-colour crest: embroidery or screen; see
  [uniform marks](../playbooks/make-uniform-marks.md). Not offset.
- A 24-page catalogue, 300 copies: digital toner or Indigo, stitched.
  Not offset: plates for 300 copies are the larger share of the price.
- A 6 m facade banner: large-format inkjet. Not any sheet process.
The agent writes why the chosen process fits this brief and why the
nearest alternative does not; no line above is a default (4gx).

## Worked example (invented)

Brief: a Sharjah bakery chain wants 2,000 box stickers in a brand
orange and 20 menu boards. Quotes at 500, 2,000, 5,000: digital
labels are cheapest at 500, equal at 2,000 and dearer at 5,000;
the flexo quote carries a plate cost that makes 500 dear. Decision:
digital at 500 for the first run to prove the design; flexo on the
second run when the artwork is signed and the colour is matched. Menu
boards: UV flatbed. The write-up names why not offset (plate cost on
2,000) and why not screen (a gradient in the brand mark).

## Run here

`print-checks.mjs fit` gives items per sheet for each process's sheet
size, so the quote's click count can be checked; see
[imposition](imposition.md).
