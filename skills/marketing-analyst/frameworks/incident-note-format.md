Verified: 2026-12-11.

# Framework: incident note format (hourly)

Client: <name>. Issue number: <n>. Time of note (GST): <HH:MM>.
Window compared: <hours today> against <same hours, same weekday>.

## Anchor (order system)
| Hour block | Orders | Average order (AED) | Revenue (AED) | Code share |
|---|---|---|---|---|
| Baseline | <n> | <AED> | <AED> | <%> |
| Now | <n> | <AED> | <AED> | <%> |
Demand read: held | up | down, with the order change in %.

## Sources against the anchor
| Source | Before | After | Change | Class of fault |
|---|---|---|---|---|
Classes: tag or consent change | duplicate events | delay | real.
Break time: <HH:MM>. Nearest change: <release, consent, tag>.

## Real loss in AED
Per hour: <AED>. How worked: <orders x average order>. Not known:
<margin on the code, who is asked>.

## Repair list
| Fix | Owner | Prepared by | Time |
|---|---|---|---|
The client's authorised user makes tag and consent changes.

## Held decisions
No budget move on platform numbers. The channel owner decides on
order-based figures.

## Next check
<HH:MM>, then hourly. To: Account Manager, Performance Lead.
No personal data in this note.

## How to fill it (method, read 2026-12-14)
The note is the live form of a postmortem. Google's engineering book
defines a postmortem as a written record of the incident, its impact,
the actions taken, the root causes and the follow-up actions; asks for
criteria set before an incident for when one is written; asks that it
be blameless, naming contributing causes and not people; and has the
review ask whether the impact assessment is complete and the root cause
deep enough [S14128]. Applied to an hourly tracking or sales incident:
1. **Anchor first.** Write the order-system block before any platform
   figure; the anchor says whether demand held.
2. **Class the fault** with the fixed list; if two classes fit, write
   both and the test that would separate them.
3. **Size the loss** as orders times average order, per hour, with the
   "not known" line for margin; never a guess dressed as a figure.
4. **Name the nearest change** and its time; correlation, not cause,
   until the repair test says otherwise.
5. **Repairs have owners and a prepared-by role**; the client's
   authorised user makes tag and consent changes.
6. **Close with a short follow-up**: root cause once found, the check
   that would have caught it, the rule changed ([anomaly alerts](
   ../playbooks/anomaly-alerts.md)).

## Decision rules
1. Write a note when spend at risk, outcomes down, or a tracking event
   at zero crosses the alert rule; set the criteria in the plan.
2. A note every hour until the class is confirmed, then every four.
3. Blameless wording: "the tag stopped firing at 14:10 after release
   R12", never "the developer broke it".
4. No budget moves on platform numbers during the incident.
5. No personal data in the note.

## Traps
- Leading with the platform drop and missing that orders held.
- Reporting a "loss" that is a delayed or deduplicated figure.
- A repair list with no owner or time.
- Closing the note when the numbers recover, with no root cause.
- Sending the note on before the client's own release step.

## Choosing
- Hourly note: fits an active fault with money at risk; a daily note
  fits a slow fault.
- Full postmortem after: fits any incident above the criteria; a log
  line fits a small one.
- Anchor on orders: fits a store or booking system; a lead client
  anchors on CRM leads and says so.
Choose the cadence by the money at risk per hour and the certainty of
the class.

Sources: [S14128].
