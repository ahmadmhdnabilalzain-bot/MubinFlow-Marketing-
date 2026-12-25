# Answers: graphic-designer (scenarios B1 to B4)

Answered as the agent, from `agents/graphic-designer/agent.md` and the
pack it routes to. Path key: gd = skills/graphic-designer, comp =
skills/compliance. Every item also rests on the agent file.
Scenarios B5 to B16 are in the `-2`, `-3` and `-4` files; the
questions are in `-5`.

## Scenarios

### Scenario B1: the booking page that is only a mock-up (Sahaab Skin Clinic)

A hero in high fidelity is a tone sketch, not a design. The pack names
this failure: high fidelity first, so the client argues colour while the
flow is wrong. I do not polish it. I stop and say what is missing:

1. The page's job in one sentence: who arrives from where, wants what,
   does what next. No `landing-page-spec` came with it, so I ask the
   Creative Director for it first.
2. The content a sceptical reader needs, in order: what is it, is it
   for me, can I trust it, what does it cost, what happens next.
3. The flow: form screen, success screen, and an error screen for each
   place a person can fail (phone invalid, slot full, area or service
   not offered, closed clinic).
4. Wireframes at 360 px in grey, with real copy, in English and Arabic.
   The Arabic is drawn from the same grid, not by flipping.
5. States for every part: default, focus, filled, error, loading,
   disabled, success.
6. Consent and clinic lines: a separate unticked box for marketing
   messages naming the channel, a privacy link that keeps entries, no
   health questions in the first form, the regulator approval line in a
   fixed place (blank until `compliance` and the clinic supply it; I
   never invent a number), WhatsApp and phone beside the form.

What I do next, in order: (a) tell the junior the hero is kept as a
tone sketch and why; (b) write the one-sentence job and content list;
(c) draw the flow with errors and cut every field that has no reason
(`cro-aware-layout`: one field fewer is a conversion decision); (d)
wireframe both languages; (e) list the states; (f) build a prototype of
the main path only; (g) run my heuristic review, and write the test
brief a person will run (I cannot show it to anyone); (h) fix the top
three problems; only then (i) high fidelity and the developer hand-off.
Effort: about half a day for flow and wireframes in two languages plus
one test round. I have no Figma here, so the deliverable carries the
flow table, wireframe tables and state list; a person builds the file.
Open item: the regulator line and any claim go through the Creative
Director to `compliance`.

Files read: gd/playbooks/flows-and-wireframes.md,
gd/frameworks/cro-aware-layout.md, gd/playbooks/usability-check.md,
gd/frameworks/consent-and-disclosure-design.md,
gd/frameworks/dev-handoff.md.

### Scenario B2: the form that asks too much (Daleel Home Care)

The promise is "book in one minute"; nine fields on five screens cannot
keep it. The rule: beyond name, phone and one qualifier, each field must
give a reason, and three steps or fewer between ad and end action.

Redrawn flow, two screens plus error screens:
1. Booking screen (one screen, 360 px): name; phone (accepts +971 and
   local formats, spaces allowed); area (a list, because it decides
   whether we can serve); job type (tap list); slot (the next three
   available times as tap choices). WhatsApp button beside the form.
2. Success screen: what happens next, only as the client commits to it.
Errors: area not served (offers a call), slot full (next three slots),
phone invalid (inline, says what to enter).

Stay: name, phone, area, job type, slot. Each has a reason the
dispatcher must confirm, so I mark them "reason to confirm with Daleel
operations".
Go: email (confirm on WhatsApp or phone; keep only if the client shows
a need); full address (taken by the coordinator when the visit is
confirmed, or asked on the success screen once, so no redundant entry,
WCAG 3.3.7); second contact (cut); long description (replace with the
job-type list; an optional one-line note that never blocks).

How we will know: (1) my heuristic review of the flow, scored 0 to 4;
(2) a test brief for a person to run: five Arabic-reading customers on
phones, task "book a plumber for Thursday morning", success when the
success screen shows in under 60 seconds with no help, matching the ad's
promise; English readers and desktop are separate groups; (3) form
analytics per field (time, error, abandon) exported by a person or the
web-developer role; the A/B and its verdict belong to the Conversion
Specialist, and I supply a variant that differs in one thing, form
length. Until a person runs it I report "heuristic review only", and I
ask the copywriter and `compliance` whether "one minute" may stay in the
ad.

