# Planted faults (LEDGER 4kg, 4lc)

Each fault is put into the code, the named tests run and must fail, the
fault is removed, and the same tests run again and must pass.

## the launch step closes without the live gate
- file: `packages/marketing/src/marketing/services/job.ts`
- with the fault: exit 1, Tests 7 ⎯⎯⎯⎯⎯⎯⎯ | Tests  7 failed | 9 passed (16)
  - tests/marketing/job-launch.test.ts > the launch does not close > with nothing recorded, and says what is missi
  - tests/marketing/job-launch.test.ts > the launch does not close > on handed-over files alone: hosting and appro
  - tests/marketing/job-launch.test.ts > the launch does not close > when the live check failed
- fault removed: exit 0, Tests  16 passed (16)

## the job closes on files alone
- file: `packages/marketing/src/marketing/services/job.ts`
- with the fault: exit 1, Tests 1 ⎯⎯⎯⎯⎯⎯⎯ | Tests  1 failed | 15 passed (16)
  - tests/marketing/job-launch.test.ts > the job does not close on files alone > a website job refuses 'closed' wi
- fault removed: exit 0, Tests  16 passed (16)

## the live check is not required
- file: `packages/marketing/src/marketing/services/job-launch-gate.ts`
- with the fault: exit 1, Tests 2 ⎯⎯⎯⎯⎯⎯⎯ | Tests  2 failed | 14 passed (16)
  - tests/marketing/job-launch.test.ts > the launch does not close > with nothing recorded, and says what is missi
  - tests/marketing/job-launch.test.ts > the launch does not close > on handed-over files alone: hosting and appro
- fault removed: exit 0, Tests  16 passed (16)

## an older approved version is accepted
- file: `packages/marketing/src/marketing/services/job-launch-gate.ts`
- with the fault: exit 1, Tests 1 ⎯⎯⎯⎯⎯⎯⎯ | Tests  1 failed | 15 passed (16)
  - tests/marketing/job-launch.test.ts > the launch does not close > when the client approved an older version tha
- fault removed: exit 0, Tests  16 passed (16)

## an open adjustment round is ignored
- file: `packages/marketing/src/marketing/services/job-launch-gate.ts`
- with the fault: exit 1, Tests 1 ⎯⎯⎯⎯⎯⎯⎯ | Tests  1 failed | 15 passed (16)
  - tests/marketing/job-launch.test.ts > the launch does not close > when an adjustment round is not done
- fault removed: exit 0, Tests  16 passed (16)

## an agent gives the client approval
- file: `packages/marketing/src/marketing/services/job-launch.ts`
- with the fault: exit 1, Tests 1 ⎯⎯⎯⎯⎯⎯⎯ | Tests  1 failed | 15 passed (16)
  - tests/marketing/job-launch.test.ts > what is recorded is checked > an agent cannot give the client's approval
- fault removed: exit 0, Tests  16 passed (16)

## a live check may say passed when a page differs
- file: `packages/contract/src/marketing-product-hosting.ts`
- with the fault: exit 1, Tests 1 ⎯⎯⎯⎯⎯⎯⎯ | Tests  1 failed | 15 passed (16)
  - tests/marketing/job-launch.test.ts > what is recorded is checked > a live check cannot say passed when a page 
- fault removed: exit 0, Tests  16 passed (16)

## the live check ignores what is served
- file: `packages/site-deploy/src/live-check.ts`
- with the fault: exit 1, Tests 1 ⎯⎯⎯⎯⎯⎯⎯ | Tests  1 failed | 82 passed (83)
  - tests/live.test.ts > the live check > fails when a page is served other than as built
- fault removed: exit 0, Tests  83 passed (83)

## the live check ignores DNS
- file: `packages/site-deploy/src/live-check.ts`
- with the fault: exit 1, Tests 2 ⎯⎯⎯⎯⎯⎯⎯ | Tests  2 failed | 81 passed (83)
  - tests/live.test.ts > the live check > fails when DNS points elsewhere
  - tests/live.test.ts > the live check > a resolver fault is a failed check, not a throw
- fault removed: exit 0, Tests  83 passed (83)

## GoDaddy sends the wrong header
- file: `packages/site-deploy/src/godaddy-dns.ts`
- with the fault: exit 1, Tests 1 ⎯⎯⎯⎯⎯⎯⎯ | Tests  1 failed | 82 passed (83)
  - tests/godaddy.test.ts > GoDaddy DNS, against a scripted API > lists with full names and the sso-key header
- fault removed: exit 0, Tests  83 passed (83)

## the fallback asks for a secret
- file: `packages/site-deploy/src/connect.ts`
- with the fault: exit 1, Tests 2 ⎯⎯⎯⎯⎯⎯⎯ | Tests  2 failed | 81 passed (83)
  - tests/connect.test.ts > the connect path of each answer > a UAE registrar with no API: records by the client's
  - tests/connect.test.ts > the connect path of each answer > an unknown host falls back to DNS records, no secret
- fault removed: exit 0, Tests  83 passed (83)

## the lifecycle drops the launch records
- file: `org/lifecycle/execution.json`
- with the fault: exit 1, # pass 5 | # fail 1
  - website-launch needs the hosting record, approval, live check
- fault removed: exit 0, # pass 6 | # fail 0

## a job with no domain or host launches
- file: `packages/marketing/src/marketing/services/job-launch-gate.ts`
- with the fault (none-yet check removed): the none-yet test failed (1 failed); fault removed: 17 passed
