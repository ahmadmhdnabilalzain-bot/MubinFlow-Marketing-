# Card bans: 100 things top brands never do in business-card layout

The owner's flagship blacklist for business cards (LEDGER 4tb), then
the lead's rulings. It binds every business card we make for a client
and every agent that works on it (4su): every agent carries this whole
file through the model door. It does not change our own MubinFlow
cards or logo (4sb).

Every item a machine can check is a gate with a planted fault
(`tools/lib/card-ban-*.mjs`, run by `tools/lib/card-bans.mjs` over the
record each card face makes of itself, `Piece.rec` in
`packages/business-kit/src/print.ts`; the map of item to gate is
`org/card-bans.json`). The rest (balance, focal point, taste) is the
held judges' rubric.

The same gates bind the digital card page and the email signature
where an item fits a screen (ruling 1). Each generator makes a record
of itself (`packages/business-kit/src/surface-rec.ts`, built from the
cells the markup is written from) and `tools/lib/card-ban-surface.mjs`
reads it; the map says, item by item, which of print, digital and
signature it binds (`surfaces` in `org/card-bans.json`). What does not
fit a screen stays print-only: millimetre margins and sizes, the ink
share, the QR in millimetres, CMYK and the two faces. On the digital
page, which is where the owner puts photos, social links, services and
the one-line about text (item 96), items 1, 3, 6, 7, 16, 17, 29, 76,
96 and 97 do not bind. The digital page holds text to 4.5:1 and a 20 px
side inset (the owner's 6 mm at screen scale); the signature holds two
colours and two weights, and no rule, border or icon row.

## Part 1: the owner's list, word for word

100 THINGS TOP BRANDS NEVER DO IN BUSINESS CARD LAYOUT & GRAPHIC DESIGN

1. Layout, Grids & Negative Space (1–25)

1. Never fill more than `30%–35%` of the card canvas with ink or
   graphics—luxury relies on `65%–70%` uninterrupted negative space.
2. Never place any text, icon, or logo closer than `6mm–8mm`
   (`~20px–24px` at scale) to the card's outer edges.
3. Never treat the card like a brochure by listing services, bullet
   points, or feature descriptions.
4. Never divide the card into boxy compartments, grid cells, or
   bordered rectangles ("Card Soup").
5. Never place competing focal points on the same side—each face must
   have one clear visual anchor.
6. Never center-align asymmetrical blocks of contact information
   randomly; commit strictly to either a sharp Swiss-grid edge
   alignment or pure architectural symmetry.
7. Never mix left-aligned, center-aligned, and right-aligned text
   blocks on the same face of the card.
8. Never repeat the exact same logo on both sides at identical sizes
   and positions.
9. Never place the logo and contact info at awkward, arbitrary
   coordinates that don't share a clean mathematical grid axis.
10. Never leave orphaned single words or awkward line breaks in your
    title or company name.
11. Never crowd your name directly against your contact details
    without a clear spatial break (`12pt–18pt` minimum gap).
12. Never use thick decorative dividing lines, swooshes, or geometric
    ribbons cutting across the card.
13. Never place a decorative border or frame around the perimeter of
    the card (any tiny trim variance makes borders look visibly
    crooked).
14. Never design a landscape front and a portrait back unless
    intentionally engineered as a dual-orientation layout.
15. Never place a giant, dominating QR code in the center of the
    card—if included, keep it minimal, monochrome, and tucked cleanly
    into a corner grid anchor.
16. Never cram social media icon rows (`Instagram`, `TikTok`, `X`,
    `LinkedIn`, `Facebook`, `YouTube`) across the bottom of the card.
17. Never include a slogan or marketing tagline under the logo on a
    business card.
18. Never use arbitrary spacing intervals between contact lines; use
    a strict, consistent baseline rhythm.
19. Never let visual weight pool heavily in one corner while leaving
    the rest of the layout feeling lopsided.
20. Never design a layout that relies on edge-to-edge full-bleed
    graphics or busy background patterns.
21. Never place text over textured gradients, watermarked logos, or
    low-contrast background shapes.
22. Never stack three or more horizontal divider lines between
    contact items.
23. Never use oversized contact icons (`phone`, `envelope`, `pin`
    icons) next to every single line of text.
24. Never forget how the front and back align when flipped (ensure
    the top edge stays consistent across both sides).
25. Never design a card that looks like a loyalty punch-card,
    discount coupon, or event ticket.

2. Typography & Micro-Hierarchy (26–55)

26. Never set contact details (email, phone, web) in large
    `10pt–12pt` body font—executive card typography belongs between
    `6.5pt` and `8.5pt`.
27. Never set your name in huge, shouty `20pt+` display text; keep
    names understated and confident (`9.5pt–12.5pt`).
28. Never use default, unedited system fonts (`Arial`, `Calibri`,
    `Times New Roman`, `Tahoma`, `Helvetica` straight out of the box
    without kerning).
29. Never use more than two font weights across the entire card
    (e.g., `Medium` for Name, `Regular` for Title & Details).
30. Never mix serif, sans-serif, and script fonts together on the
    same card.
31. Never use novelty, decorative, handwritten, or "sci-fi" fonts
    with missing letter crossbars.
32. Never stretch, squish, or artificially condense a font
    horizontally (`scaleX(0.85)`) to force a long email address onto
    one line.
33. Never use ALL CAPS without generous letter-spacing (`+0.10em` to
    `+0.18em` tracking).
34. Never set long titles or email addresses in ALL CAPS (lowercase
    emails `name@domain.com` are far cleaner and faster to scan).
35. Never underline URLs or email addresses.
36. Never use redundant prefixes like `Email:`, `Tel:`, `Mob:`,
    `Web:`, or `M:`—modern readers instantly recognize numbers and
    domains.
37. Never clutter contact lines with vertical bars (`|`), slashes
    (`/`), or bullets (`•`) when clean vertical stacking or grid
    columns work better.
38. Never leave raw, un-kerned letter pairs in your name or brand
    wordmark—optically kern every character pair by hand.
39. Never use ultra-thin hairline font weights (`Weight 100/200`) for
    small `7pt` contact text—they break apart and become illegible.
40. Never use identical font size, weight, and opacity for your Name,
    Title, and Contact Details (creates a flat wall of text).
41. Never format phone numbers as one unbroken string of digits
    (`+971501234567`); group cleanly (`+971 50 123 4567`).
42. Never list multiple phone numbers (office, fax, direct, mobile)
    when one direct line suffices.
43. Never list a full multi-line postal street address unless you
    operate a physical retail store or clinic.
44. Never use bloated, multi-title strings (`Founder / CEO / Chief
    Strategist / Digital Marketer`).
45. Never use inconsistent capitalization styles (e.g., capitalizing
    `Founder` but leaving `managing partner` lowercase).
46. Never misalign the baseline of your job title relative to your
    name when placed side-by-side.
47. Never use tabular numbers inconsistently in phone numbers or
    dates.
48. Never let punctuation (`@`, `+`, `.`, `-`) look oversized or
    misaligned relative to adjacent characters.
49. Never include personal `@gmail.com` or `@hotmail.com` email
    addresses on a brand card.
50. Never include long, messy tracking URLs
    (`https://www.domain.com/en/contact-us?ref=card`).
51. Never leave `https://www.` on a clean brand domain when
    `mubeenflow.com` is shorter, sharper, and cleaner.
52. Never use low-contrast gray text (`#666` on `#111` or `#BBB` on
    `#FFF`) for tiny `7pt` contact info.
53. Never place a QR code label that says `"Scan Me!"` in casual
    cartoon typography.
54. Never use italics for primary contact information unless part of
    a deliberate editorial serif system.
55. Never leave placeholder numbers or unverified spelling in final
    artwork.

3. Bilingual Arabic & English Composition (56–75)

56. Never cram dense English and dense Arabic contact blocks onto the
    same face so both feel cramped—dedicate Face A to English and
    Face B to Arabic (or keep only the bilingual brand wordmark
    paired).
57. Never pair a geometric modern English font with a generic
    default Arabic font (`Tahoma` / `Arial Arabic`). Always pair
    matched humanistic/geometric families (e.g., Inter Display + IBM
    Plex Sans Arabic).
58. Never add letter-spacing (`tracking`) to Arabic text—Arabic is a
    connected cursive script, and positive tracking shatters the
    words into disconnected letters.
59. Never use fake "Arabic-style" novelty English fonts on the
    English side.
60. Never leave the Arabic side looking smaller in visual weight or
    optical height than the English side.
61. Never use stiff, overly literal machine-translated Arabic
    titles—use natural, authoritative executive Arabic phrasing.
62. Never break directional alignment: English must anchor cleanly to
    a Left (`LTR`) grid, and Arabic must mirror cleanly to a Right
    (`RTL`) grid.
63. Never format international phone numbers backwards in RTL Arabic
    (`+971` must always remain on the left of the digits).
64. Never clip Arabic ascenders or diacritics (tashkeel) with tight
    line-height (`leading`).
65. Never place English punctuation marks awkwardly inside Arabic
    sentences without proper bidirectional ordering.
66. Never mix English and Arabic words haphazardly inside the same
    single line of contact metadata.
67. Never distort Arabic calligraphic curves or misplace dots (nuqat)
    when customizing typography.
68. Never leave the Arabic logo mark secondary or shrunken compared
    to the English mark on a regional UAE/GCC executive card.
69. Never use different grid margins on the Arabic face versus the
    English face.
70. Never forget to mirror directional icons or micro-indicators
    cleanly between the LTR and RTL sides.
71. Never include both a Gregorian and Hijri date on a business card
    unless strictly required by an official government entity.
72. Never translate your brand's URL or email address into Arabic
    script on the card—keep technical handles in crisp Latin script
    aligned cleanly to the grid.
73. Never use inconsistent naming between the two sides (ensure your
    English name and Arabic transliteration match your official
    executive identity).
74. Never crowd the bilingual wordmark lockup too close to the trim
    edge.
75. Never treat the Arabic back as an afterthought—design it with the
    exact same architectural precision as the English front.

4. Color, Contrast & Brand Cohesion (76–100)

76. Never use more than two colors across the entire card design (one
    dominant canvas tone + one refined accent or pure monochrome).
77. Never use loud, saturated rainbow gradients or "AI Cyberpunk"
    neon glows (`purple-to-cyan`).
78. Never use fake 3D drop shadows, bevels, or glossy glass effects
    drawn in Illustrator/Figma to simulate depth.
79. Never use muddy, low-contrast color pairings (e.g., dark gray
    text on black, or yellow text on white).
80. Never use harsh, default `#FF0000` red or `#0000FF` blue straight
    off the color picker.
81. Never mix warm off-white/cream tones with cool bluish-grays on the
    same card.
82. Never place a complex multi-color logo on a dark background
    without switching to a clean monochrome white or champagne-gold
    knockout version.
83. Never use heavy black outlines (`stroke`) around text or icons to
    force contrast.
84. Never let your business card's color palette clash with your
    website, app UI, and pitch deck.
85. Never use stock vector illustrations, clip-art icons, or generic
    skyline silhouettes anywhere on the card.
86. Never use overly intricate background watermarks that interfere
    with reading `7pt` phone numbers.
87. Never use inconsistent hex/CMYK values between the front and back
    faces.
88. Never rely on subtle `10%` opacity ghost text that disappears at
    arm's length.
89. Never use bright pastel highlight boxes behind your name or
    title.
90. Never add decorative corner flourishes, stars, sparkles, or
    ornamental swirls.
91. Never use a custom QR code with noisy clip-art eyes, color
    gradients, or a giant logo stuffed inside the middle that hurts
    scan speed.
92. Never make the QR code larger than `14mm × 14mm`—smaller, crisp
    monochrome QR codes look far more tailored and scan effortlessly
    on modern phone cameras.
93. Never use harsh pure `#000000` digital black if a deep
    architectural obsidian (`#0A0A0C`) pairs better with warm
    champagne gold (`#D4AF37` / `#E5B869`).
94. Never overcrowd the logo's clear-space safe zone with adjacent
    text or QR codes.
95. Never use inconsistent corner radius styles if using rounded
    corners (keep curves subtle and architectural, never bubbly
    pill-shaped cards).
96. Never include personal photos or headshots on a luxury/tech
    executive business card (save photos for LinkedIn and your
    digital NFC landing page).
97. Never include award badges, partner logos, or client logos on
    your personal executive business card.
98. Never leave stray invisible vector points, unexpanded strokes, or
    RGB transparency layers in the master design file.
99. Never design a card that looks like a generic Canva template
    anyone could download in 30 seconds.
100. Never add a visual element unless removing it would break the
     card's function or unmistakable brand recognition.

## Part 2: the lead's rulings

1. Scope: every business card we make for a client and every agent
   that works on it (4su). Signatures and stamps keep their own
   rules; where a card rule fits them (margins, colours, no
   ornaments) it applies there too.
2. Item 1 counts marks and text as ink. A solid card colour or
   coloured stock is not ink; graphics, patterns and full-bleed
   pictures are (20).
3. Item 93: the client's own palette leads (4sf: client work keeps
   its concept's palette). Pure black is allowed (5bb); the obsidian
   and gold named are the owner's example, not a requirement.
4. Item 56: the client is always asked the language, and the answer
   rules (5bf). Two faces, one per language, only when both are
   ordered; then only the bilingual wordmark may appear on both. Items
   56-75 bind as a set only then; a one-language Arabic card still
   keeps the Arabic setting items (57, 58, 64, 67).
5. Sizes: English details 6.5-8.5 pt and name 9.5-12.5 pt as listed;
   Arabic details 7.5-9.5 pt and Arabic name at least the English
   name's optical size, with line height that never clips tashkeel
   (60, 64). Screen rules (16 px Arabic body) do not apply to print.
6. Item 49: we never print a free-mail address. If the client has
   only one, the card carries the phone and website, and the guide
   tells the client why; we guide on domains but never sell them
   (4rz).
7. Item 51 names a sample domain; read it as the client's domain.
8. Item 71: no Hijri date unless the client is a government entity
   (and then as its rules say). UAE only (4fq).
9. Where an older rule is stricter, the stricter rule wins (4se).
10. Item 76: a client's own brand colours are kept.
