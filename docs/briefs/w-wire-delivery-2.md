ROLE: WORKER

# Addendum to w-wire-delivery (same branch, same rules and checks)

Merge `claude/keen-hawking-l3f8cw` first. Read LEDGER 4lm, 4mb (with
its addenda), 4lz. Scope now also includes the files named below.

1. Service pick (4lm step 1): after sign-up the client picks the
   service (`MARKETING_SIGNUP_SERVICES`; website live, others shown as
   coming). The pick opens the job via `marketingOpenJob` with order
   = the sign-up order id, and the client lands in that job's intake
   chat. Files: packages/signup flow, the sign-up pages in apps/web,
   and only the entry point of the client chat page (do not change
   the chat's logic in packages/marketing intake*).
2. Hosting seam (4mb): `marketingHostingAnswered` returns `next`
   from `packages/domain-connect` (`marketingDiscover` +
   `marketingRoute`): today the provider's set-up guide (from
   `marketingSetupGuide` when w-domain-connect adds it; until then
   return "guide needed for <provider>" and show it), the Cloudflare
   token link or the GoDaddy invite where routed; the one-link grant
   only when our template is onboarded. After the client says done,
   `marketingSiteCheck` runs and the client sees what is still wrong.
3. Deploy output: the deploy step writes the built files to the
   folder under `MARKETING_BUILDS_DIR` that the live check reads, so
   nothing hand-made stands in. Prove with a fixture build.
4. `tools/visual-flow.mjs` is 314 lines: move the delivery and
   council dispatch into tools/lib so it is under 300.
5. `marketingOrderPay` (service orders) is not on the website path:
   leave it; say in a comment which services use it.

Tests + planted faults for 1-3. Live run at 0 USD as before, filed in
lab/w-wire-delivery/round-2/.
