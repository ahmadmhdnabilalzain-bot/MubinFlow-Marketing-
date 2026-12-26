# Answers: web-developer (questions)

Continues `web-developer-3.md`. Answers to the refreshed task file.
Q1, Q9, Q17 and Q21 are skipped (marked "skip this item" in the task).
FW = `skills/web-developer/frameworks/`, PB = `.../playbooks/`, CK =
`.../checklists/`.

Q2: How many users does an open card sort need, and what replaces a
closed sort?
At least 15 participants per user group. To validate a structure use a
tree test instead of a closed sort. Under about 30 pages I skip the
sort and check labels in a usability test.
Files: PB/ux-architecture.md; PB/user-research-and-usability.md.

Q3: Reflow width, and text-spacing values that must not break content?
Content must work at 320 CSS px wide without two-direction scrolling
(1.4.10), except data tables and maps. Nothing may be lost with line
height 1.5 times, paragraph spacing 2 times and letter spacing 0.12
times the font size (1.4.12). Word spacing: not in my pack.
Files: FW/responsive-layout.md.

Q4: Which criterion stops a sticky banner hiding a focused control, and
which needs a pause for motion over 5 seconds?
2.4.11 (focus not obscured, AA) for the banner; 2.2.2 (pause, stop,
hide, level A) for anything moving on its own for over 5 seconds.
Files: FW/accessible-design.md; FW/motion-design.md.

Q5: A brand colour fails 4.5:1. What do you do, and who produces icons?
I measure and show the client the ratio with two options; I never
change the colour quietly. I ask the `graphic-designer` for an
accessible variant (a brand conflict goes to the creative director).
The `graphic-designer` produces the icons from my one-page brief; I
only brief and judge.
Files: FW/brand-and-art-direction.md; FW/accessible-design.md.

Q6: Cheap properties to animate, and the media feature to respect?
`transform` and `opacity`, which run on the browser compositor.
Animating width, height, top or margin forces layout. Non-essential motion
sits inside `prefers-reduced-motion: reduce` with a fade or nothing.
Files: FW/motion-design.md.

Q7: Five feasibility questions and the four ratings?
(1) Does the platform allow it? (2) Can CSS alone do it? (3) Does it
need JavaScript (weight, INP, consent)? (4) Does it need a server or
an API? (5) Does it break in Arabic, on a phone or with a screen
reader? Ratings: Easy, Moderate, Hard, Not on this plan.
Files: FW/frontend-feasibility.md.

Q8: In a Shopify theme, what do JSON templates hold, and where do
theme-wide colour and type settings live?
Online Store 2.0 JSON templates hold sections, and sections hold
blocks; section groups carry header and footer, plus snippets. Where
theme-wide colour and type settings live: not in my pack. [judgment]
They are the theme's settings, in the theme editor's theme settings and
its settings files; I would confirm on the actual theme.
Files: PB/shopify-store-setup.md.

Q10: Where must a human check come in AI-assisted work, and what must
be removed from generated copy?
Each row of the workflow ends on a human check: research sources,
sitemap by tree test, wireframes, copy by the `copywriter` and
`arabic-editor`, images for brand and rights, code on staging with
accessibility and budget, QA run with evidence. From generated copy I
remove or source every figure and every medical, financial or legal
claim, and invented testimonials or credentials.
Files: FW/ai-assisted-design.md.

Q11: What does a consent banner give the first layer, and where is
marketing consent placed?
First layer: "Accept all" and "Reject all" of equal size, weight and
colour, no pre-ticked boxes, two plain lines in both languages. Marketing
consent is its own unticked box in the form, separate from the booking,
not bundled in terms.
Files: FW/consent-and-trust-design.md.

Q12: What average did Baymard find for checkout, and what share
abandoned for complexity?
5.1 steps and 11.3 fields on average; 17 per cent of users had
abandoned because of complexity.
Files: PB/ux-architecture.md; FW/cro-page-design.md.

Q13: What comes before a heatmap, and how many recordings before naming
a cause?
Checking the data (events fire once, consent respected, no tag change),
then the funnel, then segmenting to locate the drop. Then at least 20
sessions of the located segment before naming a cause; never record a
healthcare or finance form page.
Files: PB/iterate-from-data.md.

Q14: Users per audience in a qualitative test, and the average SUS?
Five per distinct audience (three or four where groups overlap). The
average System Usability Scale score across 500 studies was 68; under
68 is below average.
Files: PB/user-research-and-usability.md.

Q15: What Arabic allowance, and how must a button be worded?
About 20 to 30 per cent more room for Arabic. A button says the result
("Book my consultation"), 2 to 4 words, never "Submit".
Files: FW/ux-writing-and-content.md.

Q16: What order does a decision page follow for an executive?
The client's goal in their number; the decision needed; the
recommendation; the reason; the alternatives rejected. Evidence in the
order measured fact, user evidence, analytics, standards, then
labelled judgment. Executives read the first page only.
Files: PB/present-design-decisions.md.

Q18: How many review rounds, and how is feedback written to a junior?
At most two rounds (structure and brand first, polish second). Each
finding states where, what, why and the fix; praise what works and say
why.
Files: CK/design-review.md; FW/brand-and-art-direction.md.

Q19: Which overhead percentages go on an estimate?
Meetings and reviews 15 to 20 per cent, QA and fixes 20 to 25, project
management 10 to 15, contingency 15 to 25 (higher where access,
content or approvals are uncertain). [judgment]
Files: PB/scope-and-estimate.md.

Q20: Six steps of the incident procedure, and what stops a maintenance
page being cached?
Confirm (from two places), classify, contain (roll back, or a
maintenance page), tell, fix, record. The maintenance page returns
HTTP 503 with `Retry-After`, and `no-store` so it is not cached.
Files: PB/monitor-and-maintain.md; FW/staging-and-rollback.md.

Q22: When are certificate and domain expiry alerts raised, and how
often is a restore sampled?
Certificates at 30 and 14 days; domains at 60 and 30 days. A restore
is sampled monthly, with a full restore test quarterly.
Files: PB/monitor-and-maintain.md; PB/wordpress-build-maintain.md.
