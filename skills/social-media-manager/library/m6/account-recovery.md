# Account access, two-step sign-in and recovery

Verified: 2026-12-14

Nothing in the pack covers a hijacked account or a leaver who still holds
the keys. This file is the access runbook.

## When to use, and when not

Use at onboarding (set it up), at every staff or creator change
(remove access) and on the day an account is taken. Do not use it to
guess a client's passwords: the agent never holds a password.

## Set-up rules

1. **Roles, not passwords.** Give people a role on the business account
   (Meta Business Suite, LinkedIn Page admin, YouTube channel
   permissions) so a leaver is removed in one place. The Business Suite
   map is in [the F3 file](../f3/meta-business-suite-map.md).
2. **Two-step sign-in on every admin.** Google's guidance: prefer a
   prompt or a passkey over a code by text, because prompts help
   against SIM swap and phone-number hacks; never share a code; Google
   never calls to ask for one. A new phone number can take up to 7 days
   to be trusted. [S10503]
3. **Two admins per asset.** One person leaving must not lock the
   client out.
4. **A recovery sheet kept by the client**, not the agency: admin
   emails, which phone holds the codes, backup codes stored offline.
   The agent writes the template; the client's person fills it.
5. **Remove access the day the person leaves**, from roles, from
   creator tools and from any scheduler.

## Runbook: the day an account is taken [judgment]

1. Stop: nobody posts from other accounts to announce it until step 4.
2. Record time, what changed (name, email, posts, ads) and screenshots.
3. Use the platform's own hacked-account route from the help centre
   (read the page on the day; routes change). Pause any ad accounts on
   the linked business account if the ad payment is exposed.
4. Tell the client's named owner at once; the client decides on
   customer notice. Draft a holding line with the
   [crisis playbook](../../playbooks/crisis.md).
5. After recovery: change passwords, remove unknown roles and apps,
   re-check two-step sign-in, review sent messages.
6. Log the case in the incident log the
   client uses; write what let it happen.

## Trap

An email that "from the platform" asks for a code is the attack.
Verify from the app, not the link.

## Choosing

- **Role-based access** fits every business account; it does not fit a
  personal creator account, where the creator keeps the login and a
  contract sets the removal date.
- **A shared password manager** fits tools with no roles; it needs the
  owner's tool choice and never holds a personal account.
- **Passkey or key** fits the highest-value admin; it does not fit a
  device that staff share.

State in the brief why the choice fits and why the nearest does not.

## Quality gate

Two admins per asset; two-step on all; recovery sheet with the client;
leaver removal dated; runbook tested by reading it aloud once.

## Instagram's own route, read on 2026-12-14

Instagram sends hacked-account cases to instagram.com/hacked. Recovery
steps it lists: the "secure my account" link in the email-change
message from Instagram; a login link by email or text; a support
request and identity check from a mobile device, which begins with a
secure email only the owner can read; some steps are not available to
every account type, so try them all [S15013]. Practical order for the
runbook: look for the security email first (it may undo an email
change), then the login link, then the support request. Do not use a
third party who promises recovery.

## Advanced method: the access audit

Each quarter list every person, app and scheduler with a role on each
asset, who invited them and when they last acted. Tell the client of
anyone with no action in 90 days; they remove them. Compare with the roster.
An access audit that finds an unknown app is an incident, not a tidy-up.

## Traps

- A recovery email that is a staff member's personal address.
- Backup codes stored in a chat.
- The same phone number as the only second step for every admin.
- A leaver kept as "temporary" on a role.
- Paying someone who offers to recover the account.

## Choosing

- A client with two admins and a sheet: audit quarterly. Not yearly.
- A hijacked account with ad payment exposed: pause the ad account
  first. Not announce.
- A creator's own account: the creator keeps the login; the contract
  covers it. Not this runbook.
- A leaver today: remove roles today. Not at month end.
