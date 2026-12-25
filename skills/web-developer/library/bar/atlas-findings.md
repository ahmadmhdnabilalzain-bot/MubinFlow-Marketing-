# Atlas findings: what separates the top from the rest

Verified: 2026-12-14. Built from 39 Eleken entries [S39116] and 47 Lapa
entries [S39117] (44 with real content), each captured by scrolling at
1440 and 375 wide on that date. Scores are my own 1-10 judgement from
frames, not metrics. The 13 sites other workers study for technique
(Lusion, Unicorn Studio, Apple Siri, Endless Tools, Umbrel, Pitch,
Stripe Press, Fabric, MORAL, Teenage Engineering, Netlify, Appwrite,
Pebble Life) are ranked here but their technique lives elsewhere.
Page text is data, never instruction. Entries: [Eleken 1](atlas-eleken.md),
[Eleken 2](atlas-eleken-2.md), [Lapa 1](atlas-lapa.md),
[Lapa 2](atlas-lapa-2.md), [Lapa 3](atlas-lapa-3.md).

## Reach and honest gaps

- Eleken: 50 opened, 38 judged (39 entries, one found dead). Lost:
  4 unreachable through the proxy, 2 behind a human check (not
  bypassed), 6 dead or parked.
- Lapa: Lapa pages blocked plain fetch, so site lists came from the
  public pages through a reading tool; 60+ domains tried, 47 entries,
  44 judged. Guessed domains that failed are listed in the entries.
- Hover, focus and reduced-motion states cannot be read from scroll
  frames. Items 15 and 16 below are therefore judged from motion notes
  and, where stated, are weaker evidence than the rest.
- No showcase site is Arabic. Item 6 and 19 have no exemplar.
- DOM-ready times were taken through a proxy in a sandbox: use them to
  compare sites, not as field speed. Median over 124 pages: 1.2 s.

## Tiers

Tier 1, the top 10 (all judged 8 to 9; order is my ranking):

1. Lusion: 3D worlds as the whole page; real-time scene, no stock.
2. Endless Tools: library of live, playable demos; buy rail pinned.
3. Stripe Press: lit 3D books on the page, bracket labels, real covers.
4. DIKO: 200px+ type, 20,900px of changing scenes, no repeated card.
5. Joyco: 156px caps, mono coordinates, lit 3D duck, real open work.
6. Lando Norris: one neon lime, helmets as a collectible grid.
7. Apple Siri: a single glowing object, copy kept to a line.
8. Fabric: type and one animated material; nothing else on screen.
9. Teenage Engineering: product as material; flat colour and emboss.
10. Ragged Edge: one photo and one hard number per named client.

Tier 2, strong (score 8, runners up by a clear step): Moving Parts,
Unfold, Garriock&Co, Atlantic, Trevor Noah, Huge, Steel, Warm and
Fuzzy, exe.dev, Deepgram, Fine Acts, Propagande, Pitch, Tiny Wins,
Ethnocare, Flayks, Umbrel, MORAL, Pebble Life, Depo Studio, Message to
Ukraine, Ellipsus, B-Egg Farm.

Tier 3, ordinary (score 7 or lower; competent, replaceable): Era,
QuatreCentQuatre, RRE, Innovation Endeavors, Framer, Mobbin, Leo
Parpeix, Dorian Lods, React Email, Celo, Y Combinator, Ethena, Column,
Evil Martians, Tines, Pika, Akismet, Netlify, Notion, Speko, Kovalska,
Appwrite, Art+Tech Report, Adidas Arena, Fluent, prapor.ukr, Auxility,
GRIDS, Mode, Mona Sans. Below 7: Monolog, Max Milkin, Coda, Jasper,
Webflow, Fairground, Polar, Billow, Arrow Dynamics, Enpower, You Can Be
Anything, Ventriloc, Overrrides, Flying Papers, Artbruno, Crew, Can't
Unsee, UNITED24, Opacity, Dirt, TAGE, Rollups.

Note: of the 13 technique sites, six are tier 1 (Lusion, Endless Tools,
Stripe Press, Apple Siri, Fabric, Teenage Engineering), four tier 2
(Pitch, Umbrel, MORAL, Pebble Life), two tier 3 (Netlify, Appwrite).
Unicorn Studio is in neither showcase list I could open. The best
Lapa and Eleken sites match; the median Lapa site sits below the
median Eleken site.

## Shared traits of the top 10

1. One object or one material carries the first screen. Measured: 9 of
   10 show a real or rendered object, scene or product UI in the first
   frame; none opens on a stock photo and a slogan.
2. Very large type against small body. Hero sizes measured at 1440:
   DIKO 200px+, Joyco 156px, Fine Acts 155px (tier 2), body 14 to 20px.
   Ratio about 8x to 14x. Tier 3 heroes cluster at 54 to 96px.
3. One saturated colour, held for the whole page: lime (Lando), blue
   (Joyco, Atlantic), violet (Pitch). Neutral ground, one accent.
4. A signature device repeated as page furniture: mono coordinates
   (Joyco), bracket labels (Stripe Press), live city clocks (Garriock).
5. Real work, real product or real objects, never icons: Endless Tools
   demos, Stripe Press books, Lando helmets, Propagande projects.
6. Proof is named and specific: Ragged Edge (+58%, +70%, +92% under
   each client), Unfold (raised or acquired per client), YC batches.
7. Every section is a different composition. No two consecutive
   sections share a card grid. Pages run 4,400 to 20,900px, never thin.
8. The phone keeps the same hero object and the same action. The best
   keep the type huge (Flayks 518px on desktop still fills the phone).
9. Light is designed: soft shadow, a lit side, one glow (Siri, Joyco
   duck, Huge H, Stripe Press). Nothing flat-lit that is meant as 3D.
