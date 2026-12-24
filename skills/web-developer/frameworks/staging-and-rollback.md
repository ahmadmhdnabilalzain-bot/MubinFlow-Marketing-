# Staging, deployment and rollback

Use before every change that reaches visitors. Not needed for edits made
only on a staging copy that nobody can reach.

## The pipeline

1. **Local or branch**: build and test. Done when checks pass locally.
2. **Staging**: a copy of production with the same PHP or theme
   version, same plugins, same server rules, blocked from search
   engines and with email and payment set to test mode. Done when the
   QA playbook passes here ([pre-launch QA](../playbooks/pre-launch-qa.md)).
3. **Restore point**: backup of files and database, taken less than
   an hour before release. Done when you have restored it once on staging
   at least for this site, and recorded how long it took.
4. **Release** (by the client; our own site by the owner's yes): out of
   hours for the audience (UAE evenings after 22:00
   for B2C stores; Friday afternoon for B2B is fine, Monday morning is
   not). Done when the step ends and the live URL answers 200.
   [judgment]
5. **Smoke test on live**: home page, the changed page, one form
   submission, one test order or lead, tag preview. Done when each passes.
6. **Watch** (our own site; on a client's, their people): check errors and
   conversions for 60 minutes. Done when no new errors appear and event
   counts are in line with the prior week.

## Staging must not leak

- Add `noindex` and HTTP authentication on staging; both, because a
  password alone does not stop a link crawled earlier.
- Staging must not send real email, charge cards or fire production
  tags. Use a separate tag manager environment or disable tags with a
  hostname condition.
- Never copy production customer data into a shared staging site
  without removing it; personal data in a test copy is still personal
  data.

## Rollback

- Rolling our own site back to the last released version is a
  protective action: it only reduces what goes out, needs no release at
  any level and is never delayed. Log it and tell the
  operations-manager and the account-manager at once. Putting the
  change back is a release.
- Building and testing on staging is preparation, not a release:
  nothing is public, spent or sent. Agents do it from level 1; at level
  0 the client does it. Switching it on is the release.

- Know the way back before the change goes live: you deploy to
  staging and prepare the release; the client releases it. A rollback is
  a written step with a time estimate, not an intention; on a client's
  site it is their people who run it (we hold no access).
- Static or git-based hosts: redeploy the previous build. Many hosts
  promote an earlier deployment instantly [S149][S148].
- WordPress: restore files from backup and, only if the database
  changed, the database too. Restoring a database loses orders and leads
  made since the backup, so for a shop prefer reverting the code and
  fixing data forward. [judgment]
- Shopify: duplicate the live theme before editing and publish the
  duplicate to roll back; theme files are versioned, store data is not.
- Decision rule: roll back when a revenue path (form, checkout, call
  button) fails and the fix is not understood within 15 minutes.
  [judgment]

## Maintenance mode

Return HTTP 503 with a `Retry-After` header while a site is down for
work so search engines keep the pages [S147]. Keep it under a few
hours; show a plain page with the WhatsApp number.

## Failure modes

- Staging that differs from production (different PHP, caching off):
  tests pass, live fails. Compare versions before trusting a pass.
- A restore point taken before a database change that you then need
  to roll back past: take one immediately before the risky step.
- Deploying on top of a half-synced plugin folder: deploy whole
  directories or an atomic build, not file by file.

## Choosing

- **Single staging copy, or one preview per branch**: one copy for a
  brochure site or a WordPress build with one editor; a preview per
  branch when two or more people change the site at once or the host
  gives previews for free of build setup. Per-branch previews do not
  fit a WordPress site with a large database: copying it each time is
  slower than the change.
- **Redeploy the earlier build, or restore a backup**: redeploy for
  static and git hosts (seconds, no data loss); restore a backup only
  when files and the database both changed and no orders arrived since.
  A shop that took orders reverts code and fixes data forward.
- **Release in the evening, or at once**: evening for any store or
  booking page whose peak is after work; at once only for a fix to a
  broken revenue path, where waiting costs more than the risk.
- **Full smoke test, or the short one**: full after any template,
  plugin or checkout change; the short one (home, changed page, one
  form) for copy and image edits. [judgment]
- Trap to skip: promising "instant" rollback on a plan that keeps no
  earlier deployments. Read the host's plan page that day.