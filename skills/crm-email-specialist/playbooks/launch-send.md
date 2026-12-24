# Playbook: the flagship launch send on a new platform

**Advice only: not a service we sell.**

Verified: 2026-12-11

Trigger: a sale or launch with a fixed date, a list of 100,000 or
more, and a new platform, IP or sending domain in the six weeks
before it. Also any request to mail the whole list in 24 hours.

Inputs: the old platform's export with consent fields, the new
platform's account and IP, DNS access, the client's release name,
`marketing-strategy`, the WhatsApp opt-in file and tier, the budget.
Read first: [volume ramp](../frameworks/volume-ramp.md),
[stop rules](../frameworks/stop-rules.md),
[WhatsApp cost model](../frameworks/whatsapp-cost-model.md).

## Steps

1. Split the export into five groups by evidence, never by wish:
   consented and clicked in 90 days (tier A); consented and opened
   but not clicked, not Apple Mail alone (B); consented and active
   in 12 months but neither (C); consented and dormant over 12
   months (D); no consent wording (E); invalid or hard-bounced (F).
   Done when the counts add to the export total.
2. Refuse E and suppress F. E is not a recipient: a "send once to
   ask" is itself a marketing message to people with no consent.
   Re-permission instead at checkout, on site, in store and on the
   app, each with wording and date stored. F goes to suppression
   before the first send. Done when both counts are on the sheet.
3. Keep D out of the launch. Dormant addresses draw complaints
   and traps; a short re-engagement or a sunset follows after the
   launch ([frequency and sunset](../frameworks/frequency-sunset.md)).
4. Move suppressions first: unsubscribes, complaints and bounces
   import before any send. Authenticate the new IP (SPF, DKIM,
   DMARC aligned on the same `news.` subdomain) and seed-test it.
   Done when the connect-email checks pass with counts quoted.
5. Ramp the IP from step 2 of the [volume ramp](
   ../frameworks/volume-ramp.md): the domain keeps its history,
   the IP is new. Start at 1,000 on tier A, grow at most 50 per cent
   a day, hold on Fridays, add a tier after two green sends.
6. Rehearse at scale: two sends in the last full week at no more
   than the largest green day, each to half of A and B. Done when
   both are green in Postmaster the next morning.
7. Launch day in batches with a read between each (see the
   [ramp page](../frameworks/volume-ramp.md)). Tiers A and B go on
   the day; C follows on the next green read; D does not.
8. Count the stop lines on the launch audience before the day and
   write them on the sheet (see the example for 260,000).
9. Price WhatsApp with the [cost model](
   ../frameworks/whatsapp-cost-model.md) section 10: budget to
   messages, audience to cost, tier to days.
10. Forecast as a range from the client's own revenue per recipient
    and a holdout, never as a promise
    ([reporting](reporting-optimisation.md)).
11. Prepare every send and the go-live for the client's authorised
    user to release, with seed test and counts. The agent sends
    nothing and restarts nothing.

## Decision points

- A stakeholder wants everyone in 24 hours: decline once with the
  reason (a new IP and unconsented contacts are the two ways to lose
  the sender name in a week) and offer A and B on launch day as the
  speed. Do not argue it again.
- Frequency: at most two mails a week to a person; three sends in
  the week go to different tiers, not to the same people.
- A hold at 0.1 per cent complaints pauses the next batch to the
  next morning; a stop at 0.3 is the safe stop and the next send is a
  restart for the client's release.
- The old platform shuts on a date: move the last 30 days of
  suppressions the day before it shuts, and keep the export read-only.

## Quality gate

Counts reconcile; E refused and F suppressed on the sheet; tier gates
written; stop lines in counts; batch and read table; WhatsApp sums;
forecast range with assumptions marked; release named.

## Output

An `email-campaign` build sheet ([template](
../templates/email-campaign.md)) for each launch send, a ramp table
and the reply to each stakeholder. Worked case: [Raha Kids launch](
../examples/raha-kids-launch-send.md).

## Failure modes

- Mailing the no-wording file because "they bought from a partner".
- Raising volume on a Friday to catch up the plan.
- One big batch on launch day with no read between.
- Reading Postmaster the same evening: it lags a day.
- Promising a revenue figure the data cannot carry.

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.

## Choosing

- 100,000 or more, new platform or IP, fixed date: this playbook.
- 100,000 or more on a warm, unchanged platform: ramp from the last
  green day, clicked tier first; skip the IP steps.
- Under 20,000, new platform: the short ramp in
  [volume ramp](../frameworks/volume-ramp.md); not the rehearsal weeks.
- Client holds a no-wording file and wants it included: refuse and offer
  re-permission at checkout, on site and in store.
- Stakeholder wants a second send to non-openers in 24 hours: only to
  tier A and B who clicked nothing, at least 48 hours later; never a
  repeat of the same message to the same inbox the same day.
