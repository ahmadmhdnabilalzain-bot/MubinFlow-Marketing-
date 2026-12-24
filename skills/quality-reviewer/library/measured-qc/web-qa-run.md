# Web QA run: brief to hand-in

Read when a page or site is staged and the review needs measured rows.
It sits under [review a website](../../playbooks/review-a-website.md)
(verdict, sheet,
pass line); this playbook produces the numbers that playbook's lines
need. Rules and tools: [web QA](web-qa.md),
[design and print QA](design-print-qa.md),
[accessibility rows](../../frameworks/accessibility-rows.md). Verified:
2026-12-13.

## Steps

Your tools are `web_read`, `web_capture` and `site_check`. Lighthouse,
axe and Playwright runs need a command line you do not have: use their
supplied output, else write the row `held for machine check`.

1. **Take the address, the build, the brief and the budgets** the web
   developer wrote. Done when you hold a staged URL that does not change
   under you and a list of page types (home, product, form, each language's
   home).
2. **Write the design director's pass** before any number
   ([critique](../../playbooks/critique-rendered-work.md)).
3. **Lab run.** Lighthouse on mobile and desktop for each page type, three
   runs, the median. Done when LCP, CLS, TBT, the failing audits and the
   LCP element are on the record, flagged lab.
4. **Field data.** Ask for the real-user report if the site is live (the
   client's analytics, a field report). Done when the 75th percentile LCP,
   INP and CLS are written, or `held: no field data`.
5. **Matrix.** Run the script on the engines installed and write the
   cells held. Done when each cell reads pass, fail or held with the
   viewport and the language direction.
6. **Accessibility, automated.** axe on each page type with the WCAG tags,
   then the manual rows. Done when violations are listed by id and impact.
7. **Diff.** Against the signed baseline, if one exists; otherwise this
   run writes the baseline and names the reviewer who signs it. Done when
   the diff count and the regions are on the record.
8. **Links, redirects, structured data.** Done when each internal link has
   a status, no chain exceeds one hop, and each JSON-LD block parses.
9. **Hand-in.** Fill the web QA hand-in
   ([web QA](web-qa.md) section 7) and attach it to the
   site sheet.

## Quality gate

- Every number says field or lab, device, network and date.
- Each fail has the element, the number and one change, never "slow".
- Cells and tools not run are `held for machine check`, with the reason.
- No performance score stands for the page: accessibility and SEO scores
  are written beside it.
- The baseline was signed by the reviewer in role, not by the tool.

## Choosing the route

- A one-page brochure site: steps 1 to 3, 6, 8; the matrix as Chromium
  and WebKit at phone and laptop.
- A shop or booking flow: all steps, and the matrix gains Firefox and, for
  the owner's own site only, a real-iPhone pass; else emulated.
- A 3D or heavy-motion site: lab run with the fallback on and off; the
  budget row is the loading order and the interaction delay, not weight.
- A site that changes daily: skip step 7's pixel diff; check layout boxes
  and the content rules instead.
- A re-run after a small fix: run only the rows the fix touches, then the
  whole of step 3 again
  ([under a deadline](../../playbooks/review-under-deadline.md)).

## Worked example (invented): Falaj Cafe, ordering page, Arabic and English

Staged at a test URL. Lab, phone profile: LCP 3.1 s (the hero image, not
preloaded), CLS 0.02, TBT 90 ms: LCP fails its 2.5 s row; one change,
preload and size the hero. Field: none, the site is new: `held`. Matrix:
Chromium and WebKit run, phone and laptop; Arabic at 390 px shows the order
button wrapping to two lines and clipping: fail, one change, allow the
button to grow. axe: `image-alt` on the menu photos (critical). Links: two
404s on the footer. JSON-LD: parses. Verdict: return; chosen route "shop
route", rejected a visual diff because this is the first build and the
baseline is signed at this run.
