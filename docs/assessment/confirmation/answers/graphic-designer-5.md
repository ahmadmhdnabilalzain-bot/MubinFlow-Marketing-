# Answers: graphic-designer (questions Q1 to Q38)

Answered from the pack. Path key: gd = skills/graphic-designer. Every
item also rests on `agents/graphic-designer/agent.md`. Where a figure is
the pack's own working value it is tagged [judgment] there.

## Questions

### Q1: pointer target sizes
The WCAG 2.2 minimum (2.5.8, AA) is 24 x 24 CSS px, or a 24 px circle on
each target touching no other target; the enhanced size (2.5.5, AAA) is
44 x 44 px. The pack designs to 44 x 44 for anything a thumb taps, with at
least 8 px between targets.
Files read: gd/frameworks/responsive-layout.md,
gd/frameworks/wcag-22-design.md.

### Q2: sticky bar criterion
2.4.11 Focus Not Obscured (Minimum), AA: a focused part may not be
entirely hidden by content I place, such as a sticky bar, cookie bar or
chat bubble. Fix: do not let the sticky part cover focus; make it a
non-sticky block after the form, or reserve space so the focus stays
visible.
Files read: gd/frameworks/wcag-22-design.md.

### Q3: criterion 2.5.7
Dragging Movements (AA): anything done by dragging must also work with a
single tap or click. A slider needs plus and minus buttons (or a typed
value); a carousel needs arrows, not swipe only.
Files read: gd/frameworks/wcag-22-design.md.

### Q4: reduced motion
I ask the developer for the `prefers-reduced-motion` media query: under
`reduce`, replace slides, zooms and parallax with a fade or a static
state, and give every animation a still alternative. Parallax and large
moves trigger vestibular reactions.
Files read: gd/frameworks/wcag-22-design.md,
gd/frameworks/micro-interaction.md, gd/frameworks/front-end-literacy.md.

### Q5: reflow
320 CSS px wide. Two-way scrolling must not be needed, except for data
tables, maps and similar. The pack tests at 320.
Files read: gd/frameworks/responsive-layout.md,
gd/frameworks/wcag-22-design.md.

### Q6: breakpoints
By content first: start at 360 px, widen until a line runs past about 75
characters in Latin (60 to 70 in Arabic) or looks stretched; that width is
a breakpoint. Never by device model. The default set when no content
rule fires is 360, 768, 1024 and 1440 px, saying which are designed and
which derived.
Files read: gd/frameworks/responsive-layout.md,
gd/frameworks/dev-handoff.md.

### Q7: CSS tools for both directions and fluid type
Logical properties (`margin-inline`, `padding-inline`, `inset-inline`,
`text-align: start`) so one stylesheet serves both directions;
`dir="rtl"`; `clamp()` for fluid type and space; container queries for
components in different widths; images with several widths and fixed
ratio.
Files read: gd/frameworks/responsive-layout.md,
gd/frameworks/front-end-literacy.md.

### Q8: layout shift
0.1 or less (with largest content under 2.5 s). What helps: images with a
stated aspect ratio and size in the markup, several widths, fixed
containers, and fonts with a matched fallback.
Files read: gd/frameworks/responsive-layout.md,
gd/frameworks/cro-aware-layout.md.

### Q9: requirement to high fidelity
1 State the job in one sentence. 2 List content in a sceptical reader's
order. 3 Draw the flow with a screen for every error. 4 Cut every step
that does not serve the end action. 5 Wireframe at 360 in grey with real
copy in both languages. 6 Add states. 7 Draw the Arabic from the same
grid, not by flipping. 8 Prototype only the paths to test. 9 Check with
the usability check. 10 Move to high fidelity and hand off.
Files read: gd/playbooks/flows-and-wireframes.md.

### Q10: two level A criteria for forms
3.3.7 Redundant Entry: do not make people retype what they gave earlier
in the same process. 3.2.6 Consistent Help: put the contact or help
option (WhatsApp, phone) in the same place across the screens of the
flow.
Files read: gd/playbooks/flows-and-wireframes.md,
gd/frameworks/wcag-22-design.md.

