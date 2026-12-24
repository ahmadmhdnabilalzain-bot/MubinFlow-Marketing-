# Nine idea patterns from the best sites, matched to UAE clients

Use at the start of any brief that asks for a site "like the best ones",
before a tool is chosen. The teardown found that the sites people
remember were built on one idea each, and the tools followed. This
file names nine such ideas, what each costs, and which client suits it.
It extends [award techniques](../../frameworks/award-techniques.md)
section 1 (the idea comes first); it does not repeat the techniques.

Verified: 2026-12-13. Evidence: the 41-site teardown [S724], findings 1
to 14; award context [S700][S702]. A site is named only to show where the
pattern was seen; no look is to be reproduced.

**Rule**: pick the pattern from what the client sells and what proof they
have, not from what looks new. Write the idea in one sentence a visitor
could repeat, then check the cost tier before showing it to the client.

## The nine patterns

1. **One object, given weight.** A single product, lit and moved as if it
   mattered. Seen on a fictional-product launch (19.4 MB, 63 screens).
   **Fits**: a perfume or oud bottle, a watch, a coffee tin, a bike frame.
   **Cost**: tier 2 to 3 (a compressed glb, aim 1.5 MB, a poster).
   **Depart when**: the product is a service. **Trap**: 63 screens with no
   job each.
2. **A verb.** The visitor does one thing: drive, break bricks, pour.
   Seen on a drivable portfolio (7.5 MB) and a brick-breaker campaign.
   **Fits**: a campaign with a prize, a car or bike brand, a game-like
   quiz. **Cost**: tier 3. **Trap**: untrusted client scores; textures
   shipped as PNG (17 MB on one site).
3. **A toggle.** Two states of one scene that the visitor flips: human or
   machine, day or night, before or after. Seen on a studio home page.
   **Fits**: a majlis lit by day and by lamplight, a villa before and after
   a renovation, a clinic room. **Cost**: tier 2. **Trap**: two full
   scenes; swap materials and lights instead.
4. **One type voice and one colour.** No engine, a strong voice, small
   videos. Seen on a 1.0 MB studio page. **Fits**: law, advice, consulting,
   a studio, a clinic. **Cost**: tier 1, with depth made in
   advance (5bb). **Trap**: voice without proof;
   still show real work.
5. **A place that changes.** A terrain, a night scene, a season. Seen on a
   resort (28 MB with seasonal maps) and a developer's night scene (24
   MB). **Fits**: a desert camp at dawn and dusk, a marina at night, a
   resort across the year. **Cost**: tier 3. **Trap**: ten-MB texture
   sets; one time of day loads, the second on choice.
6. **Product interface as the hero.** The real screen, a short loop, an
   accent object. Seen on software sites (group median 7.2 MB). **Fits**: an
   app, a dashboard, a booking tool. **Cost**: tier 1 to 2. **Trap**: a 3D
   object that does not explain the product.
7. **A photograph and a reservation.** The room and a button. Seen on a
   fine-dining site (27 MB, nearly all photographs) and a hotel group (11.9 MB,
   video-led). **Fits**: a restaurant, a café, a salon, a clinic. **Cost**: tier
   1 with depth made in advance (5bb). **Trap**: 7 MB JPEGs; a pop-up over the
   button.
8. **Film first, numbers second.** A film or photograph, then three spec
   counters or one proof line. Seen on three car makers (Lotus, Lucid, McLaren).
   **Fits**: cars, bikes, boats, property. **Cost**: tier 2 (video weight).
   **Trap**: an 8 to 20 MB hero with a consent layer on top.
9. **A character and a voice.** Illustration, copy and personality carry
   the brand. Seen on a drinks brand, an oat-drink brand and a studio.
   **Fits**: a food or drink brand with attitude, a retail brand.
   **Cost**: tier 1 to 2. **Trap**: heavy video and layout shift (one site
   shifted 0.7 in the lab).

## Cost tiers

Starting budgets, not ceilings: there is no fixed whole-page limit; write
the page's budget by stage and measure it.

- **Tier 1**: no 3D engine; page aim 3 MB on desktop; stage 0 only.
- **Tier 2**: one small scene or loop; page aim 6 MB; scene stage aim 3 MB on
  a phone.
- **Tier 3**: a real-time scene or world; staged loading
  ([weight ledger](weight-ledger-from-teardowns.md)); scene stage aim 5 MB on
  desktop; poster, fallbacks and the first-frame mark
  ([first frame and gates](first-frame-and-gates.md)).

## Choosing

1. Ask what the client sells: an object, a place, a service, software,
   food, or a vehicle.
2. Ask what proof exists: product shots, a site, real work, footage.
3. Match a pattern; read the cost tier against the budget. Where the client has
   no photographs or model, we generate or render the scene, never a real
   product (4cq, 5ad).
4. Show the client the one-sentence idea and a still, before any build.
5. **Default**: if two patterns fit, take the depth the client picked;
   never a flat site (5bb).
6. **Depart when**: the client's competitors already use the same pattern;
   then change one of its parts (the verb, the place, the toggle) so the
   site is not a copy of the category.

## Arabic and right to left

The idea must read in Arabic first if Arabic is the main language: a verb, a
toggle label and a counter need Arabic words that fit the space; the object or
place sits at the inline end; the one type voice is tested in an Arabic face,
not translated into a Latin one
([bilingual and crawlable rich sites](bilingual-and-crawlable-rich-sites.md)).
Never claim a compliance or certification in the idea line.

## Trap across all nine

Starting from a technique ("we need WebGL") instead of an idea. The two
lightest rich pages in the teardown (1.0 and 1.7 MB) carried voice and
motion with no 3D engine at all. [S724]

## Fits and does not fit

Each of the nine patterns fits only the client kind named in it; none is a
default. For a brief, name the pattern chosen, why it fits this seller and
proof, and why the two nearest patterns do not.
