# Checklist: launch readiness

Use with the [launch-readiness gate](../playbooks/launch-readiness-gate.md).
Mark each item pass, fail or waived (name, reason, date). Tracking,
policy and follow-up items cannot be waived.

Which lines block launch: every line under "Tracking", "Account and
signal hygiene" (Meta), "Policy and claims" and every Budgets and
limits line on the envelope, stop-loss and safe stop (blocks). Advice
only, noted and not holding launch: alerts, first-week budget share,
angles, formats and language checks (note, owner and date).

## Tracking (must pass)

- [ ] A real test form, call and WhatsApp click each appear in the
  platform conversion list; evidence attached.
- [ ] Each conversion fires once per event; no duplicate tag.
- [ ] The optimisation goal is the outcome the client values.
- [ ] Consent mode or banner behaviour is correct for the region.
- [ ] Account time zone is the UAE time zone and currency is AED.
- [ ] UTM parameters resolve and appear in analytics.
- [ ] Outcome upload path (offline import, messaging events or CRM)
  is ready or scheduled with a date.

## Account and signal hygiene (must pass for Meta)

- [ ] Business portfolio, ad account, Page and dataset sit under the
  client's own business; billing is the client's; access came from
  the client's Connect and yes, never a partner add, admin invite or
  shared login.
- [ ] Two-factor sign-in is on for every admin; roles are least
  privilege; the domain is verified.
- [ ] The optimisation event is the deepest one that fires often
  enough. Do not rank eight website events: Meta's help page, read 11
  Dec 2026, says that ranking is gone [S38].
- [ ] Server events carry the customer parameters the platform asks
  for and an event ID for de-duplication; the match-quality score is
  read from the dataset overview and sits at or above 6 [S39][S40].
- [ ] Ads are uploaded early enough for review (allow a day or more)
  and the start is scheduled after approval.

## Budgets and limits

- [ ] Daily budgets, monthly caps and payment method match the
  client-approved envelope.
- [ ] Alerts exist for 150 per cent of daily plan, zero conversions
  after twice the target CPA, and policy warnings.
- [ ] Every campaign has a written stop-loss with owner.
- [ ] First-week budget is set at about 50 to 70 per cent for
  automated campaigns.
- [ ] The channel owner can stop its campaign within the hour (safe stop).

## Policy and claims (must pass)

- [ ] Ads and pages meet platform policies for the sector.
- [ ] Restricted claims, imagery and offers have approval on record.
- [ ] Targeting excludes restricted categories and uses allowed data.
- [ ] Disclosure and pricing lines are accurate, including VAT.

## Creative and languages

- [ ] At least three angles per channel are live.
- [ ] Formats fit every enabled placement.
- [ ] Arabic variants pass the machine check (`packages/arabic-check`:
  OCR read-back and shaping) and the three-reader panel
  (`packages/reader-panel`); English is read by the panel too.
- [ ] Final URLs load, are correct language and show the offer.

## Landing page and follow-up (must pass)

- [ ] Mobile load is acceptable and the key action is visible on the
  first screen.
- [ ] Form or WhatsApp link works on iOS and Android.
- [ ] A named person replies within the stated time; out-of-hours
  message is set.
- [ ] Spam controls are on (qualifying questions or verification).
- [ ] Capacity is checked against expected volume.

## Launch plan

- [ ] First review is booked at 72 hours.
- [ ] Day and time of launch avoids Friday afternoon and the eve of
  Eid.
- [ ] Change log entry made for launch settings.

Decision: launch / hold. Signed: name and date.
