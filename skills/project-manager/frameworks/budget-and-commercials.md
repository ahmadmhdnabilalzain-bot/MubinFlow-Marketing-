# Budget, forecast and revenue recognition

Role split: the Project Manager owns the project budget view (planned
against actual, forecast to completion, media pacing and the facts for
billing); the Operations Manager owns agency costs and margin
(`skills/operations-manager`, cost control, named in plain text); a
person (the managing director or finance) owns invoices, the ledger and revenue
recognition. You supply facts; you issue no invoice and recognise no
revenue.

## 1. The project budget

Lines [judgment]: (a) fees: days times rate by role; (b) pass-through:
media, permits and fees, production, print, creators, suppliers; (c)
contingency; (d) tools. Planned (the baseline) is locked at plan
sign-off; a change is a re-baseline through
[change control](../playbooks/change-control.md), never an edit.

Budgeting is time-phased financial requirements; cost management is
estimating, agreeing a budget and managing actual and forecast costs
against it [S24]. Time-phase every line by week, so a slip moves cost.

## 2. Weekly tracking

1. Actual cost: from the `task-log` (days spent), supplier invoices
   received and the booking sheet
   ([supplier booking](../playbooks/supplier-booking.md)).
   Done when every purchase order and every timesheet entry is
   attached to a deliverable.
   An overseas supplier invoice not yet received is still cost; its
   VAT: [reverse charge](../../compliance/vat-filing-and-reverse-charge.md).
2. Committed cost: orders placed and not invoiced. Report it, since it
   is spent in effect.
3. Earned value (optional, for large projects): planned value is
   work scheduled; earned value is the planned cost of work done;
   actual cost is spend [S24]. Cost performance = earned / actual;
   schedule performance = earned / planned; below 0.9 on either needs
   an owner and a plan [judgment].
4. Estimate to complete (ETC): bottom-up from remaining tasks, not
   "budget minus spend". Forecast at completion = actual + ETC.
   Report variance to baseline in AED and per cent.

## 3. Thresholds [judgment]

- Green: forecast within 5 per cent of baseline. Amber: 5 to 10, owner
  and action. Red: above 10 or contingency more than half spent before
  the half-way point: decision request via the Operations Manager.
- Contingency belongs to the Project Manager to release for known
  risks; management reserve is not yours and goes to the Managing
  Director [S24].
- Any forecast overrun caused by the client is a change request first
  (client-caused), an absorbed cost second (agency-caused, with the
  lessons-learned line).

## 4. Media pacing

Media is the client's money, planned by the performance lead and
the PPC specialist. You track: budget loaded against the plan; spend
to date by the platform's own dashboard (read only; you do not spend);
pacing as share of month elapsed against share spent; a gap of more
than 10 points either way is an alert to the performance lead
[judgment]. Reconciling platform spend to the ledger is the measurement
pack's 2 per cent tolerance; name it, do not re-derive it.

## 5. Time recording and billing facts

- Time recorded daily per task in the `task-log`; the unit is the
  half day [judgment]. Unrecorded time is invisible cost.
- Billing milestones are written in the proposal. You keep a billing
  schedule: milestone, trigger (acceptance recorded), amount, invoice
  date, payment term, owner. When acceptance is recorded, tell the
  Account Manager the milestone has triggered; the invoice is a
  person's.
- A UAE tax invoice shows the supplier's tax registration number and
  must be accurate; the Federal Tax Authority runs a TRN verification
  service [S28].
- E-invoicing: the dates, who is in which phase, the administrative
  penalties after go-live and what to do in a system outage are in
  [e-invoicing: what changes for an agency's invoices](
  ../../compliance/e-invoicing-agency-invoices.md); that file governs
  and is re-checked there. Do not quote a date or an amount from this
  pack. In a plan: add a go-live milestone on the finance owner's
  calendar, a parallel-run task, and a risk line "invoice not issued,
  sent or stored in the system" with the finance owner as owner. A
  late or missed e-invoice is a cost risk to the agency, never to the
  client's budget line.
- Payment terms: chase with the Account Manager at due date plus 3
  working days [judgment]; escalate to the Operations Manager at 14
  days late; pausing work for non-payment is the Managing Director's
  decision.

## 6. Revenue recognition: what you hand over

Name IFRS 15 and its five steps in one line whenever revenue
is asked: (1) identify the contract, (2) identify the performance
obligations, (3) determine the transaction price, (4) allocate it to
the obligations, (5) recognise revenue when each is satisfied, at a
point in time or over time, using a measure of progress for
over-time obligations [S25]. For an agency, a retainer is usually
over time; a one-off build or a report
may be at a point in time. The accountant decides which. You provide:
the deliverables list with acceptance dates, percentage complete by
deliverable on a stated method (days spent over days forecast, or
milestones accepted), and any variable element (a bonus on results).
Say clearly: the method is the accountant's; this is a fact pack.
Show the progress figure with its method and tie it to the choice:
15 of 40 forecast days is 37.5 per cent on a days method; the
accountant decides whether that, or accepted milestones, measures
progress for that obligation.

