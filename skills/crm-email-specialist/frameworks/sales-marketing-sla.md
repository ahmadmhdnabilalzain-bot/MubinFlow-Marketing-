# Framework: sales and marketing service agreement

Use when leads are disputed or slow to be called. A written agreement
beats opinions. The numbers come from the team's capacity, not from a
copied benchmark [S56]. Read the vendor assignment settings on
2026-12-14 [S15100][S17921][S17922]; menu names move, so re-read at build.

## Contents [S56]

1. A written lead definition per stage (marketing-qualified,
   sales-accepted) with the fit and score thresholds.
2. Marketing's commitment: leads per month and a minimum quality, by
   source.
3. Sales' first-response window (for example 5 minutes for high intent
   in working hours; 30 minutes otherwise) [judgment].
4. A disposition window: every lead is accepted, rejected or recycled
   within a stated period, with reason codes.
5. A monthly review of volume, response time, acceptance rate and
   win rate by source.

## Procedure

1. Draft from the sales process; agree with the sales owner and the
   client's owner (Arjun at Tharwa; Mariam at Daleel).
2. Put each rule in the CRM: auto-assign, timer, stale-lead alert.
3. Report adherence weekly: median first response, percentage within
   window, acceptance and rejection reasons.
4. Recycle rejected leads to nurture with the reason code as a filter.

## Assignment settings that carry the agreement (HubSpot, read today)

The workflow action "Rotate record to owner" assigns lead, deal and
ticket records [S15100]. Its options and limits:

- Distribution: load balanced (the user with the fewest open assigned
  records), round robin (rotating, sequential order), random.
- Pool: named users, or a team. A team pool counts only main team
  members with a paid sales or service seat (Professional or
  Enterprise) [S15100].
- Seats: users on core or view-only seats, or who have not accepted
  the invite, are greyed out; deactivated users are skipped.
- No eligible user means no owner is assigned: always set a fallback
  user, or the lead sits unowned and the response clock never starts.
- Changing the owners in the action after it is live resets the
  assignment counts; new records rotate evenly from then on.
- Only one object passes the action at a time, so a burst (an event
  import of 500 leads) queues and the first-response clock slips.
- "Assign to available users only" skips users set to Away [S15100].
- If the owner property syncs to Salesforce, the action can misfire:
  Salesforce may write the previous owner back [S15100].

Starting point: round robin for equal territories; load balanced when
deal sizes or handling times differ; random never, because it is not
auditable. Depart: territory or language rules first (Arabic-speaking
rep for an Arabic enquiry), then rotation inside the group.

## Assignment settings: Zoho CRM, read 2026-12-14 [S16204]

Setup > Automation > Assignment, one rule per module (Leads and eight
other modules). What carries the agreement:

- Scope: records from import, web form and API only. A lead typed in
  by hand is not routed: say so to the sales team, or manual leads
  sit unowned.
- Up to 25 criteria per rule entry; entries are reordered in the list
  view and run in that order, so the narrowest entry goes first.
- Several users chosen in one entry means round robin. A condition
  entry (country, product, source) sends to the named user instead.
- Availability check: online status, shift timing or both; the online
  status can lag by up to 5 minutes. A rep who is offline is skipped.
- Default user: takes the record when the chosen user is unavailable,
  deactivated or deleted. For an import it is whoever started it; for
  the API the owner of the token; for a web form the rule's creator.
  Name a real fallback owner, not the person who built the form.
- Unconfirmed users never receive ownership.
- A follow-up task can be created with the assignment: use it for the
  first-response clock.

Trap: the check lasts only as long as the fallback is a live, named
user. A deactivated rep's records drift to the default without a
sound; run the pool check monthly.

## Assignment settings: Salesforce, read 2026-12-14

The Help articles on lead assignment rules rendered empty, so screen
paths are [unverified]; the API and metadata pages were read
[S17921][S17922].

- An assignment rule is an ordered list of entries; each assigns to
  a user or a queue and tests a formula or criteria, not both.
  Entries run in order: narrowest first, a queue last as the
  fallback.
- A lead made by the API is routed only if the call carries the
  assignment-rule header: a rule ID, or `useDefaultRule` true, not
  both [S17921]. A form built on the API that omits it creates
  leads owned by the integration user. Test one lead per source.
- `IsUnreadByOwner` is true until the owner views or edits the lead
  [S17920]: use it for the first-touch alert, not for the clock.
- Nothing read here rotates owners; round robin is a flow with a
  counter or a queue [judgment]. Salesforce stays master for the
  owner field.

## Measuring first response honestly

- Clock starts at form submission (UTC stored; report in Gulf time,
  UTC+4, no daylight saving) and stops at the first human
  outbound reply or call, not an auto-reply.
- Report in working hours only, using the client's week (Monday to
  Friday for most UAE private firms; confirm per client).
  Out-of-hours leads are due at the next window opening [judgment].
- Report the median and the 90th percentile; the mean hides the
  weekend backlog.
- Split by source: a WhatsApp click-to-chat lead expects minutes; a
  white-paper download tolerates a day [judgment].

## When the standard move is wrong

A one-person firm needs no formal SLA: use the response rule and a
weekly 15-minute lead review. Where sales is the owner (referral led),
the agreement is the response rule plus feedback on source quality.

## Choosing

- Two or more reps, one inbound form: round robin plus a 5-minute
  window and a fallback owner. Not random: nobody can audit it.
- Reps with different loads (one on a site visit week): load balanced.
  Not round robin: it keeps feeding the busy rep.
- Marketing and sales blame each other for poor leads: add reason
  codes and a monthly source review first. Not a tighter response
  window: the dispute is about quality.
- Event or import burst: assign in batches by territory, then rotate.
  Not one rotation action for the whole import: it queues one at a
  time [S15100].
- Client has no sales team (owner answers the phone): a response rule
  and a WhatsApp alert, no SLA document.
- Salesforce is the master for owners: rotate in Salesforce and sync
  to the marketing tool. Not both: they overwrite each other.

## Quality gate

- Lead definition, window, picklist of reject reasons and the fallback
  owner are written and signed by the client's sales lead.
- First-response clock excludes auto-replies and is shown with the
  median and the 90th percentile.
- A test lead from each form reaches an owner inside the window.

## Failure modes

- Reject reasons free text; use a picklist.
- Marketing paid on lead count, sales judged on revenue: align on
  qualified leads.
- No fallback owner: leads unassigned, SLA breach invisible.
- An auto-reply counted as the first response: the report looks green
  while buyers wait.
- Zoho rule ignored because the lead was entered by hand [S16204].
- Seat lapses: a rep loses a paid seat and drops from the pool
  silently; check the pool monthly [S15100].
- Pausing an owner's records during leave without reassigning open
  leads: add a leave rule to the agreement.
