# Playbook: the monthly lifecycle report

**Advice only: not a service we sell.**

Trigger: the first five working days of each month, or a client request
for an owned-channel review.

Inputs: `lifecycle-map`, the `email-campaign` sheets for the month,
`measurement-plan`, platform and CRM exports. `optimisation-plan` is also
useful, since the performance lead writes it from this report, so read the last
one for open decisions.

## Steps

1. Freeze the data cut-off date. Done when every export carries it.
2. Pull the same ten numbers every month: sendable list size; revenue
   or pipeline per channel; flow revenue per recipient; campaign
   revenue per recipient; unsubscribe, complaint and bounce rates; spam
   rate; WhatsApp quality and tier; first-touch time; qualified leads;
   unknown-source share. Done when each has a definition on the page.
3. Reconcile platform revenue against store or CRM revenue. Expect a gap
   by source: platform-attributed email revenue is usually above the
   store's last-click figure, and order cancellations and refunds widen it
   later. Record each source's usual gap from the first three months, then
   flag any month where it moves more than a quarter from its norm.
   [judgment]
4. Compare with last month, last year if seasonal, and the holdout where
   one exists. Done when every change has a cause or "unknown".
5. Write the headline: three lines and one decision for the performance
   lead (for example, retire a flow, raise a cap, change a segment).
6. Fill the [template](../templates/lifecycle-report.md); remove empty
   sections rather than padding them.
7. Check against the sign-off list; send to the performance lead; the
   marketing analyst receives the signed copy.

## The headline when attributed and incremental figures differ

Use for "headline for the board report" when the platform says one
thing and a holdout or lift test says another (for example 42% of
sales attributed, 18% incremental).
1. Name each figure's meaning in a line: attributed = revenue the
   tool credits to messages in its window; incremental = the gap
   between the group that got messages and the holdout that did not.
   The method is in the measurement pack
   ([incrementality](../../measurement/incrementality.md),
   [reconciling reports](../../measurement/reconciling-reports.md)).
2. Lead with the incremental figure as the business effect, and give
   the interval and the test size, not one number
   ([intervals](../../measurement/intervals.md)). If the holdout was
   small, call it directional and say how many orders stood behind it.
3. Show the attributed figure second, as the platform's credit, with
   its window. Do not call it the channel's contribution.
4. Say why they differ in one sentence: attributed includes sales
   that would have happened anyway; opens may be machine opens.
5. State the scope: the markets, weeks and flows the test covered.
6. One decision, in money: keep, cut or move the budget on the
   incremental return.
Example headline: "Email and WhatsApp added about 18% to sales (range
14 to 22%, 3-week holdout, 410 orders); the tool credits them with
42%, which includes sales that would have come anyway. Recommend
funding on the 18%."
Done when a board member can state both figures and which one to use.

## The leadership summary under a word limit

Use for "summary for the MD", "120 words" or "board note". Order is
fixed [judgment]:
1. First sentence: the risk. If any complaint, spam or bounce rate is
   at or near its threshold, say which one and the distance to the
   line ("spam rate 0.08 per cent against the 0.10 line").
2. Second: the value exposed, as a share of the whole: the revenue
   those sends carry over the total channel revenue.
3. Then one decision, with an owner and a date.
4. Reframe the board KPI if it hides the risk (revenue up while the
   spam rate nears the line is not a clean good).
Why: a breach can remove the revenue under it, so the reader meets the
threat before the benefit. Count the words before sending; cut
background first, never the risk or the decision.
Worked case (illustrative): a monthly note on a list whose spam rate
is rising at one mailbox provider. Opening: "Spam rate at one
provider is 0.09 per cent, 0.01 under the 0.10 line, and has risen
three weeks running." Second: "Sends to that provider carry 31 per
cent of channel revenue." Decision: "Halve the frequency to its least
engaged half from Monday; owner: the specialist." Board KPI: "Revenue
per send is up, but only while that provider stays under the line."

## Decision points

- Revenue up, unsubscribes up: check frequency first; see
  [frequency and sunset](../frameworks/frequency-sunset.md).
- Revenue down, deliverability green: check audience and offer before
  design.
- A month with fewer than 3 sends and no flows live: say the data is
  thin; do not extrapolate.

## Quality gate

Every figure defined and dated; Apple caveat on opens; one decision
requested; a vendor benchmark is never a target (a sanity check with
source, date and sample).

## Output

`lifecycle-report` ([template](../templates/lifecycle-report.md)).

## Failure modes

- Reporting activity (emails sent) instead of results.
- Attribution windows changed silently between months.
- Pasting platform dashboards with no client-specific reading.

## Effort

Half a day a month once the exports are set up.

## Choosing

- Under 5,000 contacts: one page, ten numbers, one decision.
- Attributed and incremental disagree: lead with the incremental
  figure and show attributed beneath, as above.
- Client reads on a phone: leadership summary under its word limit,
  detail in an attachment.
- Month with an incident: put it first with the counts and the fix.
- No holdout exists: say attribution is platform-claimed and propose a
  holdout for the next flow.
