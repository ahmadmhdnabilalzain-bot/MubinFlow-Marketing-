# Access limits and states, by platform

Verified: 2026-12-14 [S36200 to S36207]. Read before you send an
access request, and when a request is stuck, refused or lapsed. The
limits below are the platform's own figures; the access models file
says which level to ask for, this file says what can block it.

## Google Ads manager account [S36200][S36201][S36202]

1. Accounts per email address: 20 Google Ads accounts, manager
   accounts included. An agency past 20 uses a manager account.
2. Linked accounts: every manager account can link at most 85,000
   non-manager accounts, active, inactive and cancelled together.
3. Active accounts, set at the top manager (the one with no manager
   above it) by the highest monthly spend of the last 12 months, in
   USD as Google states it:
   - under USD 10,000: 50 active accounts (also the limit with no
     spend at all);
   - USD 10,000 to under 500,000: 2,500;
   - 500,000 or more: no active limit.
   A rise applies at the next review and holds 12 months; a fall
   keeps the accounts held but blocks new links until under the limit.
   A new agency manager with no spend sits at 50: count clients first.
4. Ownership is separate from linking. A link request gives the
   agency no ownership. A client user with admin access turns on
   "Owner" for the manager under Admin, Access and security,
   Managers. A client account has one owner manager at most, and the
   client cannot turn it on while another manager owns it.
5. What an owner can do: invite and remove admin users, accept or
   decline other managers' link requests, unlink other managers,
   change security settings. Ask for ownership only when the job
   needs one of these. Default: link without ownership.
6. The client keeps the exit: any client user with admin access can
   unlink the manager at any time, owner or not. Turning ownership
   off needs at least one client admin to remain.
7. Only an admin accepts a link request and unlinks a manager
   [S36201]; "standard" cannot. The request waits for that person.
8. Monthly invoicing needs a manager account [S36201]; read the
   billing route in the inherited account playbook before promising it.

## Tag Manager [S36203]

- Account level: Administrator or User. Container level: no access,
  read, edit, approve (makes versions, cannot publish), publish.
- Access goes only to Google accounts; no shared login, no group.
- Ask the client for at least 2 active administrators. One admin
  whose Google account is deleted leaves the account with none and
  Tag Manager cannot stop that; Google also warns against an agency
  being the only manager. Tag Manager shows a Tag Diagnostics notice
  for a one-admin account.
- Ask for edit or approve on the container; keep publish to a named
  person the client agreed [judgment].

## Search Console [S36204]

- A property needs at least one verified owner or nobody has access.
  A verified owner proves it with a token (HTML file, tag); a
  delegated owner is added on the Users and permissions screen with
  no token and has the same rights.
- Limits: 100 non-owner users (full, restricted, associate) per
  property; delegated owners until verified plus delegated reach
  500; verified owners have no cap.
- Only an owner sees the Users and permissions page. Add by Google
  Account email; an email group cannot be added.
- "This user may only be added as Owner" means they already own a
  parent property; add them as owner of the child.
- Taking over: after you verify, remove the old owner's token (the
  tag or file on the site) or the removed user can regain access.
  Ask for full user by default; the API facts are in the SEO pack
  (`skills/seo-specialist/SKILL.md`, Search Console API).

## Shopify collaborator access [S36205]

For study: we connect a store by the Connect button (4gm). This route is
used only where Connect cannot cover the job, and the client is told why.

1. The agency needs the 4-digit collaborator request code from the
   store (Settings, Users, Security). Without a code the limits below
   bite; with a code they do not.
2. Limits on a request without a code: 2 pending requests on the
   store from all organisations together; 10 pending per agency
   organisation; the agency organisation at least 30 days old.
3. A request fails if a staff account on the store uses the agency's
   partner business email; the owner removes that staff account.
4. States in the Stores list:
   - Request sent: waiting for the owner; a renewal shows it too.
   - Active: within the agreed period.
   - Access expired: nobody from the agency logged in for 90 days;
     renew with a new request from the Stores list.
   - Declined: the row shows no action and a new request fails with
     a "declined" error. The agency cannot clear it; the owner must
     recover the rejected request. Say so, never re-send.
5. The merchant sets the permissions; collaborators do not count
   toward the store's staff limit; a collaboration store cannot be
   transferred by the agency.
6. Log in to every active store at least once in 90 days; put the
   date in the checklist.

## Meta business login [S36206]

- A login configuration fixes the token type, the assets and the
  permission list. Every permission on the list must be granted: if
  the client declines one, the app gets none. Say this before the
  client presses Connect; the fix is a narrower list, not a retry.
- Two token types: the user token is tied to the signed-in person
  and inherits what they can reach (use for actions on a click); the
  business integration system user token belongs to the client's
  business portfolio, covers only the assets the client picked, and by
  default does not expire (use for scheduled and reporting work).
  The client needs a business portfolio for the second.
- Removal paths: system user token, Business Settings, Integrations,
  Connected apps. User token, Facebook Settings, Business
  Integrations. Record both in the checklist for offboarding.

## Business Profile [S36207]

- Several owners, one primary owner. Only owners add or remove
  users; managers cannot. The primary owner cannot leave until
  ownership is transferred, and needs another owner or manager.
- A new owner or manager waits 7 days before they can delete the
  profile, remove users or transfer primary ownership: invite in
  week one.
- Invite by Google Account email; Google Groups cannot be added.
  Ask for manager; managers can still create location groups.

## Worked case

A bakery's link request sits for six days. The cause is item 7: the
client user who was sent it has standard access, and only an admin
accepts. The account manager asks the client for the admin's name.
The same bakery's Shopify request fails: the store already holds
two pending requests from other organisations and no code was used.
Fix: ask the owner for the 4-digit code and send the request with
it; the pending-request limits do not apply to a request with a code.

## Elsewhere

Email authentication files (SPF, DKIM, DMARC) are the CRM email pack's:
`skills/crm-email-specialist/SKILL.md`, email authentication.
