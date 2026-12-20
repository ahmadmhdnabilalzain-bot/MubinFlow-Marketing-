ROLE: WORKER

# W-N3: the logo blacklist, as code (LEDGER 4ta)

Branch: claude/w-n-logo (yours); merge origin/claude/keen-hawking-l3f8cw
first. Push only there. No pull request. Time limit: 4 hours.
Report to the lead session session_01CnH9worjd2ZkRvrkfhLwFb.

## Goal

The owner gave 150 things top brands never do in logo design (part 3,
word for word). The lead verified them against the ledger; the
rulings are part 2. File them as a standard every logo agent carries
(4su) and enforce every machine-checkable item in the logo gates.

## Done when

1. `docs/standards/logo-bans.md`: part 3 verbatim (wrapped to 78
   characters, numbers kept), then part 2's rulings.
2. Every logo seat (designer, art director, creative director,
   brand strategist, copywriter for names, any judge) carries the
   whole file through the door (coordinate with W-T3: add the file
   to the door's rule set; a prompt-coverage test fails if any logo
   seat lacks it). W-K's rules module lists it as well.
3. Machine checks in the logo gates (tools/lib/logo-*.mjs), each with
   a planted fault: SVG hygiene (50, 110, 111, 114, 116, 124, 125,
   136, 137: no raster, no base64, no style tags, no blend modes or
   mesh gradients, no fractional coordinates on the master grid, no
   stray points or empty groups, tight viewBox); colours (51, 58, 61,
   62, 67, 74, 130: works in pure mono, at most two colours, no alpha
   overlaps, no pure neon or default red/green, HEX RGB CMYK Pantone
   specified); strokes (33, 80: no stroke or gap under 1.5 pt at
   business-card size; the stamp hairline you found is this rule);
   sizes (106, 99, 121, 144: rendered at 16, 32 and 12 px, the mark
   stays distinct: a structural similarity check against its own
   larger render); lockups (105, 108, 115, 142: horizontal, stacked
   and standalone icon in EN and AR, icon-only app icon at 60-70 %
   of the canvas, Arabic wordmark never smaller in visual presence
   than the English); surfaces (60, 75: tested on #FFFFFF and on our
   void #08080A; the owner's #070709 and #09090B read as that void);
   kit files (146: logo-dark.svg, logo-light.svg, mark-only.svg,
   favicon.svg, og-image.png); guide (119: do's and don'ts in EN and
   AR).
4. Cliché bans (1-25) as a judge rubric for the held judge seats AND
   as a cheap pre-check: each library mark carries tags (sparkle,
   brain, arrow-up, rocket, swoosh, orbit, globe, puzzle, handshake,
   bulb, bubble, padlock, shield, check, target, infinity, venn,
   hex-cube, leaf, drop, mountain, crown, lion, laurel, lens, nib,
   splash, ribbon-letter); the gate refuses a banned tag unless the
   client's sector is the named exception (9, 14, 44).
5. Ruling 4 below applied to the library and the route maker.
6. Live run (4kg): rerun the logo order scenario through the new
   gates; file docs/verification/w-n3-logo-bans.txt with each gate's
   output; marks that now fail are listed, not hidden.

## Out of scope

The MubinFlow logo itself (the owner's official logo, 4sb, 4sv: we
never redesign it). LEDGER.md, HANDOVER.md, org/ledger-*.

## Report (LEDGER 4st)

Per claim: command, filed output, live run path, every gap.

## Part 2: the lead's rulings

1. Scope: these rules bind every logo we make for a client and every
   agent in a logo order (4su). They do not change the owner's own
   MubinFlow logo.
2. Item 4 bans orbital rings around a letter or globe in a LOGO; it
   says nothing of app UI (the app has its own rules, 4sh, 4sz).
3. Items 60 and 75 (#070709, #09090B) read as our deepest void
   #08080A (4sf). Test on #FFFFFF and #08080A.
4. Items 17, 143, 145: a library mark is never delivered as is. It
   may be a starting geometry only; every delivered mark gets at
   least one bespoke optical cut or proportion for that client, and
   no mark (or a near copy by shape similarity) is ever delivered to
   two clients (the existing no-reuse gate extends to near copies).
5. Item 25: we never let an image model draw a logo, letters or
   Arabic (4mn). Logos are vector work from the library and the
   design seats; picture models only render mock-up scenes around a
   finished vector.
6. Item 68 and 133: the market is the UAE (4fq); check meanings in
   Arabic and English as used in the UAE.
7. Item 100 names a sample domain; read it as the client's own domain
   and handles.
8. Item 9 and 14 exceptions (security, eco hardware) and 44
   (artisanal craft) are the only sector exceptions; the brief's
   sector decides, recorded on the route.
9. Item 57: champagne and ochre flat tones are allowed; foil and 3D
   only in mock-up renders, never in the master vector.
10. Where an older rule is stricter, the stricter rule wins (4se).

## Part 3: the owner's list, word for word

150 THINGS TOP BRANDS NEVER DO IN LOGO DESIGN (FLAGSHIP BLACKLIST)

1. Visual Clichés & Overused Tropes (1–25)

1. Never use the "AI Sparkle" (four-pointed stars) as your primary
   brand mark—it is the most overused cliché in modern tech.
2. Never use generic glowing brains, circuit boards, or neural
   network nodes for AI/tech companies.
3. Never use upward-pointing arrows, rockets, or bar charts for
   marketing, growth, or finance brands.
4. Never use swooshes, orbital rings, or planetary arcs wrapping
   around a letter or globe.
5. Never use generic globes, Wi-Fi waves, or pixel grids to signify
   "digital" or "global."
6. Never use puzzle pieces, handshakes, or abstract holding-hands
   figures to signify "partnership."
7. Never use lightbulbs to signify "ideas," "creativity," or
   "strategy."
8. Never use speech bubbles, chat dots, or paper airplanes for
   communication or social apps.
9. Never use padlocks or shields unless you are literally a physical
   security or cybersecurity hardware company.
10. Never use checkmarks or targets/bullseyes to signify "results"
    or "precision."
11. Never use generic infinity loops (`∞`) or Möbius strips.
12. Never use basic overlapping translucent Venn-diagram circles
    (the "Mastercard knockoff" look).
13. Never use hexagons with a cube inside them (the default "Web3 /
    SaaS boilerplate" mark).
14. Never use leaf, water drop, or mountain silhouettes unless
    strictly relevant to outdoor/eco hardware.
15. Never use crowns, lions, or laurels to fake luxury or heritage.
16. Never use literal camera lenses, pen nibs, or paint splashes for
    creative agencies.
17. Never use stock vector icons from Freepik, Shutterstock, or
    Canva modified slightly.
18. Never copy a competitor's silhouette so closely that users
    confuse the two brands at a glance.
19. Never try to illustrate every service your company offers inside
    one logo (a logo is an identifier, not an infographic).
20. Never rely on a literal visual pun that takes 10 seconds to
    decipher.
21. Never design a mark based on a passing 6-month Dribbble trend
    (e.g., acid graphics, Y2K chrome blobs).
22. Never use clipart silhouettes of people, buildings, or skylines.
23. Never trap a weak monogram inside a generic circle, square, or
    shield just to make it look "finished."
24. Never use generic geometric "S" or "M" ribbons made from folded
    paper strips.
25. Never let an AI image generator invent gibberish pseudo-letters
    or asymmetrical artifacts.

2. Geometry, Form & Proportions (26–50)

26. Never use inconsistent stroke weights within the same geometric
    mark without intentional calligraphic logic.
27. Never leave microscopic gaps or hairline negative-space cuts that
    bleed shut when printed or scaled down.
28. Never use razor-sharp, uncompensated acute angles that look
    needle-like or aggressive on screens.
29. Never use arbitrary, unrefined Bézier curves with lumpy
    transitions or redundant anchor points.
30. Never ignore optical balance in favor of rigid mathematical
    centering (e.g., triangles and "A" shapes need visual weight
    compensation).
31. Never create an overly wide horizontal mark (`6:1` ratio) or
    overly tall vertical mark (`1:4` ratio) that breaks standard
    navbars.
32. Never use overly complex silhouettes with 15+ separate floating
    fragments.
33. Never rely on ultra-thin hairline strokes (`< 1.5pt` at standard
    business card size) that vanish on mobile screens.
34. Never use awkward, accidental tangent points where two curves
    barely graze each other.
35. Never mix sharp `90°` brutalist corners with soft, bubbly rounded
    corners randomly in the same icon.
36. Never ignore negative space—poorly shaped counter-forms make a
    logo feel heavy and clumsy.
37. Never leave unbalanced visual weight where the left side feels
    like it's tipping over compared to the right.
38. Never use more than 2–3 distinct geometric primitives in a
    minimalist brand mark.
39. Never round corners with raw software defaults without optical
    corner smoothing (squircle/G2 continuity).
40. Never design a mark that looks completely different when mirrored
    or viewed from a distance.
41. Never place the icon and wordmark at awkward, disconnected
    distances from each other.
42. Never make the icon dwarf the wordmark (or make the wordmark
    completely overwhelm a tiny speck of an icon).
43. Never ignore clear-space / safe-zone rules around the perimeter
    of the logo.
44. Never use irregular, hand-drawn wobble unless intentional for an
    artisanal craft brand.
45. Never design a symbol that accidentally resembles an
    inappropriate shape or offensive symbol in negative space.
46. Never use overly intricate fractals, mandalas, or fine stipple
    patterns.
47. Never distort a circle into a slightly squished oval by accident
    (`98%` vs `100%` width).
48. Never create a lockup where the baseline of the text floats
    arbitrarily relative to the icon's geometry.
49. Never rely on a frame or container box that cannot be removed for
    standalone app-icon usage.
50. Never ship a vector file with unexpanded strokes, overlapping
    open paths, or messy Boolean artifacts.

3. Color, Gradients & Surface Effects (51–75)

51. Never design a logo that only works with gradients—it must look
    100% iconic in pure flat monochrome (`#000000` and `#FFFFFF`).
52. Never use rainbow or multi-color gradients with 4+ clashing hues.
53. Never use fake 3D bevels, emboss filters, or 2005-era glossy
    glass reflections.
54. Never add heavy CSS/Illustrator drop shadows (`Gaussian Blur`)
    behind a logo mark.
55. Never add outer neon glows (`Outer Glow`) to make a weak shape
    look "futuristic."
56. Never use low-contrast color combinations (e.g., yellow on white,
    or dark navy on matte black) without an adaptive variant.
57. Never use metallic gold/silver photo textures inside the primary
    vector logo (simulate luxury through form and flat
    champagne/ochre tones, reserving foil/3D for physical or motion
    renders).
58. Never use more than two colors in a primary brand mark (one
    dominant, one accent—or pure monochrome).
59. Never use muddy, desaturated mid-tones that look dull on OLED
    screens.
60. Never forget to test how the logo looks inverted on a dark
    obsidian background (`#070709`).
61. Never use transparency/opacity overlays (`50% alpha` overlapping
    shapes) that break when printed in single-color ink or vinyl.
62. Never use neon RGB colors (`#00FFFF`, `#FF00FF`) that shift
    violently into dull mud when converted to CMYK print.
63. Never rely on photographic textures or raster noise inside the
    master vector logo.
64. Never place a dark logo directly over busy photography without a
    clean monochrome white knockout version.
65. Never use inconsistent hex codes across web, app icon, and brand
    deck deliverables.
66. Never outline a logo with a thick white or black sticker-border
    just to force contrast.
67. Never use harsh pure `#FF0000` red or `#00FF00` green straight off
    the default color picker.
68. Never ignore color psychology and regional cultural associations
    in your target market.
69. Never design a gradient with harsh banding or abrupt muddy gray
    midpoints.
70. Never skip creating a dedicated `1-color solid` stencil/emboss
    version for physical merchandise and packaging.
71. Never let subtle tonal differences disappear under bright
    sunlight on mobile screens.
72. Never use color alone to separate two touching shapes (always
    leave a clean optical cut/gap).
73. Never use trendy "duotone" overlays that look dated within a
    year.
74. Never fail to specify exact HEX, RGB, CMYK, and Pantone values
    for the final brand palette.
75. Never deliver a logo without testing it on both pure light
    (`#FFFFFF`) and deep dark (`#09090B`) surfaces.

4. Wordmark Typography & Bilingual (EN / AR) Craft (76–105)

76. Never type your brand name in a free, unedited default font
    (`Arial`, `Impact`, `Papyrus`, `Lobster`, `Montserrat` straight
    out of the box) and call it a logo.
77. Never use cliché "sci-fi" fonts with missing horizontal crossbars
    (like removing the bar in `A` or `E` to look "futuristic").
78. Never stretch, squish, or artificially skew a typeface
    horizontally or vertically.
79. Never leave raw, un-kerned default letter spacing—every character
    pair in a wordmark must be optically kerned by hand.
80. Never use ultra-thin hairline fonts (`Weight 100/200`) for a
    wordmark; they vanish at small sizes.
81. Never use illegible, overly decorative script or blackletter
    fonts for modern tech/business brands.
82. Never add a bulky tagline/slogan locked permanently underneath
    the main logo (taglines disappear at favicon size).
83. Never mix three different font styles inside a single wordmark.
84. Never use sloppy, uneven baseline alignment across custom-drawn
    letters.
85. Never pair a heavy, brutalist icon with a delicate, thin serif
    wordmark (or vice versa) without deliberate tension.
86. Never ignore Bilingual Arabic–English harmony: never slap a
    generic system Arabic font (`Tahoma` / `Geeza Pro`) next to a
    custom geometric English wordmark.
87. Never distort Arabic letterforms by breaking essential
    calligraphic connections or misplacing dots (nuqat), which alters
    the actual word or renders it unreadable.
88. Never force Latin letter geometry onto Arabic characters in a way
    that ruins native legibility and cultural dignity.
89. Never misalign the visual optical weight and cap-height/x-height
    between the Arabic and English lockups.
90. Never use fake "Arabic-style" English fonts (orientalist/
    Aladdin-style lettering) for an English wordmark.
91. Never leave awkward, wide gaps between letters in an ALL-CAPS
    wordmark without balanced tracking.
92. Never use lowercase wordmarks when authority and enterprise
    gravity are required, unless executed with surgical geometric
    precision (e.g., `stripe`, `linear`).
93. Never add redundant punctuation (periods, slashes `//`, colons)
    to a wordmark unless it is deeply integrated into the brand
    architecture.
94. Never leave sharp, uncompensated ink-traps or awkward joins where
    diagonal strokes meet vertical stems.
95. Never outline live fonts without keeping an editable master
    file—and never deliver un-outlined fonts to printers/developers
    without embedding.
96. Never use cliché tech prefixes/suffixes (`-ify`, `-ly`, `Cyber-`,
    `Meta-`, `X-`) styled in contrasting bold/light weights as a
    crutch.
97. Never let ascenders or descenders collide awkwardly with the
    symbol or subtitle.
98. Never use inconsistent corner rounding between custom wordmark
    terminals and the accompanying icon.
99. Never design a wordmark that is unreadable when viewed in
    peripheral vision or at `16px` height.
100. Never ignore how the brand name looks as a lowercase URL domain
     (`mubeenflow.com`) or social handle (`@mubeenflow`).
101. Never use generic monograms (`MF`, `AB`) inside a circle without
     customizing the letterforms into a true ligature or distinctive
     mark.
102. Never let vertical stems lean at slightly inconsistent angles
     (`89°` vs `90°`).
103. Never over-stylize the first letter of a wordmark so much that
     users misread the brand's actual name.
104. Never ignore diacritics (tashkeel) spacing if used in the Arabic
     brand mark.
105. Never ship a bilingual brand without separate, balanced
     Horizontal, Stacked, and Standalone Icon lockups.

5. Scalability, Mediums & Production Integrity (106–150)

106. Never approve a logo before testing it at `16x16px` favicon size
     and `32x32px` mobile navbar size.
107. Never design an app icon that looks cluttered inside iOS/Android
     rounded-square (`squircle`) masks.
108. Never place the full wordmark inside a square mobile app
     icon—use the standalone symbol/monogram only.
109. Never ignore edge padding inside an app icon (the mark should
     occupy roughly `60%–70%` of the icon canvas).
110. Never deliver a logo solely as a `.PNG` or `.JPG` raster
     file—master artwork must always be pure resolution-independent
     vector (`.SVG`, `.EPS`, `.AI`).
111. Never export bloated `.SVG` files full of inline Base64 raster
     images, `<style>` tags, or messy editor metadata.
112. Never fail the "Squint Test" or "5-Second Memory Test" (if
     someone cannot sketch the basic silhouette from memory after 5
     seconds, it's too complex).
113. Never design a logo that fails when embroidered on a polo shirt,
     laser-etched on metal, or debossed on matte black packaging.
114. Never use rasterized drop shadows or blend modes (`Multiply`,
     `Screen`, `Overlay`) inside the master vector SVG (they break
     across browsers and print RIPs).
115. Never neglect a dedicated Bilingual Stacked Lockup for square
     social media profile avatars (LinkedIn, X, Instagram).
116. Never let the logo look blurry on Retina/4K displays due to
     fractional pixel coordinates (`x="12.37px"`).
117. Never design a dark-mode-only logo without verifying crisp
     contrast on white invoices, contracts, and legal documents.
118. Never animate a logo with cheesy 3D spins, explosions, or bouncy
     elastic effects—brand motion should be architectural, smooth,
     and restrained.
119. Never omit clear Do's and Don'ts usage guidelines when handing
     off the brand identity to developers or marketing teams.
120. Never treat the logo as an isolated graphic—ensure its geometry
     directly informs your UI icons, corner radii, and layout grid.
121. Never rely on micro-details (tiny stars, thin lines, small text)
     that turn into gray smudges on low-res screens.
122. Never use unverified trademarked shapes or copy-pasted stock
     vectors that expose your company to legal IP disputes.
123. Never design a mark that looks like a generic warning sign,
     traffic symbol, or standard UI button (`Play`, `Settings`,
     `Power`).
124. Never leave stray invisible anchor points or empty bounding
     boxes inside exported vector files.
125. Never use inconsistent stroke caps (mixing flat butt caps with
     rounded caps accidentally) in the master vector.
126. Never design a horizontal lockup that feels lopsided when
     centered on a login screen or landing page hero.
127. Never ignore how the logo renders inside Apple Wallet passes,
     email signatures, and PDF reports.
128. Never over-complicate the monogram when a single bold,
     unforgettable geometric cut achieves instant recognition.
129. Never use colors that clash with standard iOS/Android system UI
     elements when displayed as a notification badge.
130. Never skip testing the logo in pure grayscale (`100% black` on
     white, `100% white` on black) before adding any color.
131. Never allow automated dark-mode browser extensions to invert
     your logo into bizarre neon colors (use proper SVG
     `currentColor` or explicit dark/light assets).
132. Never crowd the logo against screen edges or adjacent UI buttons
     (`Logout`, `Language Toggle`).
133. Never use a symbol that carries unintended double meanings in
     Arabic, English, or regional Gulf/international markets.
134. Never design a logo by committee that compromises a bold,
     singular idea into a watered-down compromise.
135. Never finalize a logo without viewing it in real-world context:
     on a live mobile navbar, a dark glass login screen, an invoice
     header, and a physical matte black card.
136. Never use complex mesh gradients in the primary logo SVG (they
     render inconsistently across Safari, Chrome, and print).
137. Never forget to align the SVG `viewBox` tightly to the visual
     artwork bounds with zero wasted transparent margin.
138. Never use non-standard aspect ratios for social avatars that
     crop off the edges of your symbol.
139. Never rely on a trendy font that lacks proper licensing for
     commercial web and mobile app embedding.
140. Never leave awkward orphan dots or tiny floating accents
     disconnected from the core silhouette.
141. Never design a mark where the negative space disappears when
     viewed on an OLED screen with pixel bloom.
142. Never make the Arabic wordmark smaller in visual presence than
     the English wordmark in a bilingual UAE/MENA brand.
143. Never use generic geometric primitives without at least one
     bespoke, signature optical cut or proportion that makes it
     ownable.
144. Never confuse complexity with sophistication—true luxury is
     unmistakable at `12px` tall.
145. Never settle for a logo that looks like a placeholder template
     when your brand is meant to lead its category.
146. Never skip version-controlling your final brand asset kit
     (`logo-dark.svg`, `logo-light.svg`, `mark-only.svg`,
     `favicon.svg`, `og-image.png`).
147. Never use low-contrast gray wordmarks that look disabled or
     inactive in the app header.
148. Never allow developers to stretch or hardcode arbitrary
     `width`/`height` attributes on the logo `<img>` tag.
149. Never design a logo without considering how its core geometric
     angle or curve can scale into a full motion-design language.
150. Never launch without owning a mark that feels timeless enough to
     still look authoritative 10 years from today.
