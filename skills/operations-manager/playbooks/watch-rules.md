# Watch rules: what is watched, when it alerts, who is told

Verified: 2026-12-11

**Trigger:** a client starts, a vendor is added, a budget changes, an
alert is too loud or too quiet, or a day went wrong and nothing said
so.

**Inputs:** the client budgets, the vendor budgets, the queue bounds,
the connector grant dates, the tool inventory.

**Output:** a watch-rule table: one row per rule with what it
watches, the number that raises it, its severity, who is told, and
what that role does first.

## What this is built on

- The rules are the rules in `packages/watch` (`src/rules.ts`): eight
  defaults over six kinds of check. Rules are data; the table in this
  playbook is the plain-words copy that the Operations Manager reads
  and proposes changes to.
- The method follows Google's SRE chapter on monitoring: alert on
  what is broken for the user (the symptom) and list the cause only to
  help the fix; page only on what needs action now; every alert must be
  urgent, actionable and rare enough to be read [S87]. It works because
  a noisy alert is ignored, and an ignored alert hides the real one.

## The default rules

| Rule | Watches | Raises at | Level |
|---|---|---|---|
| wait-past-bound | oldest queued unit | waits past its bound | critical |
| failure-rate | runs, last hour | 5+ failed and 20 per cent | warn |
| client-budget-80 | a client's spend today | 80% of budget | warn |
| client-budget-100 | the same | 100% | critical |
| vendor-budget-80 | a provider's spend today | 80% of budget | warn |
| vendor-budget-100 | the same | 100% | critical |
| vendor-refusing | a provider refusing calls | while it refuses | warn |
| grant-lapse-7 | a connector grant | 7 days before expiry | warn |

A unit over a client's budget is held by the queue, not only
announced (`packages/queue/src/budget.ts`).

## Who is told

- **Critical** goes to the Operations Manager at once and, when it holds
  client work, to the account manager for that client. Money over a budget
  also goes to the Managing Director, who takes any extra spend to the owner.
- **Warn** goes to the Operations Manager's daily digest. It is read
  on the day and acted on inside one working day.
- A client is never told by operations: the account manager decides
  whether and how (see [client service levels](client-service-levels.md)).
- A cause is raised once. The same cause key is never raised twice;
  a failed send is retried up to three times and does not raise again.

## What a senior does, in order

1. **List what must not fail silently.** For each client: the queue,
   the spend, the connector grants. For the agency: each provider's
   balance and key. Done when each has a row or a stated reason for none.
2. **Write each rule as a sentence first.** "When X passes N, tell Y,
   who does Z." A rule with no Z is a log line, not an alert; drop it.
3. **Set the number from history, not hope.** Read the last month's
   spend and queue waits; set the warn line where a normal day never
   reaches it. Done when a quiet day in last month's data raises nothing.
4. **Run the day twice.** A hard day (a late queue, a refusing vendor,
   a lapsing key) must raise each cause once. A quiet day must raise
   nothing. Use `packages/watch` with a scripted notifier; both days are
   in its tests.
5. **Check the log is clean.** Logs hold ids and counts only; no client
   word, no secret. A field that names content is dropped by the log
   code, so a rule message never quotes a client's text.
6. **Change one rule at a time**, and say why in the change log. A rule
   that changes a limit or a release level goes to the Managing Director
   (agency money and policy) before it runs.
7. **Review monthly.** Count alerts raised, acted on and ignored. A rule
   with no action in two months is loosened or removed; a day that went
   wrong with no alert gets a new rule.

## Hard stop and who is woken

An alert that nobody reads is not a control. The two budget rules work
as a pair:

1. **70 per cent** (client-budget-80 in the table is the day's view; a
   monthly model budget uses 70): pages a named primary by app alert
   and email, with a secondary if there is no acknowledgement in 5
   minutes for a spend alert [S89]. A shared mailbox is a log, not a
   route.
2. **100 per cent** is a hard stop and a kill switch: the run halts by
   itself at the line, before the next call, with no one needed to
   press. Do not build a "hard stop" that only alerts.
3. **Per-run and per-agent daily caps** sit under the client cap, so one
   loop cannot spend a month.

For each rota, name the primary and secondary, how the alert reaches
them and the hours covered, and test the page each month. If the line is crossed
the owner of the notifier is told, and the same alert is not repeated by
hand.

## Decision points

- Alerts every day on one rule: the number is wrong or the cause is
  real and unfixed. Fix the cause first; widen the number last.
- Two rules fire for one cause: keep the one nearer the symptom.
- A send keeps failing: the notifier is the incident. Tell the person
  who runs the notifier; do not send the same alert by hand a third time.

## Limits

watch (23 tests), queue and runner pass on fakes. No live notifier has
watched a real day, and the agent has no tool to read alerts back, so it
works from the digest. State that when a day is reported.
