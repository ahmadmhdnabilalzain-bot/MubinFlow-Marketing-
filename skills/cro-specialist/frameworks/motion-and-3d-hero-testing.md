# Testing a 3D or scroll-driven hero

Verified: 2026-12-16. Read when a site order has a premium hero (a 3D
scene, scroll-linked story, looping motion) and someone asks whether it
helps or hurts enquiries, or when a hero is to be changed. The build and
fallback rules are the web-developer's (its scene fallbacks file); this
file decides how to judge the hero by evidence. Counting rules are in
[conversion counting](conversion-counting.md); stats in [test statistics](
test-statistics.md).

## What a premium hero must still do

- A first screen that says who it is for, the outcome and one action,
  with the action visible without scrolling on a phone, in both
  languages, in every scene tier (scene, reduced, video, poster).
  [judgment]
- Motion that has a job. NN/g asks of any animation: where is the
  user's attention, what is its goal, how often will a person meet it
  and is it caused by the person or by the page. Motion in the
  periphery pulls attention away from the main task. [S40804]
- A scroll-linked story earns its place by disclosing information in
  steps. NN/g's study found most participants were at least mildly
  disoriented by altered scrolling; it was tolerated when short and
  functional. [S40805]

## Evidence to weigh before any test

- Task-oriented visitors (a buyer comparing vendors) were far less
  patient with altered scrolling than people browsing; one study
  participant said they would "move on". [S40805] Most B2B visitors
  are task-oriented.
- Altered scroll speed or direction plus text that changes while the
  person reads gave the worst results. [S40805]
- Scrolljacking was worse on phones, where it runs longer, and a sticky
  navigation worked as the escape hatch. [S40805]
- None of this is a UAE result. Treat it as a reason to test, not as a
  finding about this client. [judgment]

## Questions the test answers

1. Does the scene tier change enquiries, once load speed is held
   equal? (scene against poster)
2. Does the scroll-linked section change reading or only delay it?
   (story against plain sections)
3. Does the hero's weight cost more enquiries than its look earns?
   (field LCP and INP by tier, then enquiries by tier)

Do not ask "is 3D good". Ask one of the three, one at a time.

## Design

- Unit: the visitor, assigned once, kept across both languages and
  across the language switch. Assign on the server or before first
  paint, so the page never flashes one hero then the other. [judgment]
- Only visitors whose device can show the scene enter question 1:
  the capability check runs first, then assignment. Phones that always
  get the poster are not part of the comparison. [judgment]
- Primary metric: accepted enquiries (or the earliest event with enough
  volume: booked demo, qualified WhatsApp chat). Not clicks on the
  hero. [judgment]
- Guardrails: field LCP and INP for each arm (by tier, from the field
  report), bounce on the first screen, share of visitors who reach the
  first call to action, form start rate, reduced-motion share. If the
  scene arm wins on enquiries but its INP crosses the poor band, report
  both and let the web-developer fix before shipping. [judgment]
- Check sample ratio on each arm and tier before reading anything. A
  mismatch usually means the scene failed to load for one arm.
  [S21]
- Reduced-motion and poster visitors are never "the losing arm": they
  are the same page with a different hero and must convert too.
- Sample size: most client sites will not reach it. B2B pages with
  under about 300 enquiries a month rarely can; then use the cheaper
  evidence below. See [low-traffic pages](../playbooks/low-traffic-pages.md).

## When traffic is too low to test

- Five-second and first-click tests on the scene and poster versions
  with task-oriented people from the audience, if the client can bring
  them (the pack does no recruiting); ask what the company does and
  where they would click to ask for a quote or demo.
- Moderated tasks on a phone: "find out whether this fits a company of
  your size and ask for a call". Watch for hesitation at the scroll
  section and for the person who reaches for the sticky navigation.
- Session replay (with consent and masking) on a sample, looking for
  rapid scroll up and down, a stalled scroll, taps on the scene.
  See [session replay and privacy](session-replay-and-privacy.md).
- Before and after with a stable source mix, for a change you would
  keep unless it clearly hurt.

## Rules for the readout

- Say which question (1, 2 or 3) was tested and in which language.
- Report enquiries by tier, not only the average.
- Never write "3D raises conversion". Write what the arm showed, its
  interval, the guardrails, and what was not tested.
- A hero decision belongs to the owner when it changes what the public
  sees under the brand; bring the evidence and a recommendation.

Sources hold the studies; none is a UAE test.
