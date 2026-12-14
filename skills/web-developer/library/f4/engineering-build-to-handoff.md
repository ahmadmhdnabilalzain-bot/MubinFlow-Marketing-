# Playbook: engineering build, brief to hand-in

Verified: 2026-12-13

**Trigger**: a brief needs code beyond a theme or builder: a custom front end, a
function, a database, sign-in, a webhook, an email template or an AI feature.
**Inputs**: the signed brief or `landing-page-spec`, the client's access list,
`measurement-plan`, design and copy in both languages, the budget and who
maintains the site after hand-over. **Output**: an engineering note (format
below) beside the `landing-page-build` or the site's hand-over notes
([hand-over](../../playbooks/handover-notes.md)), plus a `qa-report`
([QA](../../playbooks/pre-launch-qa.md)).

Map: choose the stack from step 2; model data and edges from step 3;
build from step 5; the gate from "Quality gate"; the note from
"Engineering note".

## Steps

1. **Read the brief for risk, not features.** List every place money,
   personal data, a third party or an Arabic variant is involved. Done
   when each has a line in a risk list (what breaks, who is hurt).
2. **Choose the stack.** Start from the smallest option that meets the brief:
   platform and theme first ([build choice](../../frameworks/build-choice.md));
   then a static or island framework ([Astro and Svelte](astro-and-svelte.md));
   then an app framework ([React and Next.js](react-and-nextjs.md)). Write why
   the chosen one fits this brief and why each near alternative does not. Done
   when the note holds the reason and the hand-over test passes: a named person
   can edit and deploy in a year.
3. **Model data and edges.** List content types
   ([headless CMS](headless-cms-modelling.md)), tables
   and policies ([databases](serverless-and-databases.md)),
   and every call in or out ([APIs](api-and-webhooks.md)).
   Done when each edge has a timeout, a retry rule, a signature rule
   and an idempotency key named.
4. **Set the rules of the repository.** Strict types
   ([TypeScript](typescript-for-sites.md)), pinned Node,
   a clean install from the lock file, `.env.example`, CSS layer order
   ([modern CSS](modern-css.md)), the
   [build tool](build-tools.md) choice. Done when a clean
   clone builds with two commands.
5. **Build the hero path first**, then the money path, then the rest. Render and
   look at each at the [eight widths](../../playbooks/eight-widths.md). Done
   when the money path works end to end in a sandbox.
6. **Add tests where the risk is**
   ([testing and CI](testing-and-ci.md)):
   unit tests for maths and validators, one end-to-end test per money
   path, the webhook check script on a captured delivery. Done when CI
   is green on a clean branch.
7. **Secure it.** Sign-in rules ([auth](auth.md)), row-level security with a
   cross-user test, secrets in a store, `dist/` grep for secret values,
   [security basics](../../frameworks/security-basics.md). Done when a list of
   what an anonymous caller can read matches the intended list.
8. **Add the optional layers only if the brief needs them**: email
   ([email templates](email-templates.md)), AI
   ([AI features](ai-features.md)), offline
   ([PWA](pwa-and-offline.md)). Done when each has its
   own gate passed.
9. **QA and rehearse the rollback.** Run
   [pre-launch QA](../../playbooks/pre-launch-qa.md) on staging; rehearse the
   rollback ([staging and rollback](../../frameworks/staging-and-rollback.md)).
   Done when the rollback time is measured.
10. **Hand in.** Write the engineering note, the hand-over notes and
    the monitoring list. Going live is a release by a person; you
    prepare it.

## Decision points

- Platform or code: if the platform meets the brief with a theme edit
  or an app, use it; code is a cost the client keeps paying. Choose
  code when a requirement is named that the platform cannot meet.
- Build or buy a service (auth, email, search): buy when the client
  cannot patch and monitor; build when the vendor's price or data
  rules fail the client. Any recurring price needs the client's
  approval.
- Cache or live: money, stock and personal data live; content caches.
- Rewrite or repair an old build: repair when the defects are under about a
  third of the pages; otherwise price a rebuild
  ([scope and estimate](../../playbooks/scope-and-estimate.md)). [judgment]

## Engineering note (format)

- Stack and reason, near alternatives and why not.
- Data: types or tables, retention, who can read what.
- Edges: each call, timeout, retry, signature, key.
- Secrets: where they live, who rotates them.
- Tests: what runs in CI and what is manual.
- Budgets: script, largest chunk, time to first byte.
- Rollback: steps and measured time.
- Monitoring: what alerts and who is told.
- Open risks and what the client must decide.

## Quality gate

Done when every item holds:
- A clean clone builds and tests with the documented commands.
- Strict types pass; no secret in the repository or in `dist/`.
- Each money path has an end-to-end test and a sandbox run.
- Each webhook verifies a signature, stores the event and ignores
  duplicates.
- Row-level security or an equivalent is proven by a cross-user test.
- The note names why this stack and why not the near ones.
- Arabic and English paths both pass.
- Rollback measured; alert recipients named.

## Failure modes

- Choosing the stack the builder likes; fix with the hand-over test.
- Building the admin before the money path; fix with step 5 order.
- Tests that mirror the code; fix by testing visitor behaviour.
- A rushed launch with no rollback; fix by blocking release until
  step 9 is done.
- Silent integration failure; fix with the silence alert.

## Effort

A small function plus form: half a day. A booking or store build with
a database, webhooks and email: 5 to 10 days. An app with sign-in,
roles and AI: 15 days and up. State the range in the estimate.
[judgment]

Worked examples: [Rimal order flow](rimal-order-webhook-email.md),
[Safina booking app](safina-booking-app-engineering.md).

## Choosing

- **Platform with a theme edit, a static or island framework, or an app
  framework**: climb only when the brief names a requirement the lower
  rung cannot meet (sign-in, live data, many content types).
- **Buy or build** auth, email and search: buy when the client cannot
  patch and monitor; build when the vendor's price or data rules fail.
  A recurring price goes to the managing-director agent.
- **Tests**: unit tests for maths and validators, one end-to-end test
  per money path; not a test for every component.
- **Does not fit**: a one-page campaign site; use
  [landing page build](../../playbooks/landing-page-build.md).
- **Trap**: a stack nobody named can edit and deploy in a year.
