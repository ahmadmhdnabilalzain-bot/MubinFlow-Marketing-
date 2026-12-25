# Delivery pipeline policy: secrets, environments, budget, owner

Use when a site's updates move from a branch to the live host through
a pipeline (a git host, a build service, an edge platform), and a
client asks where keys live, what previews cost or who answers at
night. The release steps themselves are in [staging and rollback](
staging-and-rollback.md); read it first.

Decision rule: one environment per purpose, each with its own keys; a
secret is written once, read by the build only, and rotated on a
schedule; every environment has a named owner and a spending line the
client approved. No owner, no environment. On a client's site their
people hold the keys and run the pipeline; we never hold them (4rz).

Verified: 2026-12-13

## Secrets

1. A secret never sits in the repository, a front-end bundle, a theme
   file or a tag-manager variable ([security basics](security-basics.md)).
   OWASP's cheat sheet describes secrets hard-coded in source and
   scattered through configuration as the problem to remove, and asks
   for central storage, auditing and rotation. [S261]
2. Hold secrets in the host's environment settings, or for our own
   site the agency's password manager. On one major host, values are
   encrypted at rest, a Secret value is write-only after saving, and a
   change applies only to new deployments. [S262] So: after a change,
   redeploy; after a leak, rotate then redeploy. Done when the old key
   fails and the new one works in each environment.
3. Least privilege: a key for the form service can only post forms; the
   build gets read-only keys where the vendor offers them. [S261]
4. Rotate on a calendar (judgment: every 90 days, and at once when
   someone with access leaves). Done when the date is in the hand-over
   notes.

## Environment policy

- Production, preview and development differ in keys: each uses test
  or sandbox keys of the vendor, never the live payment, mail or CRM
  key. [S262] shows the same variable can hold different values per
  environment. Done when a preview can neither charge a card nor email
  a customer.
- Previews: login-protected, `noindex`, analytics off on non-production
  hostnames ([staging leaks](staging-and-rollback.md)). Retire a
  preview when its branch closes [judgment].
- Production changes only by the release path; a direct edit on the
  host is drift and is reverted.

## Budget and owner

1. Hosting, preview and build minutes are the client's own plan,
   paid by the client; we charge only for our work
   ([host set-up](../playbooks/host-and-domain-setup.md)). Read the plan
   page that day for limits; this pack prints no prices.
2. Write one line per environment in the hand-over notes: owner, plan
   limit, what the client approved to spend, who is told at 80% of it
   [judgment]. The operations-manager takes any change in spend to the
   client; the agent invents no figure.
3. Night cover is the client's: the hand-over notes tell them to name a
   contact and a second for a broken release. We keep no watch and have
   nobody on call. Done when the notes say so.
4. Deploy rights: two people at most can release; the client's
   authorised user releases, the agent prepares. On our own site, rollback
   to the last released version is protective and needs no release.

## Failure modes

- A preview built with the live payment key.
- A key pasted in chat and never rotated: treat as leaked.
- A preview left running for a closed branch, still billing.
- Alerts to a mailbox nobody reads.

## Choosing

- **Host environment settings, or the agency password manager**: host
  settings for what the build reads; the password manager for what a
  person types (admin logins, vendor consoles). Never one secret in
  both places: two copies mean two rotations.
- **Separate key per environment, or one shared test key**: separate
  keys whenever the vendor allows; a shared test key is acceptable
  only for a vendor with no sandbox, and then the preview is
  login-protected and its sends are redirected to one test address.
- **Previews for every branch, or only for review requests**: only for
  review requests on a client plan with a build-minute cap; every
  branch when the cap is high and the team is two people or more.
- **Rotate on a calendar, or on an event**: both. The calendar catches
  quiet leaks; the event (a person leaves, a key is pasted in chat)
  catches the known ones. [judgment]
- Does not fit: a site with no build and no secrets (a static
  brochure); there the hand-over notes list the host login owner only.