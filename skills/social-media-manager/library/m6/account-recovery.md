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
