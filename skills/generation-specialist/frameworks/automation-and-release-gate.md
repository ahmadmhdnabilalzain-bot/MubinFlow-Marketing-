# Automation: what the role may automate, and the release gate

Verified: 2026-12-10

A senior builds a repeatable pipeline and knows where it stops. This agent
writes the pipeline as a specification; the host runs paid requests; a
person builds anything outside the host and releases anything public.

## What the role may automate, and what it may not

- May, alone: reading the plan; building the request body for each asset;
  ordering by `after`; polling or receiving the result; naming and storing
  the outputs; filling the log; drafting the accept-row sheet for the
  reviewer [judgment].
- May, inside a signed plan only: the paid submission itself, within each
  asset's estimate, when the host allows (SKILL.md, "Acting alone").
- Never automated: a likeness or voice of a real person; an asset marked
  high risk; a third attempt (none exists); moderation refusals (no loop that
  rewords until it passes); the release of anything public, paid or sent to real
  people; stripping or re-writing a provenance mark.

## The pipeline: plan, queue, accept, store, release

1. Plan: the signed `generation-plan` is the only input. A change to a
   model, a field or a total is a new plan version, signed again.
2. Price the batch before the first request: total the estimate of
   every asset in the run (attempts included), compare with the money
   reserved for the piece, then queue. Over the reserve: queue none,
   cut the batch or ask the Creative Director for the difference. A
   40-picture batch is priced as 40 estimates, not asked of the host
   one at a time.
   Queue: one request per asset, submitted in `after` order, in a
   pool no bigger than the account's concurrency, so the queue limit
   is never hit
   [S32][S33]. Every request carries an idempotency key built from the plan
   id, asset id and attempt number, so a retry makes no second charge
   [S16]. Rate-limited (429) requests wait `Retry-After` and resubmit with
   the same key [S32].
3. Receive: by polling the status address, or a webhook set at submit with
   `hf_webhook`. A webhook endpoint must be public HTTPS, answer within ten
   seconds and be verified: check the `webhook-signature` against the raw
   body, reject a `webhook-timestamp` more than five minutes old, and
   de-duplicate by `webhook-id` [S34][S35]. Terminal states: completed,
   failed, nsfw, canceled [S15].
4. Store: copy accepted outputs to the client's storage inside seven days,
   because the host deletes them after retention [S19]; keep the request id
   and the correlation id with the file.
5. Accept: the reviewer's rows are checked per asset; an automated check
   (size, ratio, duration, a still frame sampled) may refuse, never accept
   [judgment]. Only the Quality Reviewer accepts.
6. Release: the gate below.

## The release gate

Nothing leaves the pipeline to a public place, a paid placement or a real
person until all are true, each with a named person:

- accepted by the Quality Reviewer, row by row;
- consent ids on file for any face or voice; compliance cleared where the
  plan says (`compliance`);
- the disclosure line written and the credential check done;
- the Creative Director agent signed the plan, and the client approved
  the post.
The pipeline stops at "ready for release". A scheduler that publishes is
the client's own tool, not this agent's [judgment].

## Tools for building it, and how this agent uses them

- The host's own submission: the agent uses it directly. Nothing else is
  needed for a signed plan.
- n8n or a similar workflow tool: draws the same chain with a trigger,
  an HTTP step for the submit, a wait or webhook step, and a storage step
  [S41]. The agent writes the workflow as a numbered spec with each step's
  fields; the client's own account builds and runs it [S31].
- Remotion and FFmpeg: programmatic video (`video-production`,
  `programmatic-video.md`); the agent specifies, the render host runs.
- The Higgsfield API itself: the agent writes the request body (see
  [tools](../tools.md)); keys are held by the host's secrets, never in the
  plan [S21].
- ComfyUI's server API has a `/prompt` route that takes a workflow and
  returns a `prompt_id` [S38]; see [tools outside the route](
  tools-outside-the-route.md).

## Failure modes

- A retry loop with a fresh key each time (double spend).
- An unverified webhook endpoint accepting any caller.
- Auto-accept on a technical check.
- A pipeline that posts to the client's account.
- A plan edited in the queue.

## Worked example: Sahaab Skin Clinic, six pictures

Six accepted-style pictures, clinic holds. Pipeline spec: six requests, a
pool of two, keys `sahaab-p1-a1` to `sahaab-p6-a1`, webhook verified,
storage within seven days, a stop at "ready for release": the clinic's
Dr Reem and compliance clear every image first, and the regulator's
advertising approval is the client's (`compliance`, `healthcare`).

## Choosing

Pick how much to automate by the volume and the risk:

- Under about ten pieces, each unique: no pipeline; a plan and a
  checklist.
- A repeated format (many sizes or languages): a pipeline as a
  specification, with accept rows per asset and a release gate.
- Anything public: the gate, always; a person releases.
- Anything paid and unattended: no. Paid calls are confirmed per plan.
- Near alternative: schedule posts automatically. Wrong for this
  agent; the gate holds release.

## Decision rule

Automate the queue and the check, never the release or the spend.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Errors: 400 fix the request; 401 stop; 403 balance; 404 not found for the
  account; 409 still running; 422 validation or key reuse; 423 model blocked;
  429 wait Retry-After; 500 and 503 retry with backoff and jitter. Poll from 2
  s up to 10 s with a total deadline; keep the X-Correlation-ID with the
  request_id [S16403].
- Billing: only successful requests are charged; failed and nsfw are not, and
  a reserved amount is refunded. Cancel works only while every job is queued,
  and is refunded. Funds added to the balance expire one year later. Estimate
  with the same parameters first [S16401].
- Retention: files are kept seven days after the request ends; Hf-Expires-
  After (one hour or more) shortens it; DELETE removes a finished request's
  files and prompt at once, a running one returns 409; billing records stay
  [S16401]. Download what must last.
