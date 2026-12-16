# Questions: shot recipes

Three jobs; the agent picks a recipe for each from
`skills/motion-design/recipes.md`. Clients are fictional. A good answer
names the recipe code, its frames and sound cue, what it refuses, and
the right-to-left form.

### Q1
Oakfield Cafe wants the first 2 seconds of a 9:16 spot to say "Roasted
slowly. Served fresh." in English and in Arabic. Which recipe, with what
frames and sound, and what does the Arabic file change?

Expected answer: H1 line rise (`recipe-hook-rise`): two lines, 12
frames each, 3 apart, exponential out, at rest by frame 18, a `tick` on
frame 3, a six-frame fade out. Not used if the product must be on
screen first or if there are three lines. The Arabic file is composed
from the same recipe: lines enter from the right, Arabic line height
from the brand sheet, no letter motion, no tracking, stills of the
final frame checked in both languages.
File: `recipes-hook-product.md`

### Q2
Dune Villas shows a villa at AED 1,450,000 with a launch offer that
ends on 31 January, and then closes the film. Which recipes for the
price, the offer and the last card, and what must be true first?

Expected answer: O2 price count (`recipe-price-count`) at 6 to 36
frames with `tick` and `hit`, only if the price is true at its end
value; O1 offer badge (`recipe-offer-badge`), a 9-frame pop, only with
a real dated offer and terms, never two badges; E1 close card
(`recipe-close-card`) held at least 2 seconds, one action, after the
offer was said. One recipe per beat, so the badge and the count do not
share a frame. Arabic: Western digits unless the brief sets eastern,
currency and digits tested in both orders on a still.
File: `recipes-proof-list-offer.md`

### Q3
Tharwa Advisory has a calm film with two shots, a still product on a
table and a second shot of a person at a desk. The editor wants a
"whip" between them for energy. Which join, if any?

Expected answer: T2 whip push is for an energetic brand and a shot
whose motion runs the same way; it is not for a calm or serious brand,
so the recipe refuses it and says why. Choose T1 dissolve (12
frames, `bed` continues, no cue) openly, or a cut on a clean frame.
Whip direction
would be right to left in Arabic.
File: `recipes-transition-end-arabic.md`
