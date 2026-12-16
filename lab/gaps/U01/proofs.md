# U01 proofs

Each fault was planted, the test run, the failure kept in
`fault-*.txt`, the fault removed and the test seen to pass.

## 4im: only the operator mark opens the gate (enforced)
Test: packages/signup/tests/proof.test.ts, "only the operator mark
opens the gate without payment". Fault: gate opens on `markedBy` or
credit regardless of state -> 2 failures (`fault-4im.txt`).

## 4bs: sign-up refuses a missing mobile number (enforced)
Tests: packages/signup/tests/mobile-gate.test.ts (missing, blank,
non-UAE refused and nothing stored; stored as +971 5xxxxxxxx).
Fault: the two refusals in flow.complete switched off -> 2 failures
(`fault-4bs-mobile.txt`). Contract: optional `mobile` on the account.

## 4ft: sign-in sends a code, never a link (partial)
Tests: apps/web/tests/sign-in-code.test.ts, apps/web/tests/auth.test.ts.
- Fault: the scripted mail carries a link -> 2 failures
  (`fault-4ft-link-in-mail.txt`).
- Fault: the provider request carries a code challenge (a link flow)
  -> 1 failure (`fault-4ft-challenge.txt`).
Windows: packages/engine/tests/marketing/silence.test.ts and
packages/marketing/tests/marketing/services/release-silence.test.ts.
- Fault: first window 48 -> 24 -> 3 failures
  (`fault-4ft-window-first.txt`).
- Fault: client window below the floor allowed -> 1 failure each
  (`fault-4ft-window-floor.txt`, `fault-4ft-action-floor.txt`).
Open (why 4ft stays partial): the 5 day lead and the 24 h revision
time are constants only, nothing schedules or checks them; the worker
(packages/worker-service/src/silence.ts) does not pass `stage`, so the
final preview's 24 h window is in the rule but not yet reached by the
loop. Files outside U01 are needed for both.

## Live
- live-app.txt (live-app.mts): the running app on a scripted mail
  sink, a test mobile 050 000 0001, no mail or SMS sent. Sign-up with
  no mobile is refused; with one it reaches checkout; sign-in sends a
  code (no link on the page); a wrong code is refused; the right one
  signs in.
- live-windows.txt (live-windows.mts): the real silence rule on a test
  clock; and release-silence.test.ts runs the real sweep and worker:
  an unanswered post goes out after its window.
- live-4im.txt: the gate on a real flow.
Not run: the e2e suites (they time out here; signup.test.ts and
journeys.test.ts typecheck under `pnpm -r typecheck`).
