# The 30 app test failures traced on claude/w-intake-browser

Traced on 2026-12-26; head c261adc3b6. All 30 were still failing when
this was written: none of the cures below is committed. Each cure was
tried in a scratch copy, except the six stale expectations marked
"read", which rest on the commit named. Nobody has taken them up.

Before any of them: `payNeed` is now `payNeed(client, order)`.

## Causes and cures

- **S, story**: a story line counts only the client's own words, and
  the fixture types one short line or lacks lines of the list. Cure:
  type 60 words or more and give the whole list (`NEW_FLOOR`).
- **P, payment holds**: the order has no logo and no filed list. Cure:
  `giveList` (packages/signup/tests/list-kit.ts) before payment.
- **K, stubs**: a test stub or seed is behind the code. Cure per row.
- **X, stale**: the behaviour changed on purpose. Cure: the new
  expectation.

## Unit tests (apps/web/tests): 17

| File: test | Cause | Cure |
|---|---|---|
| chat: hands over a chat the reviewer passed | S | S |
| chat: reopens a handed-over chat | S | S |
| job-stage-view: is checking when the build exists | K, P | 1 |
| job-stage-view: is ready for the client | K, P | 1 |
| logo-seat: a question of the signed brief | X, read | 2 |
| motion-choice: refuses before the pick | X, read | 3 |
| order-truth-records: unpaid with its brief | P | P |
| pay-first: asks after the brief is confirmed | P | P |
| release-walk: marked, marked, clean | K | 4 |
| service-flow: a service that is coming | X, read | 5 |
| service-flow: starts each once | S | S |
| social-view: the owner's acts reach the job | K | 4 |
| social-view: two orders of one (SOC-13) | K | 4 |
| social-view: a zip that no longer matches | K | 4 |
| social-view: the order's owner gets the kept bytes | K | 4 |
| timeline-records: a social order's records | K | 4, 6 |
| timeline-records: a logo order's records | K | 6 |

1. job-stage-view.ts `seedBuild`: give qa-report no `key` or `period`
   (its cadence is once). Also needs P.
2. "Can you also design a menu?" now answers `not-offered`
   (d6799e4106).
3. The motion may be chosen before the pick (9433ab8be8).
4. The stub store in src/server/social-test-kit.ts needs `list`; open
   the order with `perPeriod` {static: count, others 0}, or the mix
   sold is cinematic and delivery is held.
5. `conversion` is no longer a service: the code is `bad-service`.
6. timeline-records.test.ts `jobEnv` stub needs `list` and
   `transaction`.

## End to end (apps/web/tests/e2e): 13

| File: test | Cause | Cure |
|---|---|---|
| launch-walk: website | S | 7 |
| launch-walk: logo | S | 7 |
| launch-walk: social-content | S | 7 |
| launch-walk: social-campaigns | S | 7 |
| launch-walk: seo-geo | S | 7 |
| signup: opens work after a paid order | P | 8 |
| signup: a failed payment holds work | P | 8 |
| signup: a client sees only its own pages | P | 8 |
| signup: with no fee, shows the study's progress | X, read | 9 |
| journeys: shows a client its order and invoice | P | 8 |
| home-truth: unpaid, one state everywhere | P | 8 |
| client: keeps a set-up step, refuses a card | X, read | 10 |
| services: says a service that is not launched | X, read | 11 |

7. src/server/chat-standin.ts answers `answer for <field>`: it must
   give every line of the service's set an answer that
   `marketingLineRefusal` passes, and the walk must type a story of 60
   words or more. With both, the five passed.
8. Proved only with the payment holds switched off in scratch, not
   with a filed list.
9. The study now has 9 steps, not 11: services were removed.
10. The profile upload was removed (587baadee7): use `licence`.
11. No unlaunched service is left. An unknown `?service=` opens the
    website chat without saying so.

## Also open, not among the 30

- The other unit failures of the app (order-waits set-ups, audit
  stand-in), marketing's `intake-replay-nothing` and worker-service's
  `combo-order-live`: not started.
- worker-service `audit-logo` and `silence-told`: the stub store lacks
  `transaction`; not a fault in the app.