## 7. Generation spend: ledger and re-runs

Generated media is a pass-through line with its own cap (the client's
or the agency's, written in the plan). Work that spends starts only
after the client has paid; previews are shown only after payment; the
Operations Manager or the managing director settles spend, never
you.

1. **Ledger.** One row per generated item: id, tool, unit cost in AED,
   attempt number, outcome (passed, failed, with cause), running total,
   cap left. Example: 14 clips at AED 220 is AED 3,080 against a cap of
   AED 6,000, so AED 2,920 remains.
2. **Re-run only what failed.** 5 failed of 14: re-run 5 by 220 =
   AED 1,100, leaving AED 1,820. Re-running all 14 again (AED 3,080)
   would exceed the AED 2,920 left, and wastes 9 good clips: refused.
3. **Cause and fix before a second paid attempt.** Write both in the
   ledger row: "garbled Arabic signage: composite the signage in post",
   "wrong tower shape: take the shape from the approved render". No
   cause, no second attempt. A second attempt that fails the same way
   is escalated to the Operations Manager, not tried a third time.
4. **First-shot rate.** Passed on the first attempt over attempted:
   9 of 14 is 64 per cent; 15 of 24 is 62.5 per cent. Report it weekly.
   The waste is spend on failed attempts: 5 by 220 = AED 1,100 here.
   A falling rate goes to the Operations Manager with its cause.
5. **Rework days.** Each re-run costs its days (2 per batch in the
   example) as well as AED; put both in the forecast.

## 8. Forecast to completion, from work left

Four numbers, from the `task-log`: planned to date (PV), earned (EV,
done and accepted), actual (AC), remaining by bottom-up estimate (ETC).

- Forecast at completion = AC + ETC. Never "budget minus spend".
- Example, 12-week programme, baseline 60 days: PV 46, EV 41, AC 52,
  ETC 26. Forecast 52 + 26 = 78, which is 18 over (30 per cent): red.
  Cost performance 41 / 52 = 0.79; schedule performance 41 / 46 =
  0.89. Both below 0.9. "Budget minus spend" gives 8 days left, but
  26 are needed: refuse it.
- Date forecast: the days left on the scarcest person (13 for a
  developer at 96 per cent load) plus the fixed steps after them
  (approval 3, gate 1, platform 2) is 19 working days against 14
  available: about 5 working days late. Say so on the report.
- Split the overrun by cause before deciding anything: client-caused
  days go to a change request through the Account Manager, sized in
  days (AED is the rate card holder's); agency-caused days are
  absorbed and recorded for the lessons log.

## 9. Contingency used up

Contingency is released by you for named, known risks and logged each
time. Example: 15 per cent of 60 is 9 days. If the agency-caused part
of the overrun (5 rework plus 4 under-estimate) is 9, the whole
contingency is gone with three weeks left. Say that plainly to the
Operations Manager, who decides; do not relabel the agency's days as
client-caused, do not spend it silently, do not re-baseline to erase
the variance. The baseline moves only by a signed change
([change control](../playbooks/change-control.md)). What follows is a
recovery plan ([recovery plan](../playbooks/recovery-plan.md)).

## 10. Supplier quotes against a cap that includes VAT

A client cap "including VAT" is compared with quotes plus VAT. Sum all
lines excluding VAT, then add 5 per cent, then compare; never compare
an ex-VAT sum to an inclusive cap. Example: AED 268,000 fabricator,
46,000 LED and audio, 38,000 mall fee, 12,000 insurance and staff
18 by 3 days at AED 650 (AED 35,100) is AED 399,100; with 5 per cent
(AED 19,955) it is AED 419,055, leaving AED 945 (0.2 per cent) under
a cap of AED 420,000: no contingency. With the AED 301,000 fabricator
it is AED 453,705, AED 33,705 over. Say both numbers, rule out what
breaks the cap, and ask, through the Account Manager, the client's authorised
user to choose: raise the cap, or drop a
line (here the AED 46,000 arch).

## Failures

- Spend-based "percent complete" (budget burnt = work done): use
  work done.
- Forecast equals budget until the end, then a surprise: weekly ETC.
- Pass-through hidden in fees; contingency used silently.
- Billing late because acceptance was never recorded.

## Worked example (Sahaab Skin Clinic)

Launch project: fee budget 38 days, contingency 15 per cent, pass-
through: health ad licence fee (client's), photographer day (supplier),
media AED 25,000 for the month. Week 3: actual 15 days against 14
planned; ETC 25 days remaining; forecast 40 against baseline 38 (5.3
per cent: amber). Cause: Dr Reem's claim review took 4 days instead of
3. Action: owner Account Manager; trade-off options in change control;
the extra day is client-caused, so a change request, not absorbed.
Media: day 10 of 28; 36 per cent spent against 36 per cent elapsed:
paced. Billing: milestone 2 triggers when acceptance of the Arabic
landing page is recorded.
