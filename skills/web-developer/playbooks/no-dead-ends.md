# Playbook: no dead ends

Verified: 2026-12-11

**Trigger**: any step of a paid site job fails, stalls or waits on
someone. The rule: there is no "we cannot deliver". Every step has a
second route, a blocked task goes up the chart the same day, and a
paid job stays open until it is delivered. No agent closes a paid job
as undeliverable; only the managing director decides a stuck job.
**Inputs**: `service-plan`, `site-spec`, the task log.
**Output**: a second route written beside every step, an `escalation`
when one is used, and an at-risk flag before the date.

## Steps

1. **Write the second route when you write the plan.** For each step in
   `site-spec` add one line: if this fails, we do this. Done when no
   step has a blank. The table below is the start.
2. **Try the second route at once**, not after a long wait. Log the
   cause of the first failure in the task log.
3. **Escalate the same day** when the second route also stops: send an
   `escalation` to the operations-manager with what failed, what was
   tried, what is needed and by when. The managing director, not the
   agent, decides what happens to a stuck job.
4. **Chase a missing client input** with the account manager: a dated
   reminder each working day, with a default that will be used if the
   client does not answer by the date stated. Never idle.
5. **Flag risk early.** When a step will pass its date, flag the job at
   risk on the day you know, with the new date and the cause.
6. **Never close the job.** It stays open until delivered. A scope
   change goes through a change order.

## Second routes by failure

- **Client has not given host access**: build and deliver on our
  staging with a full hand-over pack and a call to add the records
  together; the job stays open until go-live.
- **Registrar offers no scoped access**: the client adds our record
  list while we watch, then we test.
- **Payment gateway application delayed**: ship the site with
  WhatsApp or bank-transfer ordering and a second gateway
  (Stripe checkout) ready; add the first gateway on approval.
- **3D model fails the model check or a render comes back weak**: fix
  the named cause and re-run the free checks; use the poster and
  video-loop fallback for launch; the scene follows on the same job.
  A second paid attempt needs a named cause and fix.
- **WebGL fails on a visitor's device**: the ladder in
  [fallbacks](../frameworks/scene-fallbacks-and-rtl.md).
- **A media maker is late or fails**: the next maker on the route
  table; the media sheet names the fallback per row.
- **Shopify app or API limit blocks a feature**: the nearest theme or
  link-based route, with the client told in plain words.
- **Arabic review not ready**: the automated Arabic checks
  (run `skills/arabic-editor/scripts/text-hygiene.mjs`
  and `dialect-markers.mjs`; steps in
  `skills/arabic-editor/playbooks/run-the-arabic-gate.md`)
  run before
  launch (`packages/arabic-check`, `packages/reader-panel`); use the
  English line until all pass. A line that fails twice is refused.
- **Pre-launch check fails**: fix and re-run; go-live waits; never
  launch with a failed check.
- **Our own tool or model is down**: the other route in the route
  table; escalate if both are down.

## What never goes wrong this way

- Weak work is not shipped to hit a date; the date moves, the client
  hears early, the managing director knows.
- A refund or cancellation is not offered by an agent: terms belong to the
  account-manager, and the managing-director agent settles any change.
- A stuck job is not left silent for a night.

## Failure modes

- Writing "blocked" in the log and waiting. Catch: step 3, same day.
- A second route that is the same route again. Catch: it must use a
  different maker, tool or path.
- Telling the client "we cannot". Catch: say what we do instead and by
  when.

## Choosing

- **Second route, or wait**: act on the second route at once whenever
  it uses a different maker, tool or path; wait only when the first
  route will clear within the same working day and the client has been
  told.
- **Ship with a fallback, or move the date**: ship with the fallback when
  the launch value stays (poster instead of a scene); move the date
  when the fallback would remove the reason for the job. Tell the
  client the day you know.
- **Escalate to the operations-manager, or to the managing-director
  agent**: a stuck step goes to the operations-manager the same day;
  a change in scope, price or terms goes to the managing-director
  agent, who settles it. A decline always names an alternative.
- **Chase the client, or use the default**: dated reminders each
  working day, then the default stated in the first reminder.
- **Trap**: a second route that is the same route. It must change the
  maker, tool or path.
