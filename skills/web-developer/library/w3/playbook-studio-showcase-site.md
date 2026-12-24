# Playbook: a studio or portfolio showcase site

Decision rule: build it DOM first so every case is HTML a crawler and a
screen reader can read; add one canvas or one video layer where the
idea needs it; start the home page's budget near 3 MB (no fixed ceiling:
a rich page writes its own and measures it).

Map: steps 1 to 3 positioning and plan; 4 to 6 build; 7 gate; worked
example last.

Verified: 2026-12-13. Method files:
[recurring stacks](recurring-stacks-by-site-kind.md),
[bilingual and crawlable rich sites](bilingual-and-crawlable-rich-sites.md),
[first frame and gates](first-frame-and-gates.md). Evidence: 11 studio sites in
the teardown (`docs/benchmarks/web-award-sites/studios.md`).

**Trigger**: a studio, agency, architect, photographer or maker needs a
site that shows their work and wins trust; or the agency's own site.
**Inputs**: five to twelve real cases with results, the positioning
sentence, team, the contact action, copy in the chosen languages, the
client's brand files.
**Output**: the site in the `landing-page-build`, the case pages as
HTML, the QA report with the gate.

## Steps

1. **Write the positioning sentence** and pick the one thing a
   visitor must do (call, brief, book a meeting; the agency's own site
   offers no call or meeting). Done when the home
   page's first screen says both.
2. **Choose the layer**: one video, one canvas or a world (every brand site
   carries a depth, 5bb; rule
   in the method). The lightest studio pages in the teardown used no
   3D engine at all. Done when the choice and its weight are on file.
3. **Plan cases as pages**: each case has its own URL and heading, one
   hero image or a short silent video, the brief, the result, the role.
   Done when each case page is complete without script.
4. **Build the home page**: type voice, one colour logic, the layer,
   the case list as links. Page transitions use view transitions where
   the browser has them. [S712]
5. **Where Arabic and English are both chosen**: separate URLs, mirrored
   layout, the layer
   composed for both directions.
6. **Fallbacks**: poster or still for the layer, reduced motion, the
   no-script reading of the home page.
7. **Gate.**

## Quality gate

- Home page inside its written budget (start at 3 MB on desktop), stage 0
  aim 500 KB.
- Every case is a crawlable page: heading, text and image alt in the
  server HTML; no shell without a heading.
- Language set on the root; Arabic alternates declared both ways.
- LCP 2.5 s or less, layout shift 0.1 or less on the phone profile
  [S1]; consent layer is a bottom bar.
- Reduced motion: zero running animations except essential ones; the
  layer shows its still.
- The first screen has no pop-up; the contact action is reachable.

## Worked example (fictional business)

Noor Creative Studio, an invented brand and film studio in Dubai,
eight cases, Arabic and English.

- Positioning: "Brands and films for Gulf businesses that want to be
  remembered."
- Layer: one silent 1.4 MB loop in the hero with a poster; no 3D engine.
  A single type voice (a wide serif in Arabic and Latin) and one
  colour on near-black, the approach of the lightest studio page in the
  teardown (1.0 MB). Home page plan: 2.4 MB.
- Cases: eight pages at `/ar/work/...` and `/en/work/...`; each 140 KB
  hero image, a short text, a result line.
- Transitions: view transitions between home and case, plain navigation
  where unsupported.
- Plan only; measure at the gate.

## Failure modes

- A script-only shell for the home page (no heading in the HTML).
- A hero film of 11 MB; a cookie wall over the work.
- Case pages that exist only as a gallery overlay with no URL.

## Choosing

- **No live layer** (type, photographs and a film of the work, 5bb): a
  studio whose work is the photography, or a small budget. The lightest
  studio pages in the teardown used no 3D engine at all.
- **One silent video loop**: a film or motion studio, where the
  loop is the proof. Does not fit when the loop is over 1.5 MB on a
  phone; serve the poster there.
- **One canvas**: an architect or maker whose object can be shown
  spatially. Does not fit a studio with no model to show.
- **A full world**: only the agency's own site or a flagship; the cost
  and weight are those of a launch site, see its playbook.
- **View transitions** between home and case: an enhancement only; the
  plain navigation must still work.
- Decide by whether the visitor needs to feel the craft (film, object)
  or read the result (case, number). [judgment]

## Fits and does not fit

This playbook fits the kind of site named in its trigger; it does not fit the
neighbouring kinds in the [index](index.md). The worked example is one case, not
a template: say why its choices fit this brief and why the near alternatives
(another route, another tier) do not.
