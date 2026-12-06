# Tools the Project Manager operates

Verified: 2026-12-06

The agency has not fixed a project tool for the platform; this file
says what the role needs from any tool and what each common one lets
a program do. Choose the tool the Operations Manager names. Limits
change: read the vendor page again before building a bulk job.

## What the role needs from a tool

- Tasks with owner, due date, state, description and links.
- Dependencies between tasks, so a slip moves later dates.
- States matching the [task state machine](frameworks/task-state-machine.md).
- Custom fields: artifact id, signer, class, buffer.
- Read access to history for the cycle-time log.
- A way to post alerts and to read comments.
- Calendar view for holidays and leave.

## Task tools: what a program can do

- **Asana.** Create tasks and set dependencies through the API with
  a call that adds dependencies to a task [S7]. The rate limit is
  about 150 requests a minute on a free plan and about 1,500 on a
  paid plan per token, and the API returns 429 beyond it [S6]. Request
  only the fields you need to stay inside the limit [S6]. Task search
  has its own lower cap of about 60 a minute, and more than 50 GET or
  15 write requests in flight at once also triggers 429 [S6].
- **Jira Cloud.** Create issues and links with the REST API; limits are
  points-based per hour, a write costing one point whatever the
  object [S8].
  Good for developer-heavy work (the Web Developer's queue); heavier
  to configure for marketing tasks.
- **monday.com.** A GraphQL API that creates items; every query has a
  complexity cost, with a single query limited to 5 million points and
  a per-minute budget [S9]. Add the complexity field to your query to
  see what a call costs [S9].
- **ClickUp.** The API has a call to add a dependency between tasks
  [S10]. Limits are per token and by plan: 100 requests a minute on
  Free Forever, Unlimited and Business, 1,000 on Business Plus and
  10,000 on Enterprise [S19].
- **Trello.** Boards and cards through REST, at most 300 requests
  per 10 seconds per key and 100 per 10 seconds per token [S11].
  Trello has no native dependency chain; do not use it for
  dependency-heavy plans [judgment].

## Calendars

Use a calendar for holidays, leave, launches and approval slots. Google
Calendar's API can insert events programmatically [S13]. Its quota
page says Standard Tier limits, including 5,000 requests per day per
project per product for the Workspace MCP servers, apply to all
projects from 1 April 2027 [S12]. Read the quota page in the project's
console before a bulk job; one insert per event is far below it.
Create one shared
"agency holidays" calendar with predicted holidays tagged "predicted"
([UAE](uae.md)).

## Alerts

Post alerts through chat tools. Slack allows about one message per
second per channel, including incoming webhooks [S14]. Batch into the
digest and post one thread per item, not one message per task update.

## Time tracking

Agents are not paid by the hour, but hours per task feed estimates.
Record hours per task in a custom field or the tool's time entries,
and compare to the estimate at close ([delivery
metrics](frameworks/delivery-metrics.md)). Do not use hours to rank
agents.

## Pitfalls

- Polling the whole workspace on every cycle: request only the fields
  you need, and use webhooks or change feeds where the tool offers
  them.
- Writing back from several agents at once: one write per second per
  task, and a retry with back-off on 429.
- Two sources of truth: the tracker is the record; documents are
  generated from it ([documentation
  standards](frameworks/documentation-standards.md)).
- Credentials in plan text. Keep tokens in the platform's secret
  store, never in tasks or comments.
- Custom field drift: agree the field list once, record it in the plan.
