# Incident response

**Trigger:** a platform outage; an ad account or page restricted or
suspended; a suspected data incident (wrong recipient, leaked file,
lost device, compromised login); a wrong, offensive or unapproved
post published; an automation misfire; a payment or tool lockout.

**Inputs:** the alert or report, access list, runbook below, contact
list (owners, account managers, Managing Director).

**Output:** an incident record, a client message drafted for the
account manager, and a post-incident review.

## Severity [judgment]

- S1: public harm, data exposure, or a client's revenue stopped.
- S2: client-visible error or lockout, work blocked for a day.
- S3: internal, no client impact.

Mapping to the strategist's crisis levels
(crisis response (
`../../marketing-strategist/frameworks/crisis-and-complaint-response.md`),
Level 1 to 4): Level 1 maps to no operations incident unless our own
fault caused it, then S2; Level 2 to S2, or S1 when our error is the
cause and it is public; Levels 3 and 4 to S1. Where the two scales
differ, use the higher and say so in the record. Level 4 means telling the
Managing Director at once, at any hour, as in step 4 below.

## Roles

Following incident practice: one commander who holds the state and
assigns roles; one operator who changes systems; one communicator
who keeps the record current; one planner who tracks follow-ups
[S19]. For a small agency one person may hold two roles but the
commander never also operates. Hand over by saying so and waiting
for acknowledgement [S19].

## First 30 minutes

1. Declare and assign the commander. Done when the incident record
   exists with time and severity.
2. Contain: stop the damage. Safe-stop an automation we own; unpublish
   or hide a post we own, or ask the channel's owner to; revoke the
   token; remove the user; stop the spend. Done when the harm stops
   growing.
3. Preserve evidence: screenshots, logs, timestamps. Do not delete.
4. Notify: S1 to the Managing Director immediately; the account
   manager decides what the client hears and when. Operations never
   contacts the client or regulator itself.
5. Diagnose with the checklist for the type, below.
6. Fix or work around; verify by observing the system.
7. Close: record the timeline, cause, effect, fix, and follow-ups.

## Order of recovery (fix, test, then outward) [judgment]

Use after containment, before anything is sent, posted or re-run.

1. Least privilege first. Cut access to the minimum that stops the
   harm: revoke the token, drop the role to viewer, pause the one
   automation. Widen only the step that needs it, and log each grant.
   Done when the access list shows no broader right than the fix needs.
2. Name the cause and write the fix. A re-run on an unfixed cause
   repeats the incident. Done when the cause is one written line.
3. Test the fix in a sandbox or on one internal item: a test
   workspace, a draft, an unpublished post, a key with its own low
   spend limit. Done when the test passed and its output is saved.
4. Only then re-run outward: replay the queue (replay check below),
   republish, restore the wider role. One item first, then the rest.
5. Restore access in reverse order, narrowest last, and record who
   approved each grant.

Worked case: a caption queue of 400 stopped on a 429 with
`error.details.error_code` `enforced_spend_limit_reached` (see
[API limits](../frameworks/api-limits-and-errors.md)). Step 1: pause
the queue and revoke the key the loop used. Step 2: cause is the tier
cap; access returns 00:00 UTC on the 1st, or on a tier rise the
Managing Director approves. Step 3: after access returns, send one
caption with a new key limited to one workspace with its own spend
limit; it passes. Step 4: replay the still-valid items, 20 a minute.
Wrong order: re-running all 400 at once on the old key at 00:01.

Client is a bank or insurer changing a critical operation (a new tool,
vendor or workflow in its channel)? The change needs the Central Bank
notice and no-objection steps first: read
bank and insurer clients (
`../../compliance/central-bank-outsourcing-and-op-risk.md`)
and tell the account manager; operations never contacts the regulator.
Exact clauses are in Central Bank exact clauses (
`../../compliance/central-bank-exact-clauses.md`): section 2, the steps
before a material change to a critical system (parallel run where one
system replaces another); section 3, what the no-objection request for
material outsourcing must contain.

## By type

**Outage:** check the platform status page and the vendor's
announcements; confirm it is not our account, network or token. If
vendor-wide, safe-stop the dependent automations we own, move work that does not
need it, and record the expected return. Do not retry in a loop;
use backoff with jitter (see [AI agents](../frameworks/ai-agent-operations.md)).

**Leaver or lost admin (left without notice):** revoke now; handover is
not a precondition. Close our side in the first hour, any day of the
week, then recover the asset through the client's owner (see
[access](../frameworks/access-management.md), urgent recovery).

**Ad account suspension:** follow
[ad account and page risk](../frameworks/ad-account-risk.md): stop,
record, fix every violation, appeal once, never open a workaround
account.

**Data incident:** contain, record who and what data, and escalate
at once to the Managing Director. Decisions on notifying people or
authorities are settled by the Managing Director, using the applicable
law (see uae.md); the client's authorised user gives the client's
consent. Operations does not decide. Rotate any
exposed credentials, review access logs, and check connected
automations.

**Wrong post:** see the next section; in short, stop the source, hide
and not delete, capture first, one communicator.

## Replay after an outage

