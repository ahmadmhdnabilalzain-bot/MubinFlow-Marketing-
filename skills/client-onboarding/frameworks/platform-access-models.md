# Platform access models

Verified: 2026-12-06. Read before asking a client for any access. Menu
names move; check the platform page in `sources.md` when a client
reports a screen that does not match.

## The rules that apply everywhere

0. **One click.** Every access starts as a Connect button in the app.
   The client is sent to the platform's own consent page, presses yes
   and picks the assets (for Meta: the Page, the Instagram account and,
   for campaigns, the ad account). The client is never asked to add a
   partner, invite an admin, open Business Manager, change a setting
   or share a login. Content service clients connect for posting.
1. The client entity owns every asset. The agency acts only on what
   the client's yes on the consent page allows, never as the owner.
2. Ask for the least the job needs, and write the reason in the
   `access-checklist`.
3. Use the platform's own sharing screen. Never ask for or accept a
   password, code or recovery detail: delegation to named users is the
   rule, and a shared login hides who changed what [judgment].
4. The client's owner login should have two-factor sign-in on. Meta
   requires it on the sharing portfolio [S1].
5. Ask for two owners or admins on the client side, so access survives
   one person leaving. Google warns that a single administrator can
   strand the account [S3].
6. After each grant, verify: log in as the agency user and confirm
   what you can and cannot see.

## Per platform

Limits, lapse and decline states for each platform below:
[access limits and states](access-limits-and-states.md).

Meta (ads management service)
- The client presses Connect, signs in on Meta's own consent page,
  says yes and picks the Page, the Instagram account and the ad
  account. Nothing else is asked: no partner, no admin invite, no
  Business Manager, no shared login.
- What the client needs first: a Meta business portfolio, a Page, and
  a card on the ad account. Where one is missing the app links the
  client straight to that one Meta screen; the agency does not create
  it for them.
- Ask for the consent to cover only what ads management needs:
  comments, messages, insights, and the ad account, because comment
  and DM replies belong to that service (4uo); it makes no organic
  posts, so no posting right is asked. The client can
  withdraw it on Meta at any time; record the date it was given.
- The agency never creates assets inside its own portfolio for the
  client. Only the owner of an asset can pick it on the consent page
  [S1].

Content creation and scheduling service (posting)
- The client presses Connect, says yes on the platform's own page and
  picks the accounts. The consent is for posting and read-only
  numbers: no comment replies, no ad account, no account settings, no
  messages. Record the date it was given.
- Every content client is connected: scheduling is part of the
  package, not a separate purchase (4ul).
- A client with several orders connects once, with the rights each
  service needs and no more.

**The one rule for adding us by hand** (4gm; other pages point here).
The Connect button comes first wherever one exists, and then the client
accepts nothing and adds nobody. Only for a platform, CMS or store with
no Connect button does the client invite us by hand, with the smallest
role, never a password; the message says that this is why, and the client
takes the role away when the order ends. The named-user routes for
Google, LinkedIn and TikTok below are for that case only.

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
- Page roles: super admin, content admin, analyst; one Page role per
  person. Only a super admin adds admins, and the person must be a
  1st, 2nd or 3rd-degree connection who follows the Page [S37809]
  [S37811]. Paid media roles sit beside them: Sponsored Content
  poster admin, Lead Gen Forms manager, Landing Pages admin; several
  can be given to one person [S37810][S37811]. Campaign Manager
  roles: billing admin, account manager, campaign manager, creative
  manager, viewer; each ad account must keep a billing admin [S13].
  Ask for content admin plus Sponsored Content poster and Lead Gen
  Forms manager as the plan needs, and campaign manager; the client
  keeps super admin and billing admin. Full list and what each role
  can do: [LinkedIn set-up](setup-other-platforms.md) section 4 and
  the platform-specs
  [LinkedIn file](../../platform-specs/organic/linkedin.md).
- Consequence: each agency user needs a verified personal profile; a
  connection of any degree up to 3rd is enough, so plan the follow
  and the invitation in week one, not at the first post [S37811]
  [S37812].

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
- We never edit DNS. Give the client or their administrator the records as
  type, host and value and check the result. No delegate access is asked
  for. Cloudflare DNS-only roles [S16] and GoDaddy delegate access [S17]
  are for the client's own administrator.
- The business should be the registrant and hold the registrar
  account [judgment]. We hold no domain (no hosting or domain sales).

## When the portfolio belongs to someone else

If an ad account is blocked and the portfolio that holds it belongs
to a previous agency or a relative's firm, the first step is the
owner-of-record table and a read-only or partner export request, not
a new account under the agency. Read
[blocked account recovery](../playbooks/blocked-account-recovery.md).

## When a client offers a password

1. Decline in one sentence: "We never take passwords; it protects
   you and us. Press Connect in the app and say yes on the
   platform's page; it takes a minute."
2. Point to the Connect button for that platform. Where the app has
   no Connect button for it yet, the account manager sends the
   platform's own steps and our identifier.
3. Where they are not confident, send the Connect steps again with
   the platform's own screenshots, in the language they prefer.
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
  days [S17]). Record request dates and remind every 24 hours.
- The client's previous agency still holds admin. Ask for a list of
  existing users and managers; request their removal by the client.
