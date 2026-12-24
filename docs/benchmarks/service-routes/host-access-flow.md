# Website: the host access flow

Note (2026-12-24): dated study. We never sell or host a site: the client
gets a zip and set-up guides, and adds DNS records; the host access and
go-live flow is not built as written.

Owner direction (`LEDGER.md` 4dv): the agent asks the client for access
to the host through the app's secure form (never chat or email),
uploads and sets the site up fully, staging first, live only after the
client's approval, then tells the client to change or remove the
access. Which host types and what each needs: study WD2
(`docs/benchmarks/web-hosting/`); this file is the flow and the policy
around it. Facts read 2026-12-11 from the files named.

## 1. Principles

1. **Least access**: ask for the smallest grant that does the job
   (scoped token, one FTP account limited to one folder, a WordPress
   application password for one user, a project-scoped API token). The
   host type decides what exists; WD2 lists it. A broad grant (root,
   owner login) is accepted only when nothing narrower exists, and is
   recorded as broad, with a rotate-after advice.
2. **Secure form only.** A secret never enters a conversation, an
   email, a message, a ticket, a brief, a log, a hand-over note or a
   commit. `docs/standards/knowledge-pack.md` s184 already bans
   secrets in packs; `handover-notes.md` bans them in notes.
3. **The agent never reads the value.** It is sealed in the Secrets
   port under a purpose and opened for one call by an adapter, as
   `connect-email` and `connect-meta` do now (`packages/connect-email/
   README.md`; `packages/connect-meta/README.md`); a failing call
   returns "not connected" with the secret's name, never its value
   (`packages/host-pg/README.md`). Answers from the host are shortened
   and keys cut before they reach a log.