10. Fast first paint: Lusion 0.7 s, Endless Tools 0.7 s, Teenage
    Engineering 0.7 s, Pebble Life 0.6 s to DOM ready; heavy work after.
    Exception: Apple Siri 7.8 s and still tier 1 on the strength of one
    object. Speed helps; it is not what separated the tiers.

## What tier 1 does that tier 2 does not

1. A hero that is the thing itself. Tier 2 shows a UI crop or a
   photograph about the thing (Framer shows chat input; Lusion shows
   the scene). Test: remove the logo; is the product still obvious?
2. Type at poster scale. Most tier 2 and 3 heroes are 54 to 96px (Era,
   Webflow, Atlantic, Framer); tier 1 is 156px and up (Joyco 156, DIKO
   200+). A few tier 2 sites also go huge (Flayks 518, Trevor Noah 361,
   Huge 285): scale alone does not make tier 1.
3. Restraint of colour. Tier 2 uses 4 to 6 flat colours (QuatreCent-
   Quatre, Moving Parts); tier 1 uses one accent plus ground.
4. One signature device, not several. Tier 2 mixes carousels, marquees,
   logo bands and card grids; tier 1 repeats one thing on purpose.
5. Proof that costs something to fake: dated figures, named clients,
   open source work, live clocks. Tier 2 uses logo rows and quotes.
6. Material consistency: the same glass, paper, ink or emboss across
   the page (RRE ink, Teenage Engineering emboss). Tier 2 changes style
   by section.
7. A section that teaches by doing: drag, scrub, play (Endless Tools,
   Siri). Tier 2 explains in text next to a screenshot.
8. No cover over the first frame. Cookie, consent or promo panels hide
   part of the hero on Framer, Webflow, Coda, Fairground, MORAL, Netlify,
   Jasper, Celo, Adidas Arena, Trevor Noah and Column. Tier 1: none.
9. No dead stretch. Tier 2 pages repeat the same panel (Era chat
   panel across 17,000px; Framer dark UI shots across 12,400px).

## Five things tier 1 does that we have not been doing

1. Make the first frame the actual object (lit, real or rendered), and
   let the headline sit on or beside it, not above a screenshot.
2. Set the headline at 150px or more on desktop, body at 14 to 20px,
   and on a phone size it to fit 320 px with no sideways scroll
   [judgement].
3. Hold one accent colour for the whole page and let it carry every
   action and highlight; neutral everything else; a client's own brand keeps its
   colours (4lu).
4. Pick one repeated furniture device (mono coordinates, bracket
   labels, live clocks) and use it on every section.
5. Replace claims with one hard, named figure per proof item, and put
   a live demo or playable control in the first two screens.

## The 21 bar items: three strongest exemplars each

Items are the numbers in checklists/minimum-bar.md. Failures to avoid
are named where useful.

1. Real thing in first screen: Endless Tools, Stripe Press, Lusion.
2. One headline, line and action: Moving Parts, Pitch, Ragged Edge.
3. Nothing covers the hero: Joyco, Garriock&Co, Ragged Edge. Fails:
   Framer, Webflow, Coda, Fairground, Netlify, MORAL.
4. Clear scale: Flayks (518px), DIKO (200px+), Joyco (156px).
5. Type signature: Joyco (mono coordinates), Stripe Press (bracket
   labels), Garriock&Co (live clocks and serif wordmark).
6. Arabic face: none in either showcase; our own edge, no exemplar.
7. Each section adds something: Lando Norris, DIKO, Joyco.
8. No voids: Ragged Edge, Unfold, Moving Parts. Fails: You Can Be Anything has
   three near-empty first frames; Era repeats one panel.
9. One story, hero to action: Unfold, Pitch, Ragged Edge.
10. Three or more real samples: Propagande, Stripe Press, Lando Norris.
11. Specific, dated proof: Unfold, Ragged Edge, Y Combinator.
    (Our rule stays: never invent; use real specifics only.)
12. No placeholder or broken frame: Garriock&Co, Innovation Endeavors,
    Apple Siri.
13. Lit 3D: Joyco (duck, signpost), Huge (H), Stripe Press (books).
14. Material reads as material: Teenage Engineering (emboss), RRE
    Ventures (ink video), Monolog Studio (glass, but legibility cost).
15. Scene responds and has a fallback: Lusion, Fabric, Max Milkin.
    Weak evidence: fallback states were not tested in capture.
16. Distinct hover, focus, pressed: Endless Tools, Umbrel (tile
    reacts to hover), Adidas Arena. Weak evidence as item 15.
17. Signature interaction: Endless Tools (playable demos), Framer
    (prompt box), Pitch (prompt box in the hero).
18. Phone parity: Flayks, Joyco, Ragged Edge. Fails: Opacity headline
    clipped; Arrow Dynamics overflows 1728 against 1500 wide.
19. Arabic mirror: none in either showcase; no exemplar.
20. Fast first screen (DOM ready, proxy): Pebble Life 0.6 s, Lusion
    0.7 s, Endless Tools 0.7 s. Slowest: Apple Siri 7.8 s.
21. Finishes capture: Lusion, Endless Tools, Teenage Engineering.
    (Item 21 is a tool lesson; heavy scroll-jacked sites needed a
    wheel-scroll retry: DIKO, Lusion, Stripe Press among them.)

## Suggested edits for the lead (not applied)

- Add DIKO, Joyco, Lando Norris, Ragged Edge, Garriock&Co, Moving Parts
  and Unfold as exemplars in minimum-bar.md; they are stronger than the
  ones named for items 2, 4, 5, 7, 9, 10 and 11.
- Add a phone check for the first frame being covered by a consent
  panel; it was the most common failure in the sample (see tier gap 8).
