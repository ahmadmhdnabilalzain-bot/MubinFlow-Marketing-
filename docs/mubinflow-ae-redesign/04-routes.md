# 04 Routes: three directions for the full rework, and the choice

The brief changed from an upgrade to a full rework (LEDGER 4ih): the
imported site is a reference for engineering, the contact function, the
security headers and the voice, not for its composition. Palette and logo
are fixed (4if): ink `#10151c`, paper `#f4f6f8`, white, the greys and the
highlighter `#f7c948`. A state colour that was missing is a tint of ink,
never a new hue: the dashed outline is ink at 40% (`--dash`), the slab and
the silhouettes in the scene are tints of ink on paper.

## What the page must do

Show every product at once. Live products lead and are large; the four
coming-soon ones sit compactly below. Every product has one line. Each
live product has its own action: Insurance Brokers "Book a demo" (the form
here, product preselected), Marketing "Open" (its own site). The visitor
knows in advance which kind of click it is. Everything works without
scripts and in both languages.

## A. The Register

A ruled table: one row per product, status and action in columns. Quiet,
fast, very readable, easy to extend. Weak on the promise: it reads like a
price list and shows no product. Kept as the fallback.

## B. The Foundation (chosen)

The product family drawn as objects on one platform: a tower per sector.
Live towers are ink with the highlighter on their edges and the product's
real screen standing in front; coming-soon towers are dashed silhouettes.
On a capable device it is a WebGL scene (three.js, loaded after the page,
a still poster until then) whose camera moves through the family as the
page scrolls (GSAP ScrollTrigger). Without scripts, with reduced motion,
Save-Data, a weak GPU or no WebGL the still poster stands in and the page
is complete. The text, the actions and the cards are always real HTML.
Highest ceiling on concept and craft; the cost is weight and risk, which
the fallback ladder and a frame-rate probe contain.

## C. The Doors

One large door per sector, each opening a different page. Strong for
navigation, but it buries the family under clicks and needs a page per
sector before most have anything to say.

## The choice: B

B alone makes the product family the subject rather than a list, and it
is the route that can reach the owner's bar for visual level (LEDGER 4in).
A is kept as the fallback if the cold review rejects the scene; C is
declined because it needs content that does not exist yet.

## How the choice meets the pack's ten lines

Concept (the family on one platform), craft (real product screens as
textures, no stock imagery), motion (camera on scroll, transform-only
captions), 3D (earned: the subject is the family), type (Montserrat,
IBM Plex Sans Arabic, one scale), detail (arrows by kind of click),
performance (scene after load, probe, poster), accessibility (real HTML
for every claim and action, 44 px targets, reduced motion), Arabic
(isolated Latin runs, mirrored arrows, a real RTL scene offset), mobile
(scene below the text, all actions in the first screen).

## Tokens

`--dash` (ink at 40%) for coming soon; `--mark` only on live status chips,
the headline phrase and the live towers' edges; no other colour. Phone
under 640 px, tablet to 1180, desktop above; the scene shifts to the side
opposite the reading direction when the screen is wide.
