# The parts become one product

ROLE: WORKER

Four parts, one worker each, file sets apart; your kickoff message
names your part and branch. Time limit 240 minutes.
`docs/briefs/p-common.md` binds you (how you work, no live call,
keys only through the Secrets port, checks, rules, report). Report
to the lead (the session named in your kickoff message).

| Part | What | Branch |
|---|---|---|
| H | one production host that joins every part | `claude/p6-host` |
| T | the agents' tools for the newer parts | `claude/p6-tools` |
| A | the application on the production host | `claude/p6-app` |
| E | the whole road, end to end, with no model | `claude/p6-road` |

H starts first. T starts with it. A and E start when the lead says
H is merged; until then they read.

Read first, all parts: `docs/briefs/p-common.md` and what it
names; `HANDOVER.md` ("Read this block first": what was merged on
2026-12-07 and what each unit said the host must supply);
`docs/plan/phases.md`; the README of every package under
`packages/` (each ends with what a host must give it);
`packages/pilot/src/host.ts` (the one place that joins parts
today, for a run from a folder); `packages/worker-service/`;
`packages/queue/` with its PROOF.md; `packages/watch/`;
`packages/signup/`; `apps/web/src/server/` (`host.ts`,
`host-file.ts`, `health-source.ts`, `signup-world.ts`).

## Why

Tonight some forty units were built apart and merged: connectors
for nine channels, records, a queue, daily figures, alarms, a
dashboard, sign-up and payment, the making and finishing of media.
Each proved itself on scripted parts and each left a line saying
"the host must supply". Nothing yet runs them together. A product
is the join.

## Goal

One composition, started by one command with one configuration,
runs the whole product on PostgreSQL and an object store: the
application, the worker service on the queue, every connector
behind the connector port by platform, every ledger durable, the
figures read daily, alarms and alerts raised, payments taken,
media made and finished; and a single scripted proof walks one
client from sign-up to the first month's figures on it.

## Decisions already made, part H (`packages/host-prod`)

1. **One function builds the host** from a configuration that is
   data (database address, object store, which connectors and
   vendors are switched on, the names of their secrets, limits and
   budgets, the notifier): the PostgreSQL store with the queue's
   and isolation's migrations applied in order, the Secrets vault
   sealed at start from the environment's named variables, the
   connector port as a registry by platform (Meta, TikTok,
   YouTube, Google Business Profile, LinkedIn, Snapchat, X; email
   and WhatsApp behind their own ports), each given the
   store-backed ledger with an atomic claim (generalise the Meta
   one: one ledger service for every connector), the delivery
   profiles' checker as every connector's `check`, the files port,
   the public figures route, the media adapters behind the route
   table, the finishing engines by data, the brand kit, the health
   port over the queue's tables and the cost records, a durable
   alert book, the payment port (Stripe when its secrets open,
   scripted otherwise), the runner's session (metered when its key
   is stored).
2. **A part that is switched off or has no secret answers "not
   connected" by name** everywhere it is used; the host's own
   report lists every part as on, off or not connected, and the
   operator's health screen shows that report.
3. **The worker service runs on the queue**: every agent run, due
   action, daily read, post read, alarm pass, alert pass, renewal
   of a connector's grant and payment call-back is a unit; the
   vendor limits and budgets of the queue bind them; the table of
   kinds, priorities and caps is data.
4. **Start and stop**: one command each for the application, the
   workers and the migrations; a compose file for local use with
   PostgreSQL and an object store; a health address for each
   process. Nothing is deployed anywhere by this unit.
5. **Proof**: the host builds on an in-process PostgreSQL with
   every part scripted; the report lists every part; each
   connector acts once across two worker processes; a unit that
   passes a vendor limit is put back; a client cannot read
   another's rows or files through any port.

## Decisions already made, part T

One tool each, through the tool host, with contract input,
protocol text, counts, agent files and packs' `tools.md`:
`brand_kit` (graphic designer: builds the kit from a signed
identity decision; refusals as the package gives them),
`message_send` (CRM and email specialist: an email or WhatsApp
campaign from a signed plan, consent checked, through the ports;
the release rules for sends bind it), `ad_build` (PPC specialist:
a paid campaign from a signed paid-media plan, made paused; the
release rules for spend bind switching on), `reply_send` and
`comment_moderate` (community manager: within the client's reply
rules; outside them a person releases), `hour_to_post` (social
media manager: the computed hour with its route). Each refuses
other callers, acts once, and is walked in a scripted test.

## Decisions already made, part A

The application runs on the production host by configuration:
sign-in through the real provider's adapter behind the Identity
port (the provider's pages read today; where they do not show a
request, it stays scripted and says so), the client's set-up
links accounts through each connector's sign-in, the questions
for the client are a screen the client answers (answers arrive as
intake), a returned piece shows its new version, the plan and
tiers show priced lines, orders and invoices are the client's
own. Every page in English and Arabic, phone first. Browser tests
on the scripted host for each journey; pictures looked at by you.

## Decisions already made, part E

One test, no model, on the production host with scripted agents
and vendors: a client signs up, pays, links two platforms, is
studied, chooses a tier, a month's calendar is made, a picture
and a film are made and finished, the client approves one,
returns one with a comment and is silent on one, pieces publish
at their hours, figures are read for thirty days, a post is
judged behind, an alarm is answered, the learning note changes
the next calendar, the month is invoiced. It asserts the state
after each step and writes a one-page account of the road with
every step's records. Where a step cannot be walked because two
parts do not fit, say exactly which two and what each expects.

## Out of scope

Deployment; live calls; `HANDOVER.md`, `LEDGER.md`.
