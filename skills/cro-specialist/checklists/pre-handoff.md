# Checklist: before any artifact goes for sign-off

Run it on `cro-audit`, `experiment-plan` and `landing-page-spec`. Each
item passes or fails on evidence; record the evidence beside it.

## All artifacts

- [ ] The macro conversion and its AED value are stated.
- [ ] Every number shows its numerator, denominator and date range.
- [ ] Any rate built on fewer than 100 events is labelled directional.
- [ ] Every claim has a source tag, names client data, or is tagged
      as judgment.
- [ ] Each recommendation has an owner role and a hand-off artifact.
- [ ] The Arabic and English versions were both reviewed, on a phone.
- [ ] No claim, price or legal wording changed without the client's
      named signer being listed.
- [ ] No dark pattern is proposed (see the offers framework).
- [ ] No client names, real figures or contact details from other
      work appear in the file.
- [ ] Spelling is British; line length and file limits pass.

## `cro-audit`

- [ ] Measurement state is described, with gaps and owners.
- [ ] Funnel is split by device, language and source.
- [ ] Each finding has an evidence grade and impact, confidence and
      cost scores with reasons.
- [ ] The five-line verdict names the top three changes.
- [ ] Every hypothesis has all five slots filled.
- [ ] Things that work are listed so they are not broken.

## `experiment-plan`

- [ ] One primary metric with its exact event definition.
- [ ] Baseline, MDE, power, significance and the sample-size
      arithmetic are shown.
- [ ] Weeks needed are rounded up and at least two full weeks.
- [ ] Stopping rule and sample-ratio check are written before launch.
- [ ] At least two guardrail metrics have harm thresholds.
- [ ] Variants were checked on mobile, in both languages, with events
      firing.
- [ ] Calendar conflicts (Ramadan, Eid, campaigns, sales) are listed.

## `landing-page-spec`

- [ ] Each ad group maps to a first-screen promise (match table).
- [ ] First screen is specified for 360 by 640 px.
- [ ] Form fields each have a reason; phone handling is specified.
- [ ] Speed budget is copied from the web-developer budget; events
      are copied from the `measurement-plan` by its names.
- [ ] Prices are shown with VAT where consumers see them.
- [ ] A first test or the reason it cannot be tested is stated.
- [ ] Cold-build: a fresh reader holding only the spec listed no
      blocking question; the count is in the header.
