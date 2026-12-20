ROLE: WORKER

# W-K4: the 200 banned patterns (LEDGER 4sh)

Goal: file part 1 below word for word as
`docs/standards/ui-bans-3.md` with the lead's rulings (part 2) at its
end, and make it bind every MubinFlow agent exactly as 4sd to 4sg do:
in the shared design-rules module injected into every agent that
designs, builds, writes, reviews or judges, and in the checks. Same
branch, limits and report as W-K3. Do this together with W-K3, one
rules module, not two.

Done when: the file is filed; the rules module carries all 200 items
(id, text, how enforced: "code" or "judge"); every item code can see
is in tools/check-ui-bans.mjs with a planted-fault test (ratchet on
existing breaches, zero new); every other item is a criterion in the
matching judge; the prompt-coverage test from W-K3 covers these too;
4sh mapped in org/ledger-map with evidence.

## Part 2: the lead's rulings (where the 200 meet earlier rules)

The 200 agree with 4sd to 4sg almost everywhere. Where they touch:
- 6 line length: 45 to 75 characters (4se) stands; 65 to 75 is the
  upper band for long reading.
- 22 Roboto: banned except where a government client must follow the
  UAE government design system (4se A5).
- 25 and 37, Arabic: body line-height 1.6 to 1.8 and Arabic body text
  at least 16 px, because Arabic needs more room (also item 36).
- 26 and 28, tracking: -0.02 to -0.04 em on display sizes of 40 px and
  above, -0.01 to -0.02 em on headings of 20 to 40 px. Never any
  letter-spacing on Arabic, which breaks the joins; ALL CAPS rules do
  not apply to Arabic.
- 44 and 4sf: the void is #08080A (inside the 070709 to 0D0D11 band);
  brand inks sit above it; at most three elevations (59).
- 67 against the 4sa WebGL rings: WebGL stays, with a budget: paused
  when off screen or the tab is hidden, device pixel ratio capped at
  2, a still fallback on low-power devices and under reduced motion,
  60 fps on a mid-range phone or it is cut back.
- 80 against 4sg: Nano Banana 3 pictures never show close-up faces
  standing for a real person or business; people appear at a distance,
  in part or from behind, and the machine-made judge (4se) rejects any
  uncanny face.
- 102, 112, 117 against the 4sa camera push-in: UI interactions stay
  within 150 to 300 ms (springs settle in that time); a one-time hero
  reveal may run longer but never blocks input, can be skipped, and
  the content is usable at once.
- 106 against glowing state rings: a slow light that carries live
  state (work in progress) is allowed; nothing pulses to grab
  attention; all of it stops under reduced motion.
- 113 against 4se part C: one deliberate stagger for one group of
  related items; never the same fade-up on every block of a page.
- 131 and 4rk: the link to another service's chat opens in the same
  tab.
- 135 and 4rn: the concept pick asks for a clear confirmation, then
  the 5-minute change window is the undo, then it locks.
- 160, UAE: the week starts on Monday (Saturday and Sunday weekend);
  dates as "2 Feb 2026" in English and Arabic month names in Arabic;
  amounts always with AED; phone numbers in +971 format.
- 180 real devices: our checks run Safari's engine (WebKit) and
  mobile Chromium with real device profiles on every change. Testing
  on real phones through a paid device cloud is the owner's decision
  (it spends money); until then the report names this gap.
- 190 Stripe: the hosted checkout uses Stripe's own branding settings
  in our dark palette; nothing in our pages fights it.

## Part 1: the owner's text, word for word

## 1. Layout, grids and spatial architecture (1-20)

1. Never trap every piece of text inside a bordered box ("Card Soup").
2. Never nest cards inside cards inside cards.
3. Never use default symmetric 3-column Bootstrap/Tailwind grids for every
   section.
4. Never crowd elements together; avoid cramped 8px-12px margins between major
   sections.
5. Never center-align long paragraphs of body copy (hard to scan).
6. Never stretch readable text lines beyond 65-75 characters wide.
7. Never use sticky headers that eat up more than 12% of the viewport height.
8. Never place competing focal points on the same screen fold.
9. Never leave awkward "widow" or "orphan" single words on the last line of
   headlines.
10. Never ignore optical alignment in favor of strict mathematical centering
    (e.g., play icons inside circles).
