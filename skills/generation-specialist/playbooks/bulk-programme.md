# Playbook: a bulk programme (hundreds of assets)

Verified: 2026-12-11

## Trigger

An asset list of more than about 100 pictures and clips for one launch,
in waves, on a reserve, with a release path.

## Inputs

The asset list by type, the reserve, the weeks, the stakeholders' asks,
the architect's or client's approved sources, the host's live limits and
quotes (read at planning, never assumed).

## Choosing

- Proof wave first: any list over about 100 assets; measures usable
  share and review minutes before the rest.
- Waves with buffer: eight weeks with two spare; each wave has a count,
  a money line and what it proves.
- Stop rule: under nine first attempts in ten usable, run the audit.
Near alternative: run everything at once on day 1; not allowed, since
the host's live limits and the review hours decide the pace.

## Steps

1. Cross-check the count first. Add the list by type (480 + 120 + 12 + 36
   = 648) and compare with every number any stakeholder says (a 1,200
   headline, "800 background stills" inside a 480-still list). Ask which
   is true before the plan is signed; plan the sum of the list. Done when
   one count is signed.
2. Price the list: count x unit price [provisional]; first pass; add a 20
   per cent redo; add the 15 per cent hold; compare with the reserve and
   say the gap plainly. Never pad the plan to use the reserve.
3. Review time is the real cost. Pictures 1 minute, clips and aerials 3
   minutes each, with every person, label, price and view checked: 984
   minutes, 20 hours with the redo. Plan reviewer hours as a line.
4. Unused reserve is not spent. Tell the Creative Director what it could
   buy that matters more: a site photographer, a 3D model from the
   architect's files, reviewer time.
5. Waves by week with a buffer: eight weeks, two of them buffer; each
   wave has a count, a money line and what it proves. Week 1 is a proof
   wave: one room, a few stills, films, an aerial and walk-through clips,
   to measure usable share and review minutes.
6. The stop rule: below nine first attempts in ten usable, run the audit
   ([audit](audit-first-attempt.md)); 10 to 20 per cent redone is
   accepted in bulk.
7. Run the queue to the host's live limits, not full concurrency on day 1.
   Idempotency keys from plan, asset and attempt; a webhook over HTTPS
   answered inside ten seconds, signature checked on the raw body; files
   stored inside seven days ([queues and limits](queues-and-limits.md)).
8. Sample at least one in five; every person, label, price and view is
   checked. Automated checks may refuse, never accept.
9. Release: the client's authorised user releases. No automation posts
   to partner channels or any public channel.
10. No ladder of cheaper models for "background" assets; one asset, the
    model that fits.
11. Arabic and English sets share pictures; only text and voice differ.

## Decision points

- A stakeholder asks for something with no source (a finish no one
  specified): no source, no generation; ask the owner of the source and
  use a neutral angle meanwhile.
- A deadline moves: cut the wave scope, not the checks.

## Output

The programme table, the proof wave, the stop rule, the queue rules, the
sampling rule, the release path, the true total.

## Failure modes

- Planning from a headline number.
- Queuing all on day 1.
- No review time line.

## Effort

A day to plan; reviewer hours are the bulk of the work.
Example: [showroom programme](../examples/sidra-court-programme.md).

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Limits and queue: concurrency is set per account and per model; a request
  over it is still accepted and waits as queued. The waiting queue is a
  multiple of concurrency and each output of a batch counts alone; when full,
  a new request is refused with 429 and Retry-After, and nothing is created or
  charged. A 503 with code admission_control_unavailable is retryable
  [S16400].
- Errors: 400 fix the request; 401 stop; 403 balance; 404 not found for the
  account; 409 still running; 422 validation or key reuse; 423 model blocked;
  429 wait Retry-After; 500 and 503 retry with backoff and jitter. Poll from 2
  s up to 10 s with a total deadline; keep the X-Correlation-ID with the
  request_id [S16403].
- Idempotency-Key: 1 to 255 visible ASCII characters, a UUID is advised. Reuse
  it only with the same endpoint, body, webhook and Hf-Expires-After; array
  order and null fields count. A changed body is 422; do not mint a new key to
  get round that. A replay returns the first request_id and may say queued
  after the job finished: read status_url [S16402].
