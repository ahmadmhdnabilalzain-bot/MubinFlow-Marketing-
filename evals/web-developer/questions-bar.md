# Questions (senior bar): web-developer

Answer from the pack alone. Each shows the expected answer and file.

### Q1
Name the three token tiers and where a page may use them.

Expected: Primitive, semantic and component. Pages use only semantic and
  component tokens, never raw values.

File: frameworks/design-system-and-tokens.md


### Q2
How many users does an open card sort need, and what replaces a closed sort?

Expected: At least 15 per user group; a tree test replaces a closed sort. Skip
  the sort for a site under about 30 pages.

File: playbooks/ux-architecture.md


### Q3
What reflow width does WCAG 2.2 require, and what text-spacing values must not
break content?

Expected: 320 CSS px wide with no two-way scrolling (1.4.10); line height 1.5,
  paragraph spacing 2, letter spacing 0.12 times the font size (1.4.12).

File: frameworks/responsive-layout.md


### Q4
Which WCAG 2.2 AA criterion stops a sticky banner hiding a focused control,
and which criterion needs pause for motion over 5 seconds?

Expected: 2.4.11 Focus Not Obscured (Minimum); 2.2.2 Pause, Stop, Hide (Level
  A).

File: frameworks/accessible-design.md


### Q5
A brand colour fails 4.5:1. What do you do, and who produces icons?

Expected: Ask the graphic-designer for an accessible variant, escalate to the
  creative- director if the client insists; the graphic-designer makes icons
  and the brand kit, the web-developer briefs and judges them.

File: frameworks/brand-and-art-direction.md


### Q6
Which CSS properties are cheap to animate, and what media feature must non-
essential motion respect?

Expected: transform and opacity; prefers-reduced-motion.

File: frameworks/motion-design.md


### Q7
What five questions rate a design element's feasibility, and what are the four
ratings?

Expected: Platform allows, CSS alone, needs JavaScript, needs server or API,
  breaks in Arabic or on phone. Easy, Moderate, Hard, Not on this plan.

File: frameworks/frontend-feasibility.md


### Q8
In a Shopify theme, what do JSON templates hold, and where do theme-wide
colour and type settings live?

Expected: JSON templates wrap sections; sections hold blocks. Theme settings
  live in config (settings_schema).

File: playbooks/no-code-and-cms-builds.md


### Q9
Name three things a design review judges first, before its never-ship
list.

Expected: The idea in one sentence, said back by a fresh agent shown only
  the pictures; the category default written down and struck; every
  material traced to the client's product, place or buyer; the still
  version says the idea (any three).

File: checklists/design-review.md


### Q10
Where must a human check come in AI-assisted work, and what must be removed
from generated copy?

Expected: Every row of the workflow ends in a human check; unsupported claims,
  invented testimonials and statistics are removed or sourced.

File: frameworks/ai-assisted-design.md


### Q11
What does a consent banner give the first layer, and where is marketing
consent placed?

Expected: Accept and Reject of equal size and weight; marketing consent is its
  own unticked box, not bundled.

File: frameworks/consent-and-trust-design.md


### Q12
What average did Baymard find for checkout steps and form fields, and what
share abandoned for complexity?

Expected: 5.1 steps, 11.3 form fields, 17% abandoned.

File: frameworks/cro-page-design.md


### Q13
What comes before a heatmap in diagnosing a drop, and how many recordings
before naming a cause?

Expected: Check tracking and the funnel, then segment; watch at least 20
  sessions of the located segment.

File: playbooks/iterate-from-data.md


### Q14
How many users per audience in a qualitative usability test, and what is the
average SUS score?

Expected: 5 per audience (3 to 4 if groups overlap); average SUS is 68 across
  500 studies.

File: playbooks/user-research-and-usability.md


### Q15
What Arabic allowance do content limits include, and how must a button be
worded?

Expected: About 20 to 30% more room; a result-first verb phrase such as Book
  my consultation, not Submit.

File: frameworks/ux-writing-and-content.md


### Q16
What order does a decision page follow for an executive?

Expected: The client's goal, then the decision needed, the recommendation, the
  reason, rejected alternatives; evidence ordered measured fact, user
  evidence, analytics, standards, judgment.

File: playbooks/present-design-decisions.md


### Q17
List five items of a developer-ready handoff pack.

Expected: Tokens and components, per-template blocks and limits, states,
  assets, behaviour, tracking, SEO, acceptance list, open questions.

File: playbooks/design-to-dev-handoff.md


### Q18
How many review rounds, and how is feedback written to a junior?

Expected: At most two rounds; each finding states where, what, why and the
  fix, with the reason.

File: checklists/design-review.md


### Q19
Which overhead percentages go on an estimate?

Expected: Meetings and reviews 15 to 20%, QA and fixes 20 to 25%, project
  management 10 to 15%, contingency 15 to 25%.

File: playbooks/scope-and-estimate.md


### Q20
What are the six steps of the incident procedure, and what is sent to keep a
maintenance page from being cached?

Expected: Confirm from two places, classify, contain, tell, fix, record. Send
  503 with Retry-After and no-store.

File: playbooks/monitor-and-maintain.md

### Q21
Name four things a senior does to a WordPress site in security basics.

Expected: Remove unused plugins and themes, disable dashboard file editing,
  rate-limit logins, never keep secrets in theme files, roll out CSP in
  Report-Only first.

File: frameworks/security-basics.md

### Q22
When are certificate and domain expiry alerts raised, and how often is a
restore sampled?

Expected: Certificate at 30 and 14 days, domain at 60 and 30 days; a restore
  sample monthly.

File: playbooks/monitor-and-maintain.md
