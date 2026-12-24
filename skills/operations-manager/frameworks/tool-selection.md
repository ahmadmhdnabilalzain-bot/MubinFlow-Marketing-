# Tool selection and renewal calendar

Verified: 2026-12-14. Seats, data terms and exit routes are checked from
the vendor's own terms on the day; the personal data basis is
[S15515]. Limits and scores are house rules [judgment].

Use when someone asks for a new tool, a renewal is near, or the stack
feels bloated. Do not use it to evaluate a client's tools.

## Selection criteria

Score 0 to 3 on each; any 0 on the first three stops the purchase
[judgment].

1. **Job and owner:** one sentence of the job, a named owner, a
   backup owner.
2. **Overlap:** which existing tool does this job partly? If more than
   half the job exists, extend that tool instead.
3. **Data and access:** what client or personal data enters; where it
   is stored; two-factor and single sign-on; roles; export. See
   uae.md.
4. **Fit to workflow:** does it read and write the task log and the
   run log through an API, or does it create a manual copy step?
5. **API and limits:** can a program do the five jobs you need (read,
   write, event, audit log, export) within the limits? See tools.md.
6. **Cost:** annual cost, price rise at renewal, per-seat vs usage,
   cancellation terms; cost per client served.
7. **Exit:** can data leave in an open format in under one day?
8. **Vendor risk:** age, support channel, status page, incident
   history.

## Process

1. Request in one page: job, owner, users, data, cost, alternative
   considered. Done when it names an existing tool compared.
2. Trial with one client or team for two weeks, one metric
   [judgment]. Done when the metric moved or the trial is closed.
3. Decision: buy, extend an existing tool, or decline. Any new paid tool, plan
   or upgrade needs the owner's yes.
4. Onboard: access by role, inventory entry, renewal date, SOP.

## Inventory fields

Tool, job, owner, backup owner, users and roles, data classes, data
region, plan, annual cost, billing owner and card, renewal date,
notice period, auto-renew flag, API in use, last access review,
exit route.

## Renewal calendar

- Review 60 days before every renewal and 90 days for annual
  contracts with notice periods [judgment].
- At review, pull usage: seats with no login in 60 days; features used;
  cost per active user. Cancel or downsize anything under 50 per cent
  used [judgment].
- Consolidate: when two tools overlap, name a winner and a retire date.
- Stagger renewals to avoid cash spikes; note monthly spend by month.

## A notice date has passed, or is close

Work from the contract, not the calendar. Pull the order form or
terms and write down four dates: term end, last day to give notice,
the form the notice must take (writing, to whom), and the price at
renewal. Then:

1. **Notice still open:** the Managing Director decides to give it;
   Operations prepares the notice and the export test first. Do not
   send notice before the export has been tested, because an
   exit you cannot use is not an exit.
2. **Notice missed:** assume the next term is owed. Ask the vendor in
   writing for a shorter or monthly term, a downgrade, or a
   cancellation at term end with the next term not charged; keep the
   reply. Done when the answer is on file. Meanwhile plan the move to
   finish before the next notice date, and diarise that date at 90
   days before it [judgment].
3. **Cheaper is not cheaper until:** the saving over the remaining term
   is set against the cost of migration hours, a period of paying for
   two tools, and any records lost in the move [judgment].

Buying needs the owner's yes; the Managing Director decides a cancellation (see
"Acting alone"). Operations never cancels, pays or deletes.

## A tool that holds records

A scheduler, task tool or approvals tool may hold the only copy of
what a client approved and when. Before any switch:

- Name the records: posts, approvals with the approver and time,
  comments, media, reports. Done when each has an owner and a
  retention rule (see the retention schedule).
- Test an export on one real client: the file opens, counts match the
  tool, approver names and timestamps survive, media is included, and
  it takes under a day [judgment]. If approvals do not export, take
  dated screenshots or a print to file of each approval before
  cancelling, and say so in the client's file.
- Keep the old tool read-only until the counts match. Delete only
  when the tool owner does it on the client's release or the retention
  date; Operations never deletes client data.
- Who owns the archive is a question for the client contract and the
  data agreement; read [UAE](../uae.md) first and pass what the
  client holds to the Account Manager.

## When the standard move is wrong

A cheap tool with no API or export becomes costly when the process
grows. A free tool with unclear data terms is not free. A sprawling
stack is not fixed by buying a suite; first remove the duplicates.

## Choosing

Four outcomes for a tool request: extend, buy, self-host open source,
decline [judgment]. Nothing is bought or hosted without the person
who holds the spend limit; a hosting or licence cost needs the owner.

- **More than half the job exists in a tool you hold**: Extend it. Why not the
  others: A second tool doubles the access list.
- **A job with no tool, an API, exit in a day**: Buy, after a two-week trial.
  Why not the others: Buying on a demo hides integration cost.
- **Many seats, a task or time tool, someone to patch a server**: Self-host
  open source after reading the licence. Why not the others: Unmaintained
  servers are a risk, not a saving.
- **No named owner, or no export**: Decline, name the nearest option. Why not
  the others: An unowned tool is shadow IT.

- Self-host fits a team with a patching owner and a backup that passed
  a restore. It does not fit a one-person operation: the hosted plan
  costs less than the owner's hours. Read the licence first: the
  open-source tool files list what each licence lets a paid agency do.
- Near alternative: a free hosted tier. Why not: free terms change and
  data terms are often unclear; check export and region.
- Trap: scoring only price. Score exit and data first; any 0 there
  stops the purchase.
