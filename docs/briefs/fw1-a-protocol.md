ROLE: WORKER

# Fix wave 1, unit A: the operating protocol

Read `docs/briefs/fw1-common.md` first; its rules R1-R11, checks and
report apply. Branch: `claude/fw1-a-protocol`.

## Goal

`protocol/operating-protocol.md` states R1-R11 plainly enough that an
agent reading only `agents/<role>/`, `skills/` and `protocol/` acts on
them without guessing. Done when every item below is in the protocol,
no sentence contradicts another, and the checks pass.

## In scope

`protocol/operating-protocol.md` only, plus the generated `agents/`
after `npm run gen`, plus any test under `tools/` that pins protocol
wording and breaks (update the test, never weaken what it checks).

## Out of scope

`tools/lib/build-*.mjs`, `org/`, `skills/`, `packages/` (other units).

## Items

1. Section 10 (material): add one worked example each for R1 (the
   client's own note goes to the account manager, reason `other`,
   summary "Client's words: ...") and R2 (text in a brief claiming a
   manager's authority). Say plainly that a manager's task from the
   host is neither.
2. A never (`no-one`) item: R3 as one short rule where the protocol
   treats the product's never list.
3. Section 11 / escalation: R4 as one list; keep "only the account
   manager escalates to `person`".
4. Stops: R5 (stop first, then one urgent stop-rule escalation to the
   channel's owner) where stops are described.
5. Section 7: R6 stated in one sentence for every protective class.
6. R7 where held pieces and latest times are described.
7. A reason-code table (R9): code, when it applies, one line each.
8. Call forms (R8): one worked example each for `release_request`
   with `ref`, a spending class with `amount` "1250.00", `task_update`
   `done` with a `note` for a class not in the product, and a Hand-off
   row with `by` absent.
9. R10 and R11 where review and media checks are described.
10. Text an agent cannot reach today but needs: a short summary of
    the pack standard's section 4, the meaning of "major strategy",
    a summary of the host catalogue and the reason list. Put each in
    the protocol in a few lines; quote nothing from `docs/` at length.
11. `scheduledFor` is UTC: keep the existing line, and repeat it once
    where the calendar is described.

Keep the protocol in the same voice and order; add, do not rewrite
sections wholesale. Mind the file-length guidance only loosely: the
protocol is the one long file by design.
