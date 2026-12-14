# Behaviour models and the evidence behind them

Verified: 2026-12-14 (Fogg page re-read 2026-12-14 [S15726]; other models as
cited.)

Use this file when you are about to justify a recommendation with a
model, law or "best practice". Grade the evidence before you cite it.
Do not use a model as proof; use it to generate a hypothesis and say
how strong the support is.

## Evidence grades used in every artifact

- A: this client's own data (analytics, recordings, test result).
- B: qualitative evidence seen repeatedly (five or more sessions or
  responses pointing the same way).
- C: a published study, heuristic or model only.
- D: a vendor case study or benchmark: an idea source, never a reason.

A recommendation resting on C or D alone is labelled "hypothesis" and
is a candidate for a test or user research, not a plain fix.

## The models, and how far to trust each

- Fogg Behaviour Model: behaviour happens when motivation, ability and
  a prompt meet at the same moment [S70]. The site itself offers no
  replication evidence, and its claims of reach are the author's own.
  Use: as a diagnostic checklist. If people see the call to action
  (prompt) and want the result (motivation) but do not act, look for
  ability: effort, time, effort to understand, money, fear. Most
  landing page failures are ability problems, so fix friction before
  adding persuasion.
- Hick's law (time to decide grows with the number of choices) is
  from simple reaction tasks. The wider claim that more options
  reduce purchases is contested: a meta-analysis of 50 experiments
  (63 conditions, 5,036 participants) found the mean choice-overload
  effect "virtually zero" with large variation [S71]. Use: remove
  options that are not needed to decide; never promise a lift from
  cutting choices. Test it where choice is the suspected problem
  (menus with ten plans, a service page listing every service).
- Fitts's law: time to hit a target depends on distance and size.
  Use for tap targets and thumb reach; it is physics, not marketing
  psychology. Targets: see [page speed and mobile](page-speed-and-mobile.md).
- Peak-end rule: people judge an experience by its peak and its end
  (the cold-water study; about 80% chose to repeat the trial with the
  milder ending) [judgment on transfer to web pages; the NN/g article
  gives no web test data]. Use: make the confirmation step and the
  first message after enquiry excellent, because it is the "end" the
  customer remembers.
- Anchoring: first numbers bias later estimates (a well-replicated
  lab effect). Use: show the full price or the higher plan first only
  where the price is real and honestly offered. Never invent a
  "was" price; see [offers and dark patterns](offers-and-dark-patterns.md).
- Information scent: people follow cues that signal they are getting
  closer to what they want, and leave when the landing page does not
  confirm the cue quickly [S65]. This is the basis of
  [message match](message-match-and-first-screen.md).
- Scarcity: a meta-analysis of 131 studies (416 effect sizes) found
  scarcity cues generally raise purchase intention, with the best type
  depending on the product [S69]. Laboratory intention is not site
  conversion, and fake scarcity is a dark pattern. Use only true
  scarcity (real appointment slots, real stock).

## How to cite

Write: "Hypothesis (C): visitors who cannot see the total price
hesitate; Baymard reports 12% of surveyed abandoners could not see the
total [S6]". Then say how this client's data would confirm it.

## Choosing

- Finding why people do not act: Fogg's model (motivation, ability, prompt
  meet in the same moment; if the behaviour does not occur, at least one
  is missing [S15726]). Use it to name what is missing, then test the
  fix. Does not fit: predicting a lift in percent.
- A list of "biases" to apply: treat each as a hypothesis with a grade, per
  the table above; never a reason to ship.
- Nudges and defaults: only where the choice is plainly in the visitor's
  interest and can be reversed in one click.
- Client quoting a famous study: ask for the sample and the setting; use
  the replication record where it exists.

## More traps

- Using a model as proof that a change worked.
- Applying lab results to a high-stakes UAE purchase without a test.

## When the standard move is wrong

- The "fewer choices" move fails when the visitor must compare, such
  as a clinic with distinct treatments; use filters, not deletion
  [judgment: a visitor choosing between laser and injectables needs
  both on the page].
- A "social proof" move fails when you have few or poor reviews; it
  signals low popularity [judgment: a page that says "4.3 from 212"
  helps, "3 reviews" does not, and the five-review threshold in
  published review data supports waiting [S63]].
- A "bigger button" move does nothing when the visitor lacks trust
  [judgment: if recordings show people hover on the button and leave,
  the cause is doubt about cost or safety, not button size].

## Check first when results are bad

Is the visitor the right person (traffic fit)? Does the promise match
the ad? Is the page usable on a mid-range phone on mobile data? Only
then persuasion.
