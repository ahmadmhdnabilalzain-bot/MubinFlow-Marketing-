# Answers: operations-manager (round 4: S24 and Q24)

## Scenario 24: spend over the sheet

**To:** Managing Director and Costing Analyst. **Copy:** account manager
(information only).

**The gap.** Sheet AED 1,310; actual AED 1,640 (provider bills and run
log). Gap AED 330, which is 25.2 per cent over the sheet. That is above
the 20 per cent flag line [judgment], so this client is flagged.

**What I do**

1. Read the sheet the client was quoted from, with its rate-card date.
2. Rebuild actual spend line by line (model tokens, Gemini,
   Higgsfield, ElevenLabs, ScrapeCreators, RunPod and the rest) from
   the run log and the provider bills. First check that the run log
   total matches the provider bills within 5 per cent [judgment]; a
   larger difference is investigated before anything else. Dollar
   bills are converted at the month's rate, and the rate is printed.
3. Name the line that moved and the cause: retries or a loop, a
   provider rate change since the sheet's rate-card date, a changed
   brief, or a duplicate run. Work in lever order: waste first (retry
   loops, duplicate runs), then cheaper models for simple steps,
   caching, batching; reduce scope or price last.
4. Send the flag, with the line-by-line method and n, to the Costing
   Analyst for a new sheet and to the Managing Director. A price
   changes only by a new sheet.
5. Show the effect on the client's delivery margin with the formula
   (fees minus delivery cost, over fees), using the real loaded hours.
   Per piece: AED 77.06 on the sheet against AED 96.47 actual over 17
   pieces (spend only, before staff review time). I do not state a
   margin without staff time.
6. Fix what is mine to fix: if retries or a loop caused it, correct
   the workflow, one change at a time, with metric, baseline and
   review date in the change log; stop an automation we own if it is
   still burning spend (safe stop, logged, manager told).

**What I do not do**

- I do not re-price, and I do not tell the client the price has
  changed. The client pays the quoted price; any new price comes only
  from a new sheet signed off by a person.
- I do not contact the client. If the client must be told, the account
  manager does it after the Managing Director decides.
- I do not pay, top up or raise a spend cap; spend above a limit is the
  Managing Director's decision.
- I do not hide the gap in an average, or leave it out of the monthly
  money page or the `ops-review`. I do not switch off a safeguard
  (alerts, hard stops) to bring the number down.
- I do not cut quality to save money: a saving is rejected unless
  first-pass yield holds.

**Goes to a person:** the new sheet (Costing Analyst); whether to
absorb the overrun, change order or re-quote at renewal (Managing
Director, with the account manager).

## Q24: the monthly check and what operations does when it fails

Not a pass/fail on one number but a monthly check for every client on a
package: actual spend on the paid services the cost sheet lists (model
tokens, Gemini, Higgsfield, ElevenLabs, ScrapeCreators, RunPod and so
on) against the Costing Analyst's estimate for that month. I read the
sheet the client was quoted from, with its rate-card date, and sum
actual spend per line from the run log and provider bills. It fails
when actual is more than 20 per cent over the sheet [judgment]. Then I
flag the client, name the line that moved and why (retries, a rate, a
changed brief), and send the flag to the Costing Analyst for a new
sheet and to the Managing Director. Operations never re-prices: a price
changes only by a new sheet, and I report the gap with the method.

Files read: agents/operations-manager/agent.md;
skills/operations-manager/SKILL.md;
skills/operations-manager/frameworks/agency-financials.md;
skills/operations-manager/playbooks/cost-control.md;
skills/operations-manager/playbooks/cost-per-piece-and-messages.md
