# Playbook: from brief to hand-in, scheduling a client's month

Verified: 2026-12-14

## Trigger

A client on the content creation and scheduling service (16 or 30
pieces a month, LEDGER 4wn) has signed-off pieces and has connected
its accounts. The social media manager owns the plan and the grid;
this playbook is the Zernio side of it. Everything the agency posts
is released by the client first, or by 48 hours of silence (4ry).
Each piece is also queued as a story.

## Inputs

The signed-off pieces with caption per language, link, alt text and
sign-off record; the client's platforms; the month's grid (day, time,
platform, reason); the account list and the client's yes or no on
analytics; the workspace's account count (for cost).

## Steps

1. **Profile.** Create or find the client's profile with the agency
   client code as `externalId`. Done when the profile id is in the
   access record and no other client's account is in it
   ([account model](account-model.md)).
2. **Connect, posting and read-only numbers.** Send one link per
   platform with `scopes=posting,analytics` (`scopes=posting` if the
   client refuses the numbers), `welcome=true`, the agency brand and, on a
   computer, `handoff=true`. Done when each account shows active
   with `canPost` true and `account.connected` arrived
   ([connect flow](connect-flow.md),
   [scopes](scopes-and-access.md)).
3. **Cost check.** Run the plan through the checker with the
   workspace count. Done when the cost is under half the smaller
   package price (AED 2,500), or the costing analyst has the note and
   the managing director has settled it
   ([pricing](pricing-and-cost.md)).
4. **Build the plan JSON.** One row per platform entry: time,
   `customContent`, media with size and length, key. Done when
   `node skills/zernio/scripts/check-zernio-plan.mjs plan.json`
   prints no error.
5. **Upload media once.** Presign, put, keep the `publicUrl` with the
   piece's sign-off record ([media](media-and-uploads.md)). Done when
   each address opens.
6. **Draft check.** Create the first post as `isDraft: true` for each
   platform and read it back. Done when the preview matches the
   approved artwork and the client has seen the first draft.
7. **Client sees the month.** Send the grid: day, time (Gulf), platform,
   piece. A reminder goes at 24 hours; one free round of changes per
   piece (5ba). Done when the client released it, changed it, or 48
   hours passed with no reply, which counts as approval (4ry), except
   for a regulated client, who gives their own yes.
8. **Queue.** Create each post with `scheduledFor`, `timezone:
   "Asia/Dubai"`, an `Idempotency-Key` and per-entry captions
   ([posting](posting-request.md),
   [scheduling](scheduling-and-queues.md)). Done when every response
   is `201` (or `200` with "already exists"), `scheduledFor` read back
   equals the grid minus four hours in UTC, and TikTok entries passed
   a dry run.
9. **At each slot.** Open the live post within 30 minutes: media,
   caption, link, comments on. Done when the check passes; fix by
   edit. If the route cannot, send the client the files and the
   caption to post themselves, in the app and by e-mail, and log.
10. **Log.** Within one working day record the target status and
    address from the webhook or the post read, not only "accepted".
11. **Monthly check.** Posted against planned: planned, on time
    (within 15 minutes), late, failed, replaced. Done when the note
    holds the five counts, the reason for each miss and one change
    ([analytics](analytics.md)).

## Decision points

- A target `failed`: read `errorCategory`, then
  [errors](errors-and-retries.md). Retry once after the wait; then
  send the client the files and the caption to post themselves, in
  the app and by e-mail; log. Nobody of ours posts by hand.
- A TikTok post stays `uploading`: wait for `post.tiktok.url_resolved`;
  do not retry; open the live profile after 48 hours.
- An account disconnects: client reconnects; posts cancelled meanwhile
  are rescheduled by the agency and logged; tell the client what was
  missed.
- The client's file fails the check: send back with reason and date;
  never post an unchecked file.
- A comment, message or boost request: not part of this service.
  Replies and boosts belong to the ads management service (4uo); see
  [comments](comments-api.md) for how that service reads them.

## Choosing

- Queue or explicit times: explicit `scheduledFor` for dated, approved
  pieces (the usual month); a queue only for evergreen pieces with no
  date or price in the copy ([scheduling](scheduling-and-queues.md)).
- One caption or a caption per platform: per platform when a limit
  differs or a link must move ([captions](captions-and-first-comment.md)).
- Draft the whole month or the first post: the first post per
  platform as a draft; the rest created once the client has seen it.
- Webhook or poll for the log: webhooks per target, with the daily
  reconciliation ([webhooks](webhooks.md)).
- Read-only numbers: asked at the first connect, for the period
  report; added later only by a new connect. Best hours need 40
  posts anyway ([analytics](analytics.md)).
- Not suited: a client who wants replies, boosts or stickers handled;
  those are other services or the app.

## Safe-stop

News breaks (see the crisis playbook): list scheduled posts for the
client; move them to draft; confirm by listing; resume only after the
managing director's go. Never delete a published post's record.

## Quality gate

- The checker prints no error; warnings are explained in the note.
- Access is posting and read-only numbers, nothing more; the first
  draft was seen.
- Every slot has day, time in Gulf Standard Time, platform, reason and
  source date.
- Every post has a key, a signed-off record and its media address.
- The cost check is on file.

## Output

The month's grid (day, time, platform, piece, reason), the publishing
log rows, and the monthly note. Output format: the social media
manager's publishing log and grid templates.

## Failure modes

- A time with no zone, posting four hours late.
- Connecting full access "to be safe".
- A post recreated after a timeout with no key.
- A first comment promised on a posting-only account.
- Claiming the post is live from the create response.

## Effort

About two hours to set up a month for five platforms, then ten
minutes a post at the slot.