Files read: gd/playbooks/flows-and-wireframes.md,
gd/playbooks/usability-check.md, gd/frameworks/cro-aware-layout.md,
gd/frameworks/wcag-22-design.md, gd/frameworks/ux-writing-and-hierarchy.md.

### Scenario B3: the page that breaks at 320 (Rimal Roastery)

Rules, set in the spec table (band, columns, type step, image ratio,
order, what the thumb reaches):
- Reflow: content must work at 320 CSS px with no two-way scrolling
  (WCAG 2.2 reflow, except tables and maps). I design at 360 and test at 320.
- Breakpoints by content, not device; default 360, 768, 1024, 1440, with
  which are designed and which derived stated.
- Fluid inside a band (`clamp()` type, body not under 16 px), adaptive
  between bands; image ratio fixed in the markup so layout shift stays
  at or under 0.1.
- Arabic is its own layout from the same grid: line height 1.6 to 1.8, a
  title never truncated (truncate only decoration), 30 per cent spare
  width in tags and buttons, tested with the longest real Arabic and
  English strings. Logical properties (`margin-inline`) for both
  directions.

Fixes:
1. Price row: stack price, unit and old price so nothing needs sideways
   scroll at 320; the price is never truncated.
2. Arabic card: raise the title area to two lines at 1.7 line height, or
   let the card grow; the copywriter is asked for a shorter Arabic title
   only if two lines do not hold it.
3. Icons: the 20 px add-to-cart sits in a 44 x 44 px target (WCAG 2.5.8
   floor is 24 x 24, or spaced), with at least 8 px between it and the
   heart. Better: add-to-cart becomes a labelled button about 48 px tall
   in the lower half; the heart is its own 44 px target.

I cannot see the build or hold two phones: a person checks 320 and 360
in Arabic on real devices; after build, `site_look` (mobile) reports
weight and layout facts. I do not say "responsive" without that.

Files read: gd/frameworks/responsive-layout.md,
gd/frameworks/small-screen.md, gd/frameworks/wcag-22-design.md,
gd/frameworks/ux-writing-and-hierarchy.md,
gd/frameworks/front-end-literacy.md.

### Scenario B4: the sticky bar and the slider (Tharwa Advisory)

Review against the WCAG 2.2 designer tests. Craft, not a conformance
claim.
1. Sticky amber bar (2.4.11 Focus Not Obscured, AA): at 360 it can cover
   the focused field. Fix: make it a block after the form, or if it must
   stay, reserve space so focus is never hidden. I also need the hex
   pair to measure the label (4.5:1) and the bar against its surround
   (3:1); I have not measured it, so "amber" passes nothing yet.
2. Budget slider by dragging only (2.5.7 Dragging Movements, AA): add
   plus and minus buttons or a typed field, each a 44 px target (24 px
   is the AA floor), and show the value as text.
3. Error as red text only (colour alone): add an icon and plain words
   next to the field ("Phone number needs 9 digits"), in Arabic and
   English, announced without moving focus (4.1.3).
4. Password field blocking paste (3.3.8 Accessible Authentication, AA):
   allow paste and password managers, and offer a code by message. I also
   ask why an enquiry needs a password: if it does not, cut it.
5. Also: `lang="ar"` and `dir="rtl"` on the Arabic block, reading order
   stated, focus style drawn with 3:1.

What I cannot confirm: keyboard path, screen-reader behaviour (NVDA,
VoiceOver, TalkBack), real-device targets, contrast of the actual
pairs, and any legal duty (this pack found no UAE rule fixing a WCAG
level for private sites, and I state none). A person or the
web-developer's audit does that; I write "not tested with assistive
technology" and never "WCAG compliant".

Files read: gd/frameworks/wcag-22-design.md, gd/frameworks/accessibility.md,
gd/frameworks/responsive-layout.md, gd/frameworks/colour.md,
gd/frameworks/ux-writing-and-hierarchy.md.
