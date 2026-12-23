# Positioning: live runs of 2026-12-22

The real chat loop, the onboarding agent, the research seat with real web
search and the account-manager reviewer. A model played the client.
Nothing was published and no message reached a person.

- `live/insurance-brokers`: our own product, facts from the owner's rules.
- `live/invented-workshop`: an INVENTED Sharjah car workshop that answers
  vaguely. It is not a real business.

Each folder holds the transcript, the research record (supplier names are
left out, only their count is kept), the result with the positioning, and
the cost. `jobs/usage.jsonl` is the metering record of every call.

Run from `packages/runner`:

    NODE_USE_ENV_PROXY=1 node --import tsx \
      ../../lab/w-positioning/live-run.ts insurance-brokers
