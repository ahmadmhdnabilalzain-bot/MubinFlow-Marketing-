# CRM bulk loads, list-triggered flows, windows and opt-in states

Verified: 2026-12-14 against the vendor pages in [sources](../sources.md)
(S31212 to S31221). Vendor limits change: read the page again on the day
you write a spec, and write the date in the spec.

Use with [tools](../tools.md) (platform settings),
[Klaviyo and Mailchimp](platform-klaviyo-mailchimp.md),
[flow timing](flow-timing.md) and
[CRM set-up](../playbooks/crm-setup-clean.md).

## Rules first

1. Before any import into a list, pause every flow triggered by that
   list. A list-triggered flow fires for each profile that newly joins
   the list, and an import is a join [S31215][S31214].
2. After a Klaviyo CSV import wait for it to end (it can take up to a
   couple of hours) and then a few more hours before switching list
   flows back on [S31214]. Check the import history page for skipped
   rows first.
3. A manual add does not re-enter a profile into a list or segment
   flow; only a change of membership does. Never use a manual add to
   "restart" a welcome flow [S31215].
4. Upsert on a stable key. In HubSpot, `idProperty` is `email` or a
   custom unique-identifier property; a partial upsert is not supported
   when `email` is the key, so use a custom unique property (an
   internal customer id) when you send some fields only [S31212].
5. Size every batch to the vendor's cap and count the last, short
   batch as a full call (see "Batch sizes and cost").
6. A double opt-in contact is added as `pending`, never `subscribed`;
   it becomes subscribed only after the confirmation click [S31220].
7. Normalise addresses before matching: trim, lower-case, and remove
   dots from the local part only for `gmail.com` (see below).

## Batch sizes and cost

- HubSpot: batch calls take at most 100 records; upsert is
  `POST /crm/v3/objects/contacts/batch/upsert` [S31212].
- Klaviyo: bulk profile import takes up to 10,000 profiles a request,
  a 5 MB payload and 100 KB a profile; burst 10 a second, steady 150
  a minute [S31213].
- Zoho CRM: insert, update or upsert cost 1 credit for every 10
  records; tag add or remove 1 per 50; mass delete 1 per 100; bulk
  write initialise 500 [S31218].
- Mailchimp: the add-member call takes one member; status values are
  subscribed, unsubscribed, cleaned, pending, transactional [S31220].

- A short last page: HubSpot counts the call, not the records, against
  its rate limits (see tools) [judgment], so 1,001 records at 100 a batch is 11
  calls, the last holding one record. Zoho prices per 10 records: a
  last page of 3 records is read as 1 credit, because the page prices
  "every 10 records" and does not state rounding [unverified]. Plan the
  credit budget with the rounded-up figure.
- Worked case: 12,305 contacts into Zoho in pages of 100: 124 calls,
  123 full (10 credits each, 1,230) and a last page of 5 records. A
  straight division gives 0.5 credit for it; counted per page it is 1,
  so the job costs 1,231 credits [S31218][judgment].
- Klaviyo's 10,000-profile request is the ceiling, not the target:
  send smaller files you can re-run, and split on the 5 MB payload.

## List-triggered flows, imports and manual adds (Klaviyo) [S31215]

- A list-triggered flow starts when a profile newly joins the list: a
  signup form, an import, an integration add. It never starts for
  profiles already in the list.
- Defaults for new flows: list and segment triggers are "No re-entry";
  metric triggers allow re-entry; date-property triggers allow re-entry.
- The page lists these as paths that do not trigger a flow again:
  manual edits to a segment's rules, manually adding profiles to a list
  or segment, merging profiles or lists, repeated subscription or event
  activity while already in, and integrations that add profiles without
  triggering flows.
- "Add past profiles" is separate from joining: it queues eligible past
  profiles but does not make them newly qualify. Use it once on a new
  flow.
- Imports: uploads do not send a double opt-in email, so an import of
  contacts without consent is a consent fault, not a flow trigger
  fault [S31214]. Do not backdate consent timestamps when you
  resubscribe profiles; they may be skipped [S31214].

## Wait steps and delay types

- Klaviyo: a recipient is scheduled for one step at a time. A delay
  before the first step holds the person in Waiting. Consecutive action
  steps with no delay run together; put delays between messages. A
  changed delay applies to people who have not yet reached it; those
  already waiting keep their time. A delay "until a day of the week"
  hides the expected days for later steps [S31216].
- HubSpot delay actions: set amount of time, a calendar date, a date
  property, an event, a day of the week, a time of day [S31222]. A
  delay until a day, for example Tuesday, is the way to pin a send day.

## A send carried past a blocked weekday window (HubSpot) [S31217]

"Run actions at specific times only" uses the account time zone.

- A record reaches an action outside the allowed days and hours: the
  action moves to the earliest available time on the next available day.
- Outside the allowed days but inside the hours: it moves to the same
  time on the next available day.
- Moved actions run inside a 15-minute window (9:00 becomes 9:00 to
  9:15) so the workflow is not overloaded.
- Delays and if/then branches are not moved; the action after them is.
  Example in the page: actions allowed Monday to Thursday 9:00 to 17:00;
  a deal enters a 2-day delay on Thursday and leaves it on Saturday; the
  next action runs on Monday between 9:00 and 9:15.
- "Don't run actions on specific dates" pauses on those dates and moves
  the action to the next available day, with the weekday rules still
  applied; records still enrol and enter delays on paused days.
- Consequence for a UAE client: a promotion promised for a date may run
  one or more days late. Set the weekday rule to the client's working
  days, put the offer's end date in the message, and check Friday and
  holiday gaps against [UAE](../uae.md) [judgment].

## Address normalisation

- Gmail ignores dots in the local part: `johnsmith@gmail.com` and
  `john.smith@gmail.com` are one mailbox. The rule is for personal
  Gmail addresses only; on a company domain hosted at Google, or on
  school accounts, dots do change the address [S31219].
- So for matching and de-duplication, strip dots from the local part
  only when the domain is `gmail.com`. Keep the address as the person
  typed it for sending; match on the normalised key.
- For every other domain trim spaces and lower-case the domain; do not
  alter the local part, which is case-sensitive in principle and dotted
  on purpose by many companies.

## Double opt-in and the pending state

- Mailchimp double opt-in works through its signup forms. A contact
  submits the form, gets a confirmation email or text, clicks the link,
  and only then is added as subscribed [S31221].
- For a form built elsewhere or the API, add the contact with status
  `pending`, so Mailchimp sends the confirmation [S31220][judgment].
  A `pending` contact is not a recipient: exclude it from every send
  and every count of "subscribers" until it flips.
- Report the pending rate: contacts pending beyond seven days are a
  confirmation-email fault or an uninterested signup; do not
  subscribe them by hand [judgment].