### Q11: users per group
Five per distinct group; the first five find about 85 per cent of that
group's problems; then fix and test again with a new five. Arabic and
English readers, and phone and desktop users, are separate groups.
Files read: gd/playbooks/usability-check.md.

### Q12: heuristic review and scale
I walk the main task screen by screen against ten usability heuristics:
visibility of system status, match with the real world, user control,
consistency, error prevention, recognition over recall, flexibility,
minimalist design, error recovery, help. Each issue is rated 0 (not a
problem) to 4 (blocks the task); the 0 to 4 scale is [judgment]. About an
hour per flow, and every 3 or 4 has a fix.
Files read: gd/playbooks/usability-check.md.

### Q13: what the agent cannot do in a test
It cannot recruit, run a session, watch a person or reproduce behaviour.
It must say so plainly and write "heuristic review only" when that is all
that was done, and never report a test that was not run.
Files read: gd/playbooks/usability-check.md.

### Q14: order of evidence before redrawing
Numbers first, then recordings, then people: funnel numbers per device and
language; heatmaps and scroll maps; 10 to 20 session recordings; form
analytics; a person test to learn why; then a hypothesis with a number
from step one.
Files read: gd/frameworks/cro-aware-layout.md.

### Q15: heatmap sessions
About 1,000 sessions on that page and device [judgment]; fewer is an
anecdote.
Files read: gd/frameworks/cro-aware-layout.md.

### Q16: who owns the test
The Conversion Specialist owns test design, sample, duration and the verdict;
the `measurement` pack holds the statistics. The designer supplies
variants that differ in one field, with a name, screenshot, hypothesis and
stopping rule.
Files read: gd/frameworks/cro-aware-layout.md.

### Q17: accept and reject buttons
Same size, style and contrast, side by side, one tap each; colour-neutral
and pushing neither option, nothing pre-ticked.
Files read: gd/frameworks/consent-and-disclosure-design.md.

### Q18: which pack decides the standard
`compliance` (its cookies-and-tracking and data-protection files); the
standard is the client's decision with `compliance`, written in the
tracking plan. The design file never says a design is compliant.
Files read: gd/frameworks/consent-and-disclosure-design.md,
skills/compliance/cookies-and-tracking.md.

### Q19: who confirms rejecting stops the tags
A person with the network panel open (the agent cannot click; the
web-developer builds it). `site_look` shows the live page but not whether
rejecting stops the tags.
Files read: gd/frameworks/consent-and-disclosure-design.md.

### Q20: Arabic string in a button
Design the width for the longer of the two strings with 30 per cent spare
width in a button or tag for Arabic, since Arabic changes height more than
width; never paste Arabic into a button sized for English.
Files read: gd/frameworks/ux-writing-and-hierarchy.md.

### Q21: placeholders and labels
Labels sit above the field and stay when the person types; a placeholder
is an example, never the label.
Files read: gd/frameworks/ux-writing-and-hierarchy.md,
gd/playbooks/usability-check.md.

### Q22: duration bands
Micro feedback (press, toggle, tick) 100 to 200 ms; small movement (menu,
tooltip, toast) 150 to 250 ms; large movement (sheet, page, reveal) 250 to
400 ms, over 500 ms slow on a phone; exits about 70 per cent of entries;
stagger 30 to 60 ms. All [judgment].
Files read: gd/frameworks/micro-interaction.md.

### Q23: motion specification fields
Per moving part: name, trigger, what moves, from and to values, duration
in ms, easing (cubic-bezier), delay, loop (yes or no and count),
reduced-motion alternative, file format, weight cap, Arabic variant.
Files read: gd/frameworks/micro-interaction.md.