4. **Client's own account stays the client's.** Domain registration
   and DNS stay in the client's accounts (`playbooks/
   domains-dns-hosting.md` step 2). We never register, renew, pay or
   transfer anything for them; they buy hosting and domains direct.
5. **Backup before any write; staging before live; the client's owner
   releases live** (`frameworks/staging-and-rollback.md`).
6. **Revoke at the end.** The default is that access ends at hand-over.

## 2. The flow, step by step

Each step: who, then the record it leaves.

1. Plan names the host type and the access needed: project-manager and
   web-developer; `service-plan`.
2. Request shown in the app: web-developer drafts, shown to the
   client; `access-checklist` host rows.
3. Client creates the narrow grant and enters it in the form: client
   owner; a sealed secret.
4. Probe, read-only, listing what is visible: web-developer;
   `access-checklist` (scope; ok, limited or failed).
5. Inventory and backup, test restore on staging: web-developer;
   `site-spec` (host plan) and a restore note.
6. Build and test on staging: web-developer; `site-build`.
7. QA, fixes, sign-off: quality-reviewer, operations-manager;
   `site-qa-report`.
8. Client reviews staging and releases go-live: client owner; the
   release record.
9. Go live (files, DNS, SSL, mail records checked): web-developer;
   go-live part of `site-handover`.
10. Smoke test, 60-minute watch, roll back if it fails:
    web-developer; `site-handover`.
11. Hand-over, revoke advice, removal confirmed: web-developer and
    client; `site-handover`, `access-checklist`.
12. Stored secret deleted, service closed: the system;
    `access-checklist`.

Detail by step:

**2. The request.** Shown to the client at the `setup` screen ("link
accounts and confirm access", `org/product.json`) as a new "host
access" gesture, never through email or chat. It states in the host's
own terms: what to create, with which permission, where in the host's
settings, how long it should last, and how the client takes it away.
Clear wording, English and Arabic. No request for a full admin password
when a scoped one exists. Today `client-onboarding` may only send an
access request outside a signed flow with a person's release
(`send-onboarding-message-outside-flow`, person client, all levels,
`org/release-policy/client-onboarding.json`); a request shown in the
app is "shown to the client" (hand-offs s1) and needs a new class
`request-host-access`, alone at every level (s5 below).

**3. The form.** One screen action, one purpose per grant:
host type, endpoint or account name (not secret), the secret(s),
expiry the client chose, and a tick "I own this account or I am
authorised to give this access". It stores the value sealed under
purpose `site-host`, bound to the client and the service
(`sealed-per-service`), and writes only non-secret facts to the
checklist. A member of the client's team can prepare it; only the
client owner submits (hand-offs: a member reads and prepares). The
operator staff never see the value.

**4. The probe.** Read-only: authenticate, list one level, read the
version of the platform. Record: ok, limited (what is missing), or
failed (why, in words the client can act on: token expired, wrong
scope). If over-broad, say so and suggest a narrower grant now or a
rotation after hand-over.

**5. Backup.** Files and database exported, DNS zone exported (the
step-1 inventory in `domains-dns-hosting.md`), hashed and stored
sealed, one per client, with a date; kept until hand-over plus an
agreed period [judgment, 30 days]. A restore is rehearsed once on
staging and its time recorded (`staging-and-rollback.md` step 3);
the live restore point is retaken under an hour before release. For a
host with no database export route (some builders), the backup is the
export the builder allows, and the limit is told to the client.

**6. Staging.** On the client's host where it can hold a protected,
no-index copy (a subdomain with password and `noindex`, email and
payment in test mode). Where it cannot (a plain shared plan, a site
builder), staging is a preview we host ourselves (a cost line), and
the move to the client's host happens at go-live. Never staging that a
visitor or a crawler can reach.

**8. Client review and release.** The client sees: the staging link
and credentials for review in the app (a review login is not host
access, and is not reused), screenshots on phone and desktop in both
languages, the QA summary in plain words, the exact live changes
(files, redirects, DNS and mail records before and after, expected
downtime if any), the rollback plan and the restore point time.
The release is `publish-page-or-site-change`: person `client`, every
level (`org/release-policy/web-developer.json`). A separate line shows
and needs the owner's yes to any DNS or mail-record change (s5).

**9. Go-live.** Out of hours (UAE evenings after 22:00 for B2C;
`staging-and-rollback.md`). Lower TTL 24 to 48 hours before
(`domains-dns-hosting.md` step 3). Change only the records listed in
the approved plan. SPF, DKIM and DMARC for the client's mail
senders are exported before and compared after; any break is a stop.
SSL: certificate issued by the host or the CDN, HTTP to HTTPS,
HSTS only when every subdomain serves HTTPS. Smoke test: home, changed
page, one form, tag preview. Watch 60 minutes.

**10. Rollback.** `roll-back-to-last-release` is alone at every level
(protective). A first launch has no earlier released version, so the
pre-launch backup counts as the baseline in `site-handover` [gap:
state this in the class text]. The agent logs it and tells the
operations manager and the account manager at once.

**11. Hand-over and revoke.** `site-handover` lists, per host type, the
exact things to delete (API token, FTP account, application password,
collaborator seat, SSH key), where, and when (the day hand-over is
shown; a reminder shown at 7 days). The agent then checks that its own
credential no longer works (an authenticated read now fails) and
records "removal confirmed"; if it still works, it says so and does
not retry other ways. The client also takes ownership of anything the
agent created (admin users, API clients): created users are listed so
they can be removed or kept.

**12. The sealed secret is deleted** when the client confirms removal,
or at close, or after 30 days from hand-over, whichever is first
[judgment]. Keeping access for later fixes needs a new grant or the
client's maintenance mandate, a standing release the client signs
(`maintenance-mandate`); the default after launch is none.

## 3. What can go wrong, and the rule

- The client pastes a secret in chat or a message: the agent tells
  them it was not read as access, asks them to change it, and uses
  the form. Transcript handling is the operator's: flagged, not
  quoted [judgment].
- The access fails or expires mid-job: stop writing; no second route.
- The host has no API (some shared plans): SFTP or a scoped FTP
  account where it exists; else the client uploads a package we prepare
  and we do the rest by instruction (WD2).
- A site builder (Webflow, Shopify, Wix) cannot be fully set up from
  outside: the plan says what we set up and what needs the client's
  hands, before purchase (WD2 lists it).
- Existing site content is overwritten: never; the backup and a diff
  are shown at step 8.

## 4. What needs the client owner, from the product policy

Today (`org/release-policy/web-developer.json`, `all.json`,
`operations-manager.json`):
- Build and test on staging: alone at levels 1 and 2; a person (client)
  at level 0 (`build-and-test-on-staging`).
- Stop a broken page, roll back: alone at all levels (protective).
- Publish a page or site change: person client at all levels.
- Tracking tags, pixels; consent text, forms, redirects, schema;
  Tier 2 changes; restart a stopped page or form: person client at all
  levels.
- Low-risk site fixes: person client at levels 0 and 1; a standing
  release (`maintenance-mandate`) at level 2.
- `change-access` (operations manager): person operator at all levels;
  read as about our own systems [judgment].
- The web developer pack says "Never ... domain or account settings"
  (`skills/web-developer/SKILL.md`): conflicts with this route, so the
  build changes that line to a bounded allowance.

## 5. New action classes the build adds

Proposed cells: level 0 / 1 / 2 (person is client unless said).

- `request-host-access` (web-developer, shown-to-client): alone,
  alone, alone.
- `read-and-back-up-client-host` (web-developer, internal, after the
  client's grant): person client, alone, alone.
- `write-to-client-staging` is `build-and-test-on-staging` as now; its
  text adds "protected, no-index, on the client's host or ours".
- `change-dns-and-mail-records` (web-developer, live-change): person
  client at every level, only the records in the approved go-live
  plan; mail-record changes always listed separately.
- `delete-stored-host-access` (web-developer or system, protective):
  alone at every level.
- never list (`org/release-policy/never.json`): `change-domain-
  registration-or-nameservers` (transfer, renewal, registrant change,
  nameserver switch): person client, never automatic, and not done by
  our agent at all in this route [judgment].
- `change-access` text clarified: our systems only.