11. Never use arbitrary spacing values (13px, 19px, 27px); stick strictly to a
    4px/8px spatial scale.
12. Never place interactive buttons right next to destructive actions without
    clear spatial separation.
13. Never hide primary navigation behind a hamburger menu on wide desktop
    screens unless strictly intentional.
14. Never design mobile layouts as a squished afterthought of the desktop
    version.
15. Never allow horizontal page overflow (overflow-x) on mobile viewports.
16. Never stack more than two sticky or floating bars (e.g., cookie banner +
    chat widget + promo bar).
17. Never use rigid, fixed-pixel containers that break on ultra-wide monitors.
18. Never clutter footers with 60 unorganized SEO links.
19. Never put borders around elements that don't need boundaries.
20. Never ignore safe-area insets on modern notched mobile devices.

## 2. Typography and readability (21-40)

21. Never use more than two font families on a single product.
22. Never fall back to unstyled system fonts (Arial, Times New Roman) or
    generic Roboto.
23. Never use pure #FFFFFF text on pure #000000 backgrounds (causes visual
    halation/eye strain).
24. Never use low-contrast gray text (#999 on #FFF) that fails WCAG AA
    readability.
25. Never leave tight line-height (1.0-1.1) on multi-line body paragraphs; use
    1.5-1.65.
26. Never leave loose, airy letter-spacing on large display headlines (tighten
    tracking -0.02em to -0.04em).
27. Never set long paragraphs in ALL CAPS.
28. Never use ALL CAPS without adding positive letter-spacing (+0.08em to
    +0.15em).
29. Never use fake bold or italic synthesis when a proper font weight file
    exists.
30. Never allow numbers in live counters, pricing, or timelines to jitter
    (always use tabular-nums).
31. Never use decorative script or novelty fonts for UI labels or body text.
32. Never use inconsistent capitalization styles (mixing Title Case and
    Sentence case randomly in nav items).
33. Never underline text that isn't a hyperlink.
34. Never truncate critical titles with ... when wrapping or responsive sizing
    solves it.
35. Never pair fonts with clashing x-heights or proportions.
36. Never ignore localized typography rules (e.g., using Latin-first line
    heights that clip Arabic diacritics).
37. Never use 12px or smaller for primary readable body text.
38. Never justify body text (text-align: justify), which creates ugly "rivers"
    of white space.
39. Never style headings using only color instead of clear size and weight
    hierarchy.
40. Never leave raw markdown asterisks, unformatted slugs, or raw database
    keys visible in UI copy.

## 3. Color, surfaces and lighting (41-60)

41. Never use saturated "AI Cyberpunk" neon gradients (purple-to-cyan glows).
42. Never use muddy, heavy black CSS drop shadows (box-shadow: 0 10px 30px
    rgba(0,0,0,0.8)).
43. Never use more than one primary accent color competing for attention.
44. Never use pure #000000 void backgrounds without subtle tonal elevation
    (#070709, #0D0D11).
45. Never use harsh 1px solid opaque borders (#333333 or #CCCCCC) on modern
    dark/glass surfaces.
46. Never apply backdrop-blur without a subtle 0.5px top-edge specular light
    border to simulate physical glass.
47. Never use low-opacity glass over busy, high-contrast text without
    sufficient blur and tint.
48. Never use loud, saturated pastel badges (bg-green-200 text-green-900)
    inside a luxury dark UI.
49. Never rely solely on color (red vs. green) to communicate status without
    an icon or label.
50. Never allow two-stop CSS gradients to show visible color banding (use
    subtle grain/dithering).
51. Never invert colors lazily for dark mode (dark mode requires re-tuned
    elevation and contrast, not #FFFFFF -> #000000).
52. Never use harsh pure-white flashes during page loads or route transitions.
53. Never mix warm grays (stone/sand) with cool grays (slate/zinc) on the same
    canvas.
54. Never use high-saturation backgrounds behind product photography that
    clash with the product.
55. Never leave unstyled default blue browser focus rings (outline: auto) on
    custom dark components.
56. Never remove focus indicators completely (replace them with a refined,
    brand-matched ring).
57. Never use transparent buttons that disappear against variable background
    imagery.
58. Never over-tint monochrome photography with heavy, unnatural color
    overlays.
59. Never use more than three levels of surface elevation on a single view.
60. Never ignore how colors render on OLED vs. standard LCD displays.

## 4. Artwork, imagery and 3D graphics (61-80)

61. Never use inline <svg> code to draw complex scenes, objects, products, or
    people.
62. Never use 2D flat geometric vector placeholders (unlit arches, flat
    silhouettes, Corporate Memphis art).
63. Never use cheesy glossy 3D stock icons (floating rockets, cartoonish
    megaphones, plastic checkmarks).
64. Never display stretched, pixelated, or low-DPI raster images on Retina/4K
    screens.
65. Never use generic corporate stock photos of people fake-laughing around a
    laptop.
66. Never leave broken image icons or empty gray placeholder boxes in
    production.
67. Never use heavy auto-playing 3D WebGL scenes that overheat mobile devices
    or drain battery.
68. Never render 3D objects without realistic lighting, shadows, and material
    roughness.
69. Never place crisp white logos over bright photos without a subtle
    protective scrim/vignette.
70. Never crop human faces awkwardly at the eyes, chin, or forehead in
    responsive containers.
71. Never load unoptimized 8MB PNGs when WebP/AVIF delivers identical quality
    at 150KB.
72. Never omit width and height attributes on images (causes jarring layout
    shifts).
73. Never use watermarked preview images anywhere.
74. Never mix radically different illustration styles (e.g., line art on one
    card, 3D render on the next).
75. Never use decorative background patterns that distract from foreground
    content.
76. Never distort aspect ratios (object-fit: fill) when resizing media.
77. Never auto-play videos with sound enabled.
78. Never loop choppy, low-framerate GIFs instead of smooth
    hardware-accelerated MP4/WebM videos.
79. Never obscure key product details behind floating text badges.
80. Never use generic AI-generated faces with uncanny valley artifacts.

## 5. Iconography and micro-elements (81-100)

81. Never mix different icon libraries (e.g., FontAwesome + Material + Lucide)
    on the same page.
82. Never mix thick 2.5px filled icons with ultra-thin 1px outline icons in
    the same toolbar.
83. Never trap simple icons inside colorful rounded pastel squares
    (bg-blue-500/10 p-3).
84. Never use vague, cryptic icons without text labels for unfamiliar actions.
85. Never scale 16px pixel-grid icons up to 64px hero graphics (makes strokes
    look clumsy).
86. Never use custom hand-drawn paths with uneven stroke widths or jagged
    Bezier curves.
87. Never use directional icons (arrows, timelines, progress bars) that fail
    to flip in RTL Arabic layouts.
88. Never use cliche icons (e.g., a literal floppy disk for save, or a
    lightbulb for "ideas").
89. Never render icons at 100% harsh white when 70%-80% opacity blends more
    naturally with text.
90. Never misalign an icon vertically relative to the cap-height of adjacent
    text.
91. Never use animated icons that loop endlessly when idle.
92. Never use low-resolution .ico favicons that look blurry in modern browser
    tabs.
93. Never omit custom Apple Touch Icons and OpenGraph social share cards.
94. Never use thick, clunky custom checkboxes or radio buttons that look like
    2010 web forms.
95. Never use inconsistent corner radii across buttons, inputs, and modals
    (establish a strict radius scale).
96. Never use sharp 0px corners on inner elements nested inside 24px rounded
    outer containers (match concentric radii).
97. Never leave raw browser default <select> dropdown arrows unstyled.
98. Never use oversized badges or notification counters that overpower the
    icon they sit on.
99. Never use decorative dividers with swirls, stars, or ornaments unless part
    of a heritage brand identity.
100. Never leave dead, non-clickable badges styled identically to clickable
     buttons.

## 6. Motion, animation and physics (101-120)

101. Never use robotic linear easing for UI elements entering or exiting the
     screen.
102. Never make animations slow and sluggish (> 500ms for standard UI
     interactions); keep micro-interactions 150ms-300ms.
103. Never hijack native browser scrolling ("scroll-jacking") so users lose
     control of scroll speed.
104. Never animate layout-triggering CSS properties (width, height, top,
     left); only animate transform and opacity.
105. Never let shared elements (active tabs, toggles, expanding cards)
     abruptly blink/remount instead of morphing smoothly.
106. Never add gratuitous bouncing, pulsing, or shaking animations to grab
     attention.
107. Never ignore prefers-reduced-motion accessibility settings.
108. Never trigger heavy animations before the user scrolls them into view.
109. Never create parallax effects that cause motion sickness or jitter on
     trackpads.
110. Never leave buttons without an immediate (<50ms) hover and active press
     state.
111. Never use jarring instant pop-ins for modals, tooltips, or dropdown
     menus.
112. Never block user clicks while a decorative transition is still finishing
     (animations must be interruptible).
113. Never animate every single element on a page simultaneously (stagger
     reveals intentionally).
114. Never use cheesy Star Wars wipes, 3D cube flips, or bouncing rubber-band
     effects on enterprise UIs.
115. Never let animated progress bars move backward unexpectedly.
116. Never leave loading spinners spinning indefinitely without a timeout or
     fallback state.
117. Never use full-screen preloader curtains that delay access to content
     unnecessarily.
118. Never animate text blur or opacity in a way that leaves copy unreadable
     mid-scroll.
119. Never attach expensive scroll event listeners without
     requestAnimationFrame or IntersectionObserver.
120. Never design interactions that rely only on hover (breaks completely on
     touchscreens).

## 7. Navigation, forms and UX flows (121-140)

121. Never use placeholder text inside input fields as a substitute for
     visible labels.
122. Never wipe out all user-entered form data when a single field fails
     validation.
123. Never display generic error messages like "Error 422" or "Invalid input"
     without explaining how to fix it.
124. Never validate a field aggressively before the user finishes typing their
     first character.
125. Never force users to create a password with 14 arcane symbols when magic
     links / OTP passcodes work cleanly.
126. Never require 10 fields on an initial sign-up or lead form when an email
     address is enough.
127. Never hide pricing or core product functionality behind a mandatory "Book
     a Demo" wall unless strictly B2B enterprise.
128. Never use dark patterns (pre-checked marketing boxes, hidden cancel
     buttons, confirm-shaming copy).
129. Never break the browser's native Back button in single-page applications.
130. Never reset scroll position to the top when closing a modal or preview
     drawer.
131. Never open internal links in a new browser tab (target="_blank"), which
     breaks navigation history.
132. Never leave clickable rows (<div> with onClick) without cursor-pointer
     and keyboard Enter/Space support.
133. Never make tap targets smaller than 44x44px on mobile interfaces.
134. Never place destructive actions ("Delete Account") in the primary action
     slot or styled in brand accent colors.
135. Never trigger irreversible actions without a clear confirmation step or
     an immediate "Undo" toast.
136. Never use vague button copy like "Submit", "Click Here", or "OK" instead
     of specific verbs ("Send code", "Approve post").
137. Never disable a submit button without giving the user any clue why it is
     disabled.
138. Never use infinite scroll on pages where users need to reach the footer.
139. Never use multi-column forms that confuse the vertical scanning order.
140. Never ask for information you already have (e.g., asking for country code
     when phone input auto-detects it).

## 8. Content, copywriting and bilingual craft (141-160)

141. Never leave "Lorem ipsum" or dummy placeholder text anywhere in staging
     or production builds.
142. Never write robotic, jargon-heavy corporate fluff ("synergizing next-gen
     paradigm solutions").
143. Never use exclamation marks excessively ("Welcome back!! You're all
     caught up!").
144. Never write walls of text without clear subheadings, bullet points, or
     visual anchors.
145. Never use machine-translated Arabic copy that sounds stiff, unnatural, or
     grammatically broken.
146. Never mix LTR English punctuation awkwardly inside RTL Arabic sentences
     (dir="auto" handles mixed strings properly).
147. Never use inconsistent terminology for the same concept (e.g., calling it
     "Orders" in the nav and "Projects" on the card).
148. Never blame the user in error states ("You entered the wrong code" -> use
     "That code didn't match - try again").
149. Never leave empty states blank (0 items with white space); always explain
     what will appear there and why.
150. Never write vague value propositions that fail to explain what the
     product actually does within 3 seconds.
151. Never use fake urgency timers ("Only 2 spots left!") on luxury or
     enterprise brands.
152. Never include unverified or clearly fabricated testimonials with stock
     avatars.
153. Never bury legal, privacy, or billing terms in microscopic low-contrast
     fine print.
154. Never use ambiguous date formats (02/03/2026) when clear formats (2 Feb
     2026) prevent international confusion.
155. Never omit currency codes (AED, USD) next to financial figures.
156. Never write tooltips that merely repeat the exact text of the button they
     are attached to.
157. Never interrupt users with newsletter popups within 2 seconds of landing
     on the site.
158. Never use passive, apologetic microcopy when confident, concise language
     builds trust.
159. Never leave 404 or 500 error pages unstyled with raw server stack traces.
160. Never forget localized formatting for phone numbers, currencies, and
     calendar start days (Sunday/Monday).

## 9. Performance, engineering and responsiveness (161-180)

161. Never ship Cumulative Layout Shift (CLS) where buttons jump right as the
     user taps them.
162. Never block initial page render with massive third-party analytics or
     chat scripts.
163. Never use 100vh on mobile without accounting for dynamic browser address
     bars (100dvh).
164. Never hardcode directional CSS (margin-left, padding-right, left-0)
     instead of logical CSS (ms-*, pe-*, start-0).
165. Never load 12 different font weights when 3 weights (400, 500, 600) cover
     99% of needs.
166. Never allow modals or drawers to let the background page scroll behind
     them.
167. Never leave console.log debugging clutter or uncaught promise rejections
     in production.
168. Never rely on client-side spinners for static content that should render
     instantly via SSR/SSG.
169. Never ignore slow 3G/4G mobile network states - always provide clean
     skeleton states or optimistic UI updates.
170. Never let long user-generated strings (emails, company names) break out
     of their container (break-words / truncate).
171. Never forget keyboard Escape key dismissal for every modal, popover, and
     dropdown.
172. Never trap keyboard focus inside an invisible closed drawer.
173. Never omit alt attributes on meaningful images (or alt="" on purely
     decorative ones).
174. Never use <div> or <span> for semantic landmarks (<header>, <nav>,
     <main>, <button>).
175. Never rely on hover-only tooltips for essential instructions on mobile
     devices.
176. Never serve uncompressed assets without Brotli/Gzip and proper edge
     caching.
177. Never let session timeouts kick users out silently without preserving
     their unsaved work.
178. Never hardcode API keys, environment secrets, or staging URLs in frontend
     bundles.
179. Never ship broken deep links or un-shareable URLs for key app views.
180. Never skip testing on real iOS Safari and Android Chrome viewports
     (desktop DevTools emulation is not enough).

## 10. Brand authority and executive polish (181-200)

181. Never copy a competitor's exact visual identity so closely that your
     brand feels derivative.
182. Never clutter a flagship landing page with 15 noisy "As Seen On" or G2
     award badges.
183. Never use auto-playing background music or jarring sound effects without
     explicit user consent.
184. Never show raw developer internal IDs (usr_98a7sd98f) to end clients.
185. Never design a client portal that looks like an internal engineering
     database table.
186. Never mix playful consumer gamification (confetti explosions, cartoon
     mascots) into a high-trust B2B executive workflow.
187. Never leave transitions between light and dark sections jarring without
     intentional architectural framing.
188. Never ship inconsistent border styles, shadow depths, or button heights
     across different pages of the same app.
189. Never treat customer support or contact channels as hidden afterthoughts.
190. Never allow third-party embeds (Stripe, Calendly, Intercom) to clash
     horribly with your dark obsidian theme.
191. Never show empty, half-built dashboard widgets with flat 0 charts on day
     one - design meaningful onboarding states.
192. Never use cheap stock mockup frames (skewed 2015 iPhone renders) to
     showcase your product.
193. Never overcrowd the viewport - luxury is defined by what you have the
     confidence to leave empty.
194. Never use visual tricks to fake progress or mislead clients about project
     status.
195. Never sacrifice speed and clarity for heavy, self-indulgent visual
     effects.
196. Never ignore subtle tactile details (custom selection highlight color
     ::selection, smooth focus rings, crisp hairline dividers).
197. Never let a single screen feel disconnected from the brand's core story
     and tone of voice.
198. Never ship unpolished micro-states (loading, empty, error, offline,
     success).
199. Never assume a design is finished after desktop - craft the mobile
     experience as a first-class flagship product.
200. Never settle for "good enough for an MVP" when disciplined simplicity
     costs the exact same to build.