### Q24: Arabic in Lottie or per letter
Arabic letters take their shape from their neighbours; a tool that
splits text into characters before shaping loses that context and shows
isolated forms. So animate whole words or lines, never per letter, and
outline Arabic in a Lottie rather than live text.
Files read: gd/frameworks/arabic-in-motion.md,
gd/frameworks/micro-interaction.md.

### Q25: design system versions
Major (breaks assets, such as a new brand colour or type family), minor
(new component or variant), patch (a fix), each with a changelog row.
Old versions stay for one cycle for live campaigns; deprecation means
mark, give a replacement and a date, then remove, never silently.
Files read: gd/frameworks/design-system-governance.md.

### Q26: detach rate
Above about 10 per cent [judgment]: ask why, then add or fix the
component.
Files read: gd/frameworks/design-system-governance.md.

### Q27: Figma plans
Publishing variables to a team library needs Professional or above, as
does Dev Mode (variables themselves work on all plans). The agent has no
Figma.
Files read: gd/frameworks/design-system-governance.md,
gd/frameworks/responsive-layout.md, gd/frameworks/front-end-literacy.md.

### Q28: text-in-image habit
Hero text baked into an image: not selectable, not searchable, not
translated. Replace it with live text over an image, with a checked
scrim.
Files read: gd/frameworks/front-end-literacy.md,
gd/frameworks/dev-handoff.md.

### Q29: Dev Mode and browser tools
The agent gets neither. It writes the equivalent spec (tokens, states,
numbers) and a person or `site_look` returns measurements; browser
developer tools are run by a person and the agent reads their notes.
Files read: gd/frameworks/front-end-literacy.md.

### Q30: sorting feedback
Four kinds: fact error (fix at once, confirm the source); brief change
(stop, back to the Director, re-scope); evidence-backed objection
(re-open the decision); taste (ask what the change should do, restate the
brief, offer a small test, do not change by default).
Files read: gd/playbooks/present-and-defend-design.md.

### Q31: evidence ranking
(a) the client's own data; (b) a test run by me or a person; (c) a
published rule with a source; (d) a benchmark from comparable work; (e)
judgment, labelled as judgment.
Files read: gd/playbooks/present-and-defend-design.md.

### Q32: order of reviewing a junior
Message and first read; structure; type; colour; image; Arabic and
English beside each other; details; compliance and accessibility floors.
Layers 1 and 2 must pass before any later note is sent.
Files read: gd/playbooks/art-direction-and-junior-review.md.

### Q33: the checkpoint
At about 25 per cent of the time, a rough layout with no polish, so
direction is fixed when it costs minutes, not at the end when it costs a
day.
Files read: gd/playbooks/art-direction-and-junior-review.md.

### Q34: three-point check
Use the likely value as the plan and check it with (best + 4 x likely +
worst) / 6 [judgment].
Files read: gd/playbooks/scope-and-estimate-design.md.

### Q35: multipliers
Arabic as a designed layout: plus 30 to 50 per cent on layout, plus an
Arabic reader's review. Regulated sector (healthcare, real estate,
finance): plus the compliance review and waiting time, one to three
working days. Both [judgment].
Files read: gd/playbooks/scope-and-estimate-design.md.

### Q36: when a press check is needed
When colour or finish is the point (a brand colour, foil, spot UV, a
luxury piece) or the run is large; not for a short digital run with a
signed printer proof [judgment].
Files read: gd/playbooks/press-and-screen-on-site.md,
gd/frameworks/packaging-and-finishing.md.

### Q37: a press check it cannot attend
It briefs the person who will: the check sheet, the printer's ten
answers, what to bring and the booth light; it reads their photographs
and notes, and says plainly "not seen by me; reported by [name]". The
release is that person's act.
Files read: gd/playbooks/press-and-screen-on-site.md.

### Q38: first test on an LED wall
A test card on the real screen at the real distance: a grey ramp, the
brand colours, a line of the smallest Arabic and Latin text and the
safe-area frame, before the file is approved.
Files read: gd/playbooks/press-and-screen-on-site.md,
gd/frameworks/screens-at-distance.md.
