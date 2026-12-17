# w-wire-delivery round 2

| Item | Where | Test | Planted fault |
| --- | --- | --- | --- |
| 1 Service pick opens the job | `packages/signup` `flow.choose` -> `book.openJob` (order id = job's order); checkout action lands in `/client/chat`; coming services listed (`MARKETING_SIGNUP_COMING`) | `packages/signup/tests/parts.test.ts`, `packages/contract/tests/signup-coming.test.ts` | `faults/r2-fault1-...` |
| 2 Hosting next | `packages/domain-connect/src/hosting-next.ts` (`marketingHostingNext`, `marketingConnectNext`, `marketingGuideFor`); job page connect block and "I have done this" check; CLI `hosting --ip --cname` | `packages/domain-connect/tests/hosting-next.test.ts`, `apps/web/tests/job-delivery.test.ts` | `faults/r2-fault2-...` |
| 3 Deploy output | `packages/site-deploy/src/build-folder.ts`, `goLive({ build })`; operator live check and CLI read it | `packages/site-deploy/tests/build-folder.test.ts` | `faults/r2-fault3-...` |
| 4 visual-flow under 300 lines | now 262: `tools/lib/delivery-dispatch.mjs`, `visual-flow-moves.mjs` | tools tests | - |
| 5 `marketingOrderPay` | comment in `billing-order.ts` | - | - |

Layering: `marketingHostingAnswered` (packages/marketing) cannot import
domain-connect (domain-connect sits above site-deploy, which sits above
marketing), so the next step is composed in domain-connect from it.

`live-run.txt`: `NODE_USE_ENV_PROXY=1 npx tsx scripts/delivery-live-run-2.ts`
in `apps/web`. Stand-ins: the host is scripted (no deploy); a public UAE
file (`https://www.visitdubai.com/robots.txt`) is the "built page" the
scripted deploy writes to the build folder; the domain's DNS rotates
among several addresses, so step 5 shows the check telling the client
what is wrong, as it should. The guide is "needed" for every provider
until `marketingSetupGuide` exists.
