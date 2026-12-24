# Playbook: buy a launch by cost per sale

Verified: 2026-12-14 (learning guides re-read [S18201], [S18213]; the
funnel method is the agency's own judgment)

**Trigger.** A car, school, clinic or other high-ticket launch
where a lead becomes a sale only after a call, a visit and a signature,
and the client names a sales goal and an envelope.
**Inputs.** The client's last launch by channel (cost per lead, share
that qualify, qualified to visit, visit to reservation, reservation to
signed), contribution per sale, envelope, committed creation spend,
sales team size, visit capacity, the approval date.
**Output.** The channel lines, weekly phasing, reserve with release
rules and stop-loss of `budget-allocation`, and the one-page note the
Account Manager takes to the client.

## Why not cost per lead

Cost per lead ranks channels by what is cheap to produce. Sales are
made further down, and a cheap lead is cheap because less intent sits
behind it. Rank every line by cost per sale, and watch each line by
cost per qualified visit, the nearest step to the sale that arrives
inside the reporting week.

## Steps

1. **Chain the rates.** Cost per sale = cost per lead / (qualify x
   visit x reserve x signed). Show it per channel. Done when each line
   carries its four rates and a source ("last launch", "assumption").
2. **Haircut where the product changed.** A higher price lowers the
   reserve rate. With no data, cut it by a quarter as the low case and
   keep the old rate as base; say "no data" in the note [judgment].
   Divide cost per sale by 0.75 for the low case.
3. **Set the ceiling.** Break-even is the contribution per sale. The
   allowable cost per sale is break-even over 1.5 while the rates come
   from another project, 1.2 when they come from this one
   ([unit economics](../frameworks/unit-economics.md)). A line whose
   low case is above allowable is not bought, however cheap its lead.
4. **Apply the caps.** Each channel absorbs only so much at its cost;
   beyond the cap the cost per lead rises (35 per cent in the example
   below). Buy in order of cost per sale to each cap, then price the
   next dirham at the raised cost, not the average.
5. **Size the sales that need the money.** Buy to the goal in the low
   case, no further. Money above that is a reserve, not an
   allocation, and is written as one.
6. **Check the sales side before the media.** Count the weeks the
   centre can still close a sale: first visit day (the day adverts
   go live, once the approval is on record, plus the days a lead takes
   to book) to the last useful visit day, which is the goal day
   minus reservation-to-signed days. Weeks open = (last day - first
   day) / 7, rounded down. Capacity = visits a week x weeks open;
   most sales = capacity / visits per sale. If that is below the
   goal, capacity is the first decision for the client, before more
   money. Method: write the dates, then the sum. Check first reply
   time: leads answered in 5 minutes qualify at a multiple of the rest
   in the client's own data; that rate is a bigger lever than any
   channel switch and has a named owner (the sales director), a target
   and a date.
7. **Cut the calendar at the sales cycle.** Cycle = median lead to
   reservation + median reservation to signed. Last useful lead day =
   goal day - cycle. A lead that needs 21 + 14 = 35 days, in a 12-week
   (84-day) goal, must arrive by day 84 - 35 = 49, the end of week 7.
   Later media is labelled the next phase and funded from the next
   period. A median means half the leads take longer: treat week 7
   as the edge, not the safe point.
8. **Phase and release by read.** Cap weeks 1 and 2 at about a quarter
   of the capture money. After a read of cost per qualified visit,
   step up to 20 per cent. Hold the rest as a reserve with release
   rules that name the date, the metric, the threshold and who
   releases ([allocation and pacing](../frameworks/allocation-and-pacing.md)).
9. **Fix the gates.** No spend on the places before the permit or
   approval reference is on record; write it as a launch-gate line
   ([launch gate](launch-readiness-gate.md)) and phase week 1 around
   the date it is expected.
10. **Refuse what the media cannot control.** A guaranteed sales
    number is refused; give low, base and high as a range
    ([forecasting](../frameworks/forecasting-ranges.md)). A package of
    "guaranteed leads" is refused: we take no pay-per-result deal and
    state no price; a vendor's pay-per-visit offer is the client's to
    decide. De-duplicate against the agents' leads by phone number and
    cost the net-new lead only.

## Choosing

- Under about 50 results a week on a line: read it on cost per
  qualified visit, since Meta's own guide is about 50 results a week
  after an edit [S18201] and TikTok's is about 25 results or 7 days
  [S18213].
- A line with a physical launch date: front-load search and retargeting.
- A line that cannot reach the guide in its window: a labelled test with
  an end date and a stop-loss.

## Stop-loss per line

Convert the allowable cost per sale to an allowable cost per qualified
visit: allowable x (reserve x signed) of the low case. Stop-loss: the
line stays above that cost after a set number of qualified visits (40
is a start) at a read date; the performance lead cuts it to a floor and the
reversal condition is two reads below the line.

## Worked example

[Marjan Academy](../examples/marjan-heights-funnel-read.md): a made-up
school, with its own rates, shows every step to the reserve.

## Failure modes

- Judging the launch on the week-1 lead count.
- Spending to the cap of a cheap lead source because it fills the
  envelope.
- Treating a sales team's 47-minute reply time as a given.
- A reserve spent in week 2 because the envelope "has to be used".
- Signing a guarantee because the client asked for one.

## Effort

Three hours for the model; one more for the note.
