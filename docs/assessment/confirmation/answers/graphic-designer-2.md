# Answers: graphic-designer (scenarios B5 to B8)

Path key: gd = skills/graphic-designer, comp = skills/compliance.
Every item also rests on `agents/graphic-designer/agent.md`.

## Scenarios

### Scenario B5: the tick that spins forever (Rimal Roastery)

Response to the product designer: yes to a confirmation, no to this one.
A micro-interaction earns motion only if it confirms an action or shows
where something went; an "added to cart" tick does both, a spinning bean
does neither. Four faults, four fixes:
- 1.4 MB Lottie: over the aim of under 100 KB by fourteen times, and the
  job needs none. CSS does it.
- 900 ms bounce: micro feedback runs 100 to 200 ms; over 500 ms feels
  slow on a phone.
- Spinning bean: a loop with no job; loops beside content fail the pause
  rule past 5 seconds. The bean may appear as a still in the end state.
- Arabic typed live inside the animation: shaping needs the letters
  around each one; tools that split or re-shape text show isolated
  forms. The label is live text outside the animation, faded in as one
  line. If it must sit in a Lottie, outlines only, tested on the export.
- No still for email: email clients do not play Lottie; I supply the
  end frame as a still, also used for reduced motion.

Motion specification (one line per field):
- Name: add-to-cart confirm. Trigger: tap on "add to cart" (success).
- Moves: tick scales from 0.9 to 1; check stroke draws 12 px.
- Duration: scale 160 ms; stroke 200 ms; total under 400 ms.
- Easing: ease-out, cubic-bezier(0, 0, 0.2, 1) [judgment]. Delay: none.
- Loop: no. Arabic variant: tick at the line end (left in Arabic); the
  label (copywriter's string, Arabic editor reads it) fades in as one
  whole line, never per letter.
- Reduced motion: under `prefers-reduced-motion: reduce` the tick
  appears with no scale. Email: end-frame still.
- Format: CSS only; weight cap 5 KB [judgment]. Tested at 360 px, both
  languages, dark mode. Hand-off: start and end frames plus this table.
Check: play at one third speed; if two things move, remove one.

Files read: gd/frameworks/micro-interaction.md,
gd/frameworks/arabic-in-motion.md, gd/frameworks/wcag-22-design.md.

### Scenario B6: the heatmap says move the button (Sahaab Skin Clinic)

I do not redraw yet. Three reasons from the pack:
1. Ninety sessions is an anecdote. A heatmap is read as a pattern at
   roughly 1,000 sessions on that page and device [judgment]. A hot area
   is attention, not intent; a cold area can be a good page.
2. The page takes 4.6 seconds on mobile; the target is largest content
   under 2.5 seconds. Few clicks may mean few visitors saw a button. Testing
   a button while the page is slow is a named failure.
3. Moving it "above the photo" is a request, not a hypothesis. I need
   one with a number.

Before redrawing, in order: (a) measure speed with `site_look` (mobile)
so 4.6 s is a measured fact; the image weight and fixed ratios are mine,
the build is the developer's; (b) funnel numbers from analytics, where
visitors leave, per device and per language, exported by a person; (c) the
heatmap, once the sessions exist; (d) 10 to 20 recordings of the
drop-off step; (e) form analytics; (f) a person test. Also check that
the traffic is the right traffic and the headline matches the ad.

Reply for the account lead: "Thank you. With 90 sessions we cannot yet
say where people look. The page also takes 4.6 seconds on phones, which
loses people before they see any button. We will fix the weight of the
image first, then read the numbers. If the evidence supports it we test
the button above the photo as one change, and read the result by the
rules of the testing owner."

I supply variants that differ in one thing and their record; the Conversion
Specialist owns the test design and the verdict.

Files read: gd/frameworks/cro-aware-layout.md,
gd/frameworks/responsive-layout.md.

### Scenario B7: you have no users (Daleel Home Care)

Truthful answer for the account lead to send: "No. So far the flow has
had my own heuristic review only. No customer has used it. Here is what
we will do, and what a person must run."

What I do: the heuristic review of the flow against ten usability
heuristics, scored 0 (not a problem) to 4 (blocks the task), about one
hour a flow; a five-second and first-click script; the moderated test
brief; the consent line; and analysis of whatever notes or transcripts a
person hands me.
What a person must run (I cannot recruit, run a session or watch anyone):
- Goal: can a visitor book a visit on a phone in about two minutes.
- Five participants per group; Arabic readers and English readers are
  separate groups, as are phone and desktop. Five find about 85 per cent
  of a group's problems; fix, then test again with a fresh five.
- Three to five tasks written as goals with success defined, for example
  "book a plumber for Thursday morning", finished in under 120 seconds
  with no help.
- Arabic sessions in Arabic, with an Arabic facilitator; consent to
  record; recruit from the client's list with their consent, not staff
  who know the page.
Afterwards I report method, number and kind of participants, findings,
changes. Until then the deliverable says "heuristic review only". I
never write "users loved it".

Files read: gd/playbooks/usability-check.md,
gd/playbooks/present-and-defend-design.md.

### Scenario B8: the button that says Submit (Rimal Roastery)

The words are the copywriter's; where they sit and the room they need
are mine. Sequence:
1. Content inventory with the copywriter: each part, its job and a
   character limit per language, agreed before I draw.
2. Hierarchy 1 headline, 2 support, 3 action. A headline over about 8
   words in English or 7 in Arabic breaks into three lines at 360; nine
   words fails. I ask for two headline versions and do not cut words
   myself; if I trim, I send the line back.
3. Arabic is written, not translated: the word-for-word Arabic over four
   lines is the sign. I ask the copywriter for an Arabic line with its
   own length, and the Arabic editor reads it.
4. Button: a verb and the result, one to four words ("Start my
   subscription"), the same word for the same action across the flow;
   not "Submit". Width designed for the longer language with 30 per cent
   spare.
5. Error: say what happened and what to do, next to the field ("Enter an
   email like name@example.com", if the field is email), with an icon
   and words, not colour alone.
6. Label above the field and always visible; a placeholder is an
   example, never the label.
Layout fixes: Arabic line height 1.6 to 1.8, line length 40 to 60
characters, no truncation of the headline or price, card keeps one title,
one support line, one action. Final strings go in a table (key, English,
Arabic, limit, where used) that the developer imports. If copy and layout
clash, I draw both options for the Creative Director; claims go to
`compliance` first.

Files read: gd/frameworks/ux-writing-and-hierarchy.md,
gd/playbooks/bilingual.md, gd/frameworks/small-screen.md,
gd/frameworks/arabic-type.md.
