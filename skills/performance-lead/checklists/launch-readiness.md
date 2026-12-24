# Checklist: launch readiness

Use with the [launch-readiness gate](../playbooks/launch-readiness-gate.md).
Mark each item pass, fail or waived (name, reason, date). Tracking,
policy and follow-up items cannot be waived.

Rank every fail by what it breaks, and flag as blocking only what
stops a safe launch. Order of rank:

1. Money: who pays (the client's own account and card), the bid or
   cost control (goal not above allowable CPA), the envelope, the
   stop-loss and safe stop.
2. Measurement: each conversion fires once, and the server-side
   conversion feed with its event ID is live.
3. Policy and claims, and follow-up (a named person replies).
4. Budget split and audience exclusions: notes, owner and date.
5. Alerts, first-week budget share, angles, formats and language
   checks: notes, owner and date.

Blocking: ranks 1 to 3. Ranks 4 and 5 are notes and never hold launch.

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
- [ ] Roles are least privilege; two-factor sign-in is advised, never a
  blocker; the domain is verified, or the reason it is not is written.
- [ ] The optimisation event is the deepest one that fires often enough.
  Meta's developer page still names a limit of eight prioritised events [S38];
  a help page read 11 Dec 2026 said web events are no longer ranked, so see
  what Events Manager offers.
- [ ] Server events carry the customer parameters the platform asks for and an
  event ID for de-duplication; the match-quality score is read (out of 10) and
  improved where it is low [S39][S40]; no target score was found on either
  page.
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
  OCR read-back and shaping) and the Arabic gate (4me).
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
