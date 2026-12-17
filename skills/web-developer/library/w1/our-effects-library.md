# Our live effects library

Use when a site wants a live shader object, a curved card gallery, a
tunnel, a film strip or an edge blur. Take it from here. Do not buy a
kit, copy one, or re-skin a rival's effect (LEDGER 4ng, 4mt).

Verified: 2026-12-17

## What is in it

`packages/site-shaders` holds seven effects, written by us in WebGL
(no GSAP, no three.js): `orb` (plasma orb), `blob` (soft metal blob),
`glass` (chromatic glass sphere), `gallery` (curved 3D card gallery),
`tunnel` (fold tunnel slider), `chroma` (gallery with chromatic blur
at the edges) and `film` (film-thumbnail cards).

## How to use one

1. Pick the effect for the client's idea, not the other way round.
2. Give it the client's brand colours (two to six hex values).
3. For the card effects, give it the client's own pictures as one
   1024 px square atlas, three cards by two, on the site's own origin.
4. Export with `marketingExportEffect`: one snippet, no library, no
   request. It carries its still.
5. Check the still, the reduced-motion stop, the low-power fallback
   and the frame budget on a phone before the page goes to the client.

## Rules built in

- The still shows first and stays for no WebGL, reduced motion,
  save-data and low-power hints. [judgment]
- It pauses off screen and in a hidden tab, lowers its resolution when
  frames run long, and returns to the still when they still do.
- Each effect is judged beside the nearest piece of the best rival
  (`org/design-rivals.json`) and must score above it before it ships
  (`org/effects-verdicts.json`).
