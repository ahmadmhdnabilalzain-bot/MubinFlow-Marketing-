# Platform access models

Verified: 2026-12-06. Read before asking a client for any access. Menu
names move; check the platform page in `sources.md` when a client
reports a screen that does not match.

## The rules that apply everywhere

1. The client entity owns every asset. The agency is a partner or a
   named user, never the owner.
2. Request the least level that does the job, and write the reason in
   the `access-checklist`.
3. Use the platform's own sharing screen. Never ask for or accept a
   password, code or recovery detail. UK NCSC guidance says delegation
   should be used instead of sharing accounts wherever possible
   [S18], and NIST guidance puts credential sharing outside what a
   subscriber should do [S19].
4. The client's owner login should have two-factor sign-in on. Meta
   requires it on the sharing portfolio [S1].
5. Ask for two owners or admins on the client side, so access survives
   one person leaving. Google warns that a single administrator can
   strand the account [S3].
6. After each grant, verify: log in as the agency user and confirm
   what you can and cannot see.

## Per platform

Meta (business portfolio)
- Only a person with full control of the portfolio can share assets
  with a partner; the agency needs its own portfolio and gives its ID
  [S1]. Path: Business Suite, Settings, Users, Partners, Add [S1].
- Levels: full control (manages everything, cannot share onward) or
  partial access (named tasks such as creating content or managing
  ads) [S1]. Ask for partial access to the page, ad account and
  dataset; ask for full control only where a task cannot be done
  otherwise [judgment].
- Only the owner of an asset can share it onward [S1]. If the client
  has no portfolio, they create it; the agency never creates assets
  inside its own portfolio for the client.

Google Ads
- The agency manager account sends a link request to the client's
  customer ID; the client admin accepts [S2]. An account has one
  direct manager [S4]; ask whether another agency is linked first.
- Levels: email only, read only, standard, admin [S3]. Request
  standard. Keep admin and billing with the client. Admin accepts
  link requests and can unlink managers [S3].

Google Analytics 4
- Roles: Administrator, Editor, Marketer, Analyst, Viewer; effective
  permission is the most permissive across account and property
  [S5]. Request Editor for set-up work, then drop to Marketer or
  Analyst for steady state [judgment]. Ask the client to keep an
  Administrator.
- Set event data retention to 14 months, the longest on standard
  properties; it needs the Editor role [S6].

Search Console
- Types: verified owner, delegated owner, full user, restricted user,
  associate; a property needs at least one verified owner [S7].
  Request full user. A client owner adds the agency by Google
  account email under Settings, Users and permissions [S7].

Google Business Profile
- Owner and manager roles; only owners add or remove users, and only
  one owner is primary [S8]. Request manager. A new user waits seven
  days for full features, so invite in week one [S9]. A primary owner
  cannot remove themselves before transferring [S8].

TikTok
- Business Center members are Admin or Standard; only admins assign
  assets [S10][S11]. The client shares via Partners, Share assets,
  and names the ad account permission level [S11]. Ask for Operator
  on ad accounts and Analyst for reporting-only users [S11].

LinkedIn
- Page roles: super admin, content admin, analyst; only a super admin
  adds admins, and the person must be a connection who follows the
  Page [S12]. Campaign Manager roles: billing admin, account
  manager, campaign manager, creative manager, viewer; each ad
  account must keep a billing admin [S13]. Ask for content admin and
  campaign manager; the client keeps billing admin.
- Consequence: each agency user needs a personal profile connected to
  the client contact, so plan connection requests early [S12].

Shopify
- Collaborator access: the agency submits a request using the store's
  collaborator request code; the owner or an administrator approves
  and assigns permissions [S14]. Collaborators cannot hold the
  Administrator role [S14]. Ask for permissions per task (products,
  analytics, marketing apps), not a blanket grant [judgment].
- The menu path to the code differs between sources; tell the owner to
  look under Users settings [S14].

WordPress
- Roles: Administrator, Editor, Author, Contributor, Subscriber [S15].
  Only Administrator can install plugins and themes [S15]. Request
  Editor for content work. Request Administrator only for a dated
  technical task, then demote [judgment]. Use a named account per
  person, never a shared one.

Domain and DNS
- Ask for delegate or member access at the registrar or DNS host, not
  the owner login. Cloudflare has DNS-only roles that can be scoped
  to chosen domains [S16]; GoDaddy delegate access hides payment
  methods and passwords from the delegate [S17].
- The business should be the registrant and hold the registrar
  account [judgment]. If the agency holds a domain, record it as an
  exception and move it before the contract ends.

## When the portfolio belongs to someone else

If an ad account is blocked and the portfolio that holds it belongs
to a previous agency or a relative's firm, the first step is the
owner-of-record table and a read-only or partner export request, not
a new account under the agency. Read
[blocked account recovery](../playbooks/blocked-account-recovery.md).

## When a client offers a password

1. Decline in one sentence: "We never take passwords; it protects
   you and us. I will send the two-minute sharing steps for that
   platform instead."
2. Send the exact steps and our identifier (portfolio ID, manager
   ID, agency email) from the `access-checklist`.
3. Where they are not confident, send the click path again with the
   platform's own screenshots, in the language they prefer.
4. If a platform has no delegated route (a small registrar, a legacy
   system), escalate to the account manager. The fallback is a
   named user the client creates under their own account with
   multi-factor sign-in on, never a shared login [judgment].
5. If a password was already sent in chat or email, tell the client
   to change it now, delete the message, and log the event without
   the credential.

## Failure modes

- Access granted to a personal employee profile of the agency who
  later leaves. Grant to the agency entity or a monitored shared
  mailbox where the platform allows it.
- Access granted at the wrong level and nobody checks. Always verify.
- Pending invitations that expire (GoDaddy invitations expire in
  days [S17]). Record request dates and chase on day 3.
- The client's previous agency still holds admin. Ask for a list of
  existing users and managers; request their removal by the client.
