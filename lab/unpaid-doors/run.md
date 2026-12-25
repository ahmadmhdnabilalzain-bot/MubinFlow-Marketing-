# Unpaid order with a full list: every door of the host (5dw)

Run 2026-12-25 from packages/host-prod:
`npx vitest run unpaid-doors --disableConsoleIntercept`
Real host wiring, queue, walk and jobs table. The model and HTTP are
stand-ins that count their calls; nothing live was called.

```
RUN website unpaid {"model":0,"fetch":0,"steps":[],"queueKinds":8,"agentRuns":0,"heldForPayment":2}
RUN website paid {"model":1,"fetch":0,"steps":[],"ran":["research-dossier"]}
RUN organic-social unpaid {"model":0,"fetch":0,"steps":[],"queueKinds":8,"agentRuns":0,"heldForPayment":2}
RUN organic-social paid {"model":1,"fetch":0,"steps":[],"ran":["research-dossier"]}
RUN logo-identity unpaid {"model":0,"fetch":0,"steps":[],"queueKinds":8,"agentRuns":0,"heldForPayment":2}
RUN logo-identity paid {"model":1,"fetch":0,"steps":[],"ran":["research-dossier"]}
RUN paid-social unpaid {"model":0,"fetch":0,"steps":[],"queueKinds":8,"agentRuns":0,"heldForPayment":2}
RUN paid-social paid {"model":1,"fetch":0,"steps":[],"ran":["research-dossier"]}
RUN search-optimisation unpaid {"model":0,"fetch":0,"steps":[],"queueKinds":8,"agentRuns":0,"heldForPayment":2}
RUN search-optimisation paid {"model":1,"fetch":0,"steps":[],"ran":["research-dossier"]}
      Tests  5 passed (5)
```