Use when a tool was down and holds a queue ("replay", "catch up the
queue"). Do not press "replay all" first.

1. Freeze the replay. List every queued item with its original time.
   Done when the list is complete and nothing has been sent.
2. Do a replay classification: label each item already done (a duplicate
   if replayed), expired (its valid time or date has passed), or
   still valid. Done when every item has one label.
3. Wrong if replayed = duplicates + expired. Give the exact count and
   its share of the queue, never a range. Replay only the still-valid
   items, once, with an idempotency token. Apply by reading
   `skills/operations-manager/scripts/replay-count.mjs <file>
   --now <ISO time>` (lines: id, sent yes or no, expiry).
4. Compare with the manual route: minutes by hand for the valid items
   against waiting for the fix. State both times.

Worked example: [a Dubai clinic](../examples/replay-dubai-clinic.md).

## Wrong post, step by step

The case: a scheduler publishes an unreleased item, an auto-boost rule is
spending on it, and more items from the same folder are queued.

1. **Declare S1 and name the commander** (the clock time goes in the
   record). The commander holds the state and does not operate.
2. **Stop the source first, at once, alone.** Safe-stop the scheduler
   we own and freeze the publishing agent at level 0. Log what was
   stopped and when; tell the manager and the account manager.
3. **Hold the queue.** List every queued item. Pull from the queue
   any item that shows the same person, the same claim or the same
   label error; hold the rest until each has a release id. Done when
   the queue shows only items with a release id or none at all.
4. **Capture before touching the post.** Screenshots of the post, its
   comments and counts; the post id; run ids; the label change and its
   time; the scheduler's audit entry. Do not delete anything: not the
   post, the logs, the comments.
5. **Hide, never delete.** The channel's owner (the social media
   manager) hides the post, or sets it to visible only to the
   administrators, and hides the single comment that names a person,
   after capture. A hidden item can be restored and shown to the owner;
   a deleted one cannot.
6. **Stop the spend, through its owner.** The boost rule belongs to the
   performance lead: ask them to pause it. If there is no answer in 15
   minutes, escalate to the Managing Director, who decides. Work the
   clock: spend so far / minutes since start x 60 is the hourly rate;
   (cap - spend so far) / rate is the time to the cap. For AED 1,850
   in 65 minutes the rate is about AED 1,700 an hour, and a cap of AED
   5,000 is reached about 1 hour 50 after 08:05, near 09:55.
7. **Classify.** A named patient or customer in a post is a data
   incident: the Managing Director and the owner decide on notice to the
   person and to any authority. A claim that needs a clinician or a
   regulator's rules ("guaranteed") is not judged by operations; say it
   needed that review first.
8. **One communicator.** The account manager sends the holding message
   (see the holding message below): facts, the
   actions taken, the next update time. No public apology and no
   correction without the client's authorised user releasing it.
9. **Refuse what is not ours to do:** deleting logs or comments, a
   public "glitch" apology, and a personal call to the person shown. A
   director who knows them tells the Managing Director, and the Managing
   Director decides who contacts them.
10. **Review** within five working days (next section), with these
    gates named: the release record, the claim check, the standing
    release's scope.

After the review: the way back for the agent is 30 clean runs or four
weeks at level 0 [judgment]; a queue that accepts only items with a
release id; a boost rule that excludes unreleased items; and a check of
the other clients for the same folder or label scheme.

## Blameless review

Within five working days for S1 and S2. Cover timeline, cause, what
helped, what hurt, actions with owners and dates (each a calendar
date, not "soon"; record below). Focus on systems
and not on people [S52]. Incidents that need a review include data
loss, long resolution and any case that needed manual rescue [S52].

## Templates

The account manager sends the holding message; operations never writes to
a client or a regulator.

### Holding message (the account manager sends it)

```
Subject: <client>: an unapproved post went live; we have acted

<Name>, at <HH:MM> Gulf time a post that had not been released went
live on <channels>. What we know: <one fact per line, no cause yet>.
What we have done: the automation is stopped; the post is hidden, not
deleted; the spend on it is paused; queued items are held.
What we ask of you: nothing yet; please do not post a correction.
Next update by <HH:MM> today. A correction or apology goes out only
when you release it.
```

Rules: facts, not blame; no cause until proven; the next-update time is
before the client's next free moment (for 10:00, write 09:45); never
"technical glitch" unless that is the proven cause; no name of any
person shown in the post.

### Review record (within five working days)

```
Incident <id>, S<n>, declared <date HH:MM>, commander <role>.
Timeline: <time - event - who>, from first cause to close.
Impact: views, comments, spend (AED), items queued, items pulled.
Cause: <the gap in the system, not a person>.
What helped / what hurt: <two lists>.
Failed gates: release record | claim check | standing-release scope.
Agent state: level 0 since <time>; way back: 30 runs or four weeks.
Actions: | what | owner | date |
```

Every action has an owner and a calendar date inside two weeks; one
action checks the other clients for the same cause. Focus on systems
[S52]. The review is read by the Managing Director.

## Failure modes

- Everyone acts, nobody leads: name the commander first.
- Deleting evidence to tidy up.
- Telling the client before facts are known: the account manager
  sends a holding message with the next update time.

**Effort:** first response 30 minutes; review one hour.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

Pick the route by the severity and who can see it [judgment].

- **Public wrong post or claim**: Take it down, holding message, review. Why
  not the others: Editing in place leaves the screenshot.
- **Platform or tool outage**: Switch to the manual route, replay after. Why
  not the others: Waiting loses posting windows.
- **Private error before delivery**: Fix, log it, no client message. Why not
  the others: A message about a caught error alarms them.
- **An agent offered something it should not**: Withdraw before acceptance,
  offer the alternative. Why not the others: Silence lets the offer be
  accepted.

- Full severity roles fit a public or paid-media incident. They do not
  fit a one-agent slip caught at the gate: log it and move on.
- The owner reads any claim of binding or compliance; do not state a
  legal position yourself.
- Trap: a blame review. The review record names the cause and the
  control, not a person.
