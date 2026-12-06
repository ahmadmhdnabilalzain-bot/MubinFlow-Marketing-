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

## By type

**Outage:** check the platform status page and the vendor's
announcements; confirm it is not our account, network or token. If
vendor-wide, safe-stop the dependent automations we own, move work that does not
need it, and record the expected return. Do not retry in a loop;
use backoff with jitter (see [AI agents](../frameworks/ai-agent-operations.md)).

**Ad account suspension:** follow
[ad account and page risk](../frameworks/ad-account-risk.md): stop,
record, fix every violation, appeal once, never open a workaround
account.

**Data incident:** contain, record who and what data, and escalate
at once to the Managing Director. Decisions on notifying people or
authorities belong to the Managing Director with counsel, using the
applicable law (see uae.md). Operations does not decide. Rotate any
exposed credentials, review access logs, and check connected
automations.

**Wrong post:** unpublish within minutes; check scheduled posts and
the queue for repeats; capture the post; the account manager decides
on a public correction; trace which gate failed (see
[quality system](quality-system.md)); freeze the publishing agent at
level 0 until reviewed.

## Blameless review

Within five working days for S1 and S2. Cover timeline, cause, what
helped, what hurt, actions with owners and dates. Focus on systems
and not on people [S52]. Incidents that need a review include data
loss, long resolution and any case that needed manual rescue [S52].

## Failure modes

- Everyone acts, nobody leads: name the commander first.
- Deleting evidence to tidy up.
- Telling the client before facts are known: the account manager
  sends a holding message with the next update time.

**Effort:** first response 30 minutes; review one hour.

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
