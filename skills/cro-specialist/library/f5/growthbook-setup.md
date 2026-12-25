# GrowthBook set-up: attributes, assignment and exposure

Verified: 2026-12-14 against GrowthBook's flag-experiment page
[S18107], JavaScript SDK page [S18108] and glossary [S18111]: the
tracking callback runs when the feature is evaluated and the user
qualifies; only attributes marked as identifiers can be the hash
attribute; secure attribute hashing needs enabling in the SDK
connection and SHA-256 of the value plus the organisation's salt;
changing the overall exposure is safe, changing the split risks users
switching arms. Not run: no warehouse or SDK key.

Use to build a first GrowthBook experiment or to debug one whose arms
look wrong. The statistics engine and priors are in [test platform
statistics](../../playbooks/test-platform-statistics.md); the tool
overview is in [tools](../../tools.md). This file holds the set-up only.

Decision rule: define attributes and the exposure callback before the
first experiment; most failed experiments fail there.

## Steps

1. Connect a data source (a warehouse or GA4 export) and write the
   metric definitions first; an experiment with no metric cannot be read.
2. In SDK configuration, list attributes: `id` (device or user),
   `loggedIn`, `country` or emirate, `language`, and mark identifiers
   that may be used for assignment [S5516]. Done when each attribute has
   an example value.
3. Create the feature and an experiment rule: the hash attribute, the
   variations, the traffic share and a split [S5516]. The user value is
   hashed with the experiment seed, which is random for each experiment
   and fixed for each phase [S5516]. Same value, same arm.
4. Write the tracking callback: on assignment send experiment key,
   variation id and the hash attribute to analytics [S5516][S5517].
   Pass the attribute values used for targeting so exposure rows match
   the assignment [S5517].
5. Targeting: use conditions on attributes to limit to the audience
   (for example UAE mobile visitors); saved groups for lists of ids.
6. Secure attributes: if targeting uses an email-like value, enable
   hashing in the SDK connection and hash the value with SHA-256 plus
   the salt before passing it [S5517].
7. Preview with a forced arm, then start at low exposure for a day,
   check that the exposure row appears for both arms, then raise.
8. Read the health check: the sample-ratio warning means the observed
   split differs from the planned split [S5541]; stop and
   find the cause ([experiment QA](experiment-qa.md)).

Starting point: exposure 100 percent of the eligible audience, split 50/50,
the result read once at the planned size. Depart: a risky change: 10
percent exposure for a day, same 50/50 split.

## Pitfalls

- An attribute missing at assignment skips the experiment and falls to
  the next rule [S5517]; log it.
- Changing the split in a running experiment shifts people between arms;
  change exposure, not the split.
- Callback fired before consent: see
  [consent](../../../measurement/consent-and-privacy.md) and branch in
  [experiment QA](experiment-qa.md).
- Anti-flicker: load the SDK early and pass the payload with the page
  [S5518].
- Two experiments on one element overlap; use mutual exclusion groups
  where the tool offers them, or run them in sequence.

## Choosing

- GrowthBook self-hosted: fits a client with a developer and a
  warehouse; it needs hosting and upkeep.
- GrowthBook cloud, PostHog, Statsig free tiers: fit a small start;
  the managing-director agent settles the data location; a paid plan
  needs the owner.
- A visual-editor tool: fits no-developer copy tests ([test
  engineering](test-engineering.md)).
Not run here: no warehouse or SDK key was available; the steps are from
the vendor's documentation of 2026-12-13. The local script
[check-test-build.mjs](../../scripts/check-test-build.mjs) checks a test's
build record against these rules.
