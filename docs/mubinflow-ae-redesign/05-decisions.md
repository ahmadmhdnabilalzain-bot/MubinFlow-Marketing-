# 05 Decisions: home hero and the family below it

Scope: the home hero and the product family under it, English and
Arabic, on the imported site (`site-mubinflow-ae/`). The old module grid,
"Made to fit", payslip and FAQ sections below still carry the old
positioning and are replaced in the full build.

## What is built

- `<section id="hero">` holds the h1, the lede and the two live actions
  as real HTML. A 3D scene sits behind it. Mount point for any other hero
  canvas: remove `canvas[data-scene]` and the `hero-scene` script import
  in `Hero.astro`; the section and its text stay.
- The scene (three.js, loaded after the load event on idle): a tower per
  product on one slab; live towers ink with highlighter edges, lit, with
  the product's real screen in front; coming-soon towers dashed
  silhouettes. The camera follows the scroll through the family (GSAP
  ScrollTrigger, a sticky stage). Pixel ratio capped, rendering paused
  off screen, a 45-frame probe hands a slow device back the poster.
- Fallback ladder: scene, then still poster (reduced motion, Save-Data,
  2G, low memory or cores, no WebGL, context lost, slow frames), then no
  script at all. Posters are rendered from the scene itself.
- Below: the live products as large cards with their real screens, then
  the coming-soon four as a compact row, each with its one line.

## Decisions and why

- Real screens only. why: Insurance Broker from the platform's own demo screen
  (its banner says fictional data); Marketing from this repo's app, client home,
  made-up demo client. No invented UI
- Headline "One system for your whole business.". why: A benefit in six words;
  the family idea moves to the lede
- Each live product has its own action in the first screen. why: Insurance "Book
  a demo", Marketing "Open"; a caption says in words where each goes
- Cards: down arrow = the form here, up-and-out arrow = another site. why: Kind
  of click known in advance; arrows mirrored correctly in Arabic
- Other cards open `/?product=<id>#contact`. why: The form preselects;
  coming-soon ones say early access, no date, with a note in the form
- Product "marketing" accepted as a general enquiry. why: The Marketing site
  links to this form; unknown values still refused, in the form's script, the
  function and the sender
- `id="contact"` kept. why: The Marketing site links to it
- No price or VAT line anywhere. why: 4io. The old module copy that mentioned
  VAT filings is reworded to corporate tax only
- Search service named "SEO and GEO" with a plain gloss. why: 4ip. Arabic keeps
  the Latin acronyms, isolated, with an explanation
- Latin names isolated in Arabic. why: The brand sits in its own span; the
  dictionary isolates Latin runs
- Highlighter is a wrap-safe background, not a pseudo-element. why: It overshot
  in Arabic at 1440
- No smooth-scroll library. why: Scrubbed camera smoothing gives the feel
  without scroll-jacking, and anchors to the form stay native
- `?scene=force` skips the frame-rate probe. why: Needed to photograph the scene
  on a software GPU; harmless in use
- CSP: `worker-src 'self'` added. why: No worker is used; the rule keeps the
  policy to own-origin scripts and workers
- First-load budget counts up to the load event. why: The scene is fetched after
  it and never blocks first paint

## Gates

Typecheck, lint, 125 unit tests, build, 61 end-to-end tests pass. `check:dead`
fails here because the sample generator needs the platform repo's
`packages/`. Lab phone profile (4x CPU, 1.6 Mbps, 150 ms), median of 3,
scene not yet mounted: EN LCP about 1.5 s, AR about 2.0 s, CLS 0. With the
scene mounted on a software GPU the long-task total is large (a real GPU
was not available); the probe hands such a device the still picture. The
lazy scene chunk is 657 KB raw (three.js and GSAP). Phone speed on real
hardware still needs measuring.

## Owner calls

Marketing address (placeholder); Arabic wording for the defects liability
period and the Marketing line; whether the scene or another candidate is
the hero.

## The brand page below the cards

- Product stories (Marketing, Insurance Brokers). why it is there: The two live
  products need depth, not a card; proof it shows: Three real screens each, one
  per step; made-up demo data, said so
- Why one family. why it is there: The reason for one brand; proof it shows: The
  company and licence line, the naming rule, the single form
- How to begin. why it is there: A visitor must know what each click does; proof
  it shows: Three kinds of click, in words
- Questions. why it is there: Honest answers, no dates; proof it shows: Seven
  answers, FAQ data equals the page

Deleted: Suite, Fit, Working, SalaryFile, Uae and the old FAQ (HR and payroll
positioning), with their copy, styles and tests. Not claimed anywhere: counts,
clients, prices, VAT, Arabic for Insurance Brokers.
