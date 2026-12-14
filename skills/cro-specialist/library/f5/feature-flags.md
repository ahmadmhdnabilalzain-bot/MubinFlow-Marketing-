# Feature flags as the test engine

Verified: 2026-12-14. Read from GrowthBook's flag-experiment and SDK
pages [S18107][S18108] and PostHog's bootstrapping and stable-identity
pages [S18109][S18110]: exposure fires when the flag is evaluated for a
qualifying user; the seed is random per experiment, fixed per phase;
ramp by exposure, not split; secure attributes use SHA-256 with the
organisation salt; PostHog bootstrapping works with device bucketing,
not experience continuity. Not run: no SDK key.

Use when a test touches logic, price, search, delivery or checkout,
when the client has a developer, or when a change must be switched off
in a second. Not for a no-code site; use the platform feature in [test
engineering](test-engineering.md).

Decision rule: one flag per change, one owner, one removal date; a flag
used for a test is deleted when the decision is made.

Map: flag kinds from "Kinds"; identity from "Who is the same person";
exposure and tracking from "Exposure"; clean-up from "Retire it".

## Kinds

- Release flag: ships code dark, turned on for a share of people.
- Experiment flag: splits people into arms and records exposure.
- Ops flag: a kill switch for a risky part (a payment option).
- Permission flag: a feature for one group (a staff test). The same system can
  run all four, but a test must be an experiment flag, with a hypothesis and a
  stop rule from [experiment plan](../../playbooks/experiment-plan.md).
  Starting point: a rollout of 5 percent first, then 50 percent in an A/B
  split. Depart: a change with no risk and no question (a bug fix): ship it, do
  not test.

## Who is the same person

1. Pick the assignment attribute: a logged-in user id when the page
   needs login; otherwise a first-party device id. The same value must
   always give the same arm [S5516][S5517].
2. Device bucketing keeps one browser in one arm; experience continuity
   keeps a person in one arm across login but is not compatible with
   bootstrapping in PostHog [S5519]. Pick by the question: a price test
   across logged-in devices needs a user id; a banner test does not.
3. If the attribute is missing the experiment is skipped and the next
   rule applies [S5517]; count how many visitors fall through, or the
   arm sizes mislead.
4. Never hash an email or phone as the visible id. For attributes
   that identify a person, use the secure attribute option, which
   hashes with SHA-256 and a salt before the value reaches the browser
   [S5517]. Keep personal data out of flag payloads.
Trap: a visitor who browses logged out, then logs in: two ids, two
arms, a visitor who sees both versions. Use one id across the
boundary or exclude the crossover.

## Exposure

1. Record exposure at assignment on the server, and the "seen"
   event apart (see Choosing); a "seen" count alone can differ by arm.
   A tracking callback fires at assignment so the exposure reaches the
   warehouse [S5516].
2. Send the arm as a property on every event of the visit.
3. Use a random seed for each experiment and phase [S5516]. A new
   phase (a re-start with a changed split) gets a new bucketing;
   analyse phases separately.
4. To ramp, keep the arm split the same and change the overall
   exposure, such as 20 percent exposure with a 50/50 split [S5516].
   Changing the split mid-test breaks the sample ratio.
5. Avoid flicker on flags evaluated in the browser by passing the flag
   values with the first response (bootstrap) [S5518].

## Retire it

1. Date for removal in the plan. A flag older than its test is debt.
2. After the decision, ship the winner as code, delete the flag and the losing
   branch, and record the result in the [learning
   library](../../playbooks/rollout-and-learning.md).
3. Check the flag list monthly; ask the developer to list flags by age.

## Choosing

- Flag with an A/B split: fits tests of logic and checkout.
- Flag as a gradual rollout: fits risky code with no question to ask.
- Flag as a kill switch: fits a payment or WhatsApp route.
- Tool visual editor: fits copy only ([test engineering](test-engineering.md)).
- Open-source flags (GrowthBook, PostHog) fit a client who will not pay
  for a vendor; a hosted free tier goes to the managing-director agent,
  who settles under the standing rules, where it holds client data
  outside the UAE (ask compliance).
- GrowthBook fires the callback when the flag is evaluated for a
  qualifying user [S18107]; its troubleshooting page calls a front-end
  exposure the most common cause of a ratio warning and says to fire the
  main exposure from the backend and use the front-end event as an
  activation metric [S18118]. Pick the backend callback for a ratio you
  can trust; add the "seen" event as the activation metric.
- Self-hosted fits a client with a warehouse and a developer; cloud
  free tiers fit a small start; read each vendor's current limits then.
Failure modes: two flags for one change; a flag read in two places with
different defaults; exposure recorded on a page the visitor never
saw. First check when arms look unequal: where is the fall-through?
