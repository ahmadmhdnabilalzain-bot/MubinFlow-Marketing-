# w-wire-delivery: the delivery end, wired

What was uncalled and is now called (LEDGER 4lo, 4lt, 4lc):

| Function | Called now by |
| --- | --- |
| `marketingOrderFacts`, `marketingBuildFactsOf`, `marketingMayBuild` (new, `job-delivery.ts`) | job page (`apps/web/src/server/job-delivery.ts`), `queue-list.ts` and `orchestrator-facts.ts` pass `orders` from the sign-up book |
| `marketingRecordHosting` | `marketingHostingAnswered` -> job page form, `visual-flow.mjs hosting` |
| `marketingAskAdjustment` | `marketingAdjustmentAsked` (also opens the round's patch step) -> job page, `visual-flow.mjs adjust` |
| `marketingFinalApproval` | job page (owner only), `visual-flow.mjs approve` |
| `marketingFileLiveCheck` | `marketingCheckLiveAndFile` (site-deploy, runs `liveCheck` first) -> operator page, `visual-flow.mjs live-check` |
| `marketingOrderPay` | not the path: a website job's order is a sign-up order paid on `/checkout/<client>?order=<id>` (see report) |

Files here:

- `live-run.txt`: the web-side live run (`apps/web/scripts/delivery-live-run.ts`,
  run with `NODE_USE_ENV_PROXY=1 npx tsx scripts/delivery-live-run.ts`).
- `cli-run.txt`: the same steps on the command line for our own site.
- `faults/`: planted faults, each with the failing run and the passing run.

Stand-ins, said plainly: the order is marked paid as the operator does
(no card); the build is a fixture document, not an agent's work (cap 0
USD); the "deployed site" is `https://www.visitdubai.com/robots.txt`,
read with GET only, as the page built, and its DNS A record is the
address the check expects.
