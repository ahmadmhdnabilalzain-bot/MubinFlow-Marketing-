# Set-up: Google properties, links and roles

Verified: 2026-12-13; GA4, Tag Manager, Search Console and Ads link
rows re-read 2026-12-14 [S12153 to S12156]. Read when a client has no
Google assets, has them in a mess, or an agent must say exactly where
to click. Menu names move:
the sources are the vendor pages; a screen that does not match is
reported, not guessed. Access rules stay in
[platform access models](platform-access-models.md): the client's
entity owns every asset, one Connect click comes first, no password is
ever taken. Where Connect does not reach a step, write the click path
below in plain words for the client's own administrator.

Map: order of creation (1); each asset (2 to 7); links (8); roles (9);
the order that fails (10); choosing (11).

## 1. Order of creation

Rule: create in the order owner, measure, link, then spend.
1. A Google account the client owns, on a business address (not a
   staff member's private one), with 2-step verification on.
2. Search Console and the Business Profile (they prove ownership).
3. GA4 property and data stream; then Tag Manager container.
4. Google Ads account (a manager link request from the agency).
5. Links: Ads to GA4, Ads to Search Console, Merchant Center to Ads.
6. Conversion actions and the audit (see
   [tracking audit](../checklists/tracking-audit.md)).
Starting point: two owners on every asset (the second is a second
company address). Depart when the client is a sole trader with one
address: use one owner and a recovery contact written in the file.
Trap: the agency creates the asset in its own login "to save time".
It then owns the history and the client cannot leave cleanly.

## 2. Google Ads account

- Client side: ads.google.com, sign in as the client's owner, create
  the account in Expert Mode, no campaign, set time zone and currency
  now: neither can be changed later [unverified].
- Link: agency manager account sends a link request to the 10-digit
  customer ID (one ID per line for several accounts); someone with
  admin access to the client account accepts it, under Admin, Access
  and security, "Link request" [S12156]. One direct manager per
  account, so ask first whether another agency is linked.
- Auto-tagging on (Admin, Account settings): the GCLID is the click
  identifier website and offline conversion tracking depend on [S5602].
- Payments: the client's payment profile, in the client's legal name.
  Google asks for matching business documents when it verifies [S5601].
Choosing: Expert Mode with no campaign fits every agency-run account
because the account exists before any ad does. Smart campaign set-up
does not fit: it hides settings (conversion goals, networks) the audit
needs and makes a campaign on the way in.

## 3. GA4: account, property, stream

- analytics.google.com, Admin, create the account named for the client
  entity, then the property (time zone and currency as in Ads), then a
  Web data stream for the live domain [S12153].
- Time zone and currency are chosen on the property. GA4 lets you
  change the time zone later, but only data from then on moves: expect
  a flat spot or a spike in the reports at the change [S12153]. A zone
  with daylight saving adjusts by itself; the UAE has none, so the
  choice is Gulf Standard Time. Set the same zone as Ads so day totals
  reconcile.
- Keep one property per business and one stream per domain. Two
  domains that share one checkout (shop and payment host) need
  cross-domain set-up: measurement pack,
  [GA4 property set-up](../../measurement/ga4-property-setup.md).
- Roles: Editor for set-up, Marketer or Analyst for steady state;
  Administrator stays with the client. Settings: measurement pack,
  [GA4 data settings](../../measurement/ga4-data-settings.md).
- Importing GA4 goals into Ads cannot carry enhanced conversions: use
  an Ads conversion action built from the Google tag instead [S5600].
Trap: a stream built on the staging domain, or on the wrong region
property with a different time zone from Ads, so day totals never
reconcile. Check both time zones at creation.

## 4. Tag Manager

- tagmanager.google.com: account for the client entity, one web
  container for the domain. The client holds Publish rights; the
  agency holds Approve on the container (not on the account). The
  levels are: Read; Edit (workspaces and edits, no versions); Approve
  (adds versions, no publish); Publish (everything) [S12154]. Account
  level is only Admin or User.
- Never run the client's Tag Manager on one shared login or on an
  agency-owned Google account: Google cannot add users for you if
  every admin is lost, so keep two named admins on the client's own
  accounts [S12154].
- Install the container snippet through the CMS's own field, not a
  pasted script in two places (a double install doubles every tag).
- Consent default and the consent tags: measurement pack,
  [GTM consent mode](../../measurement/gtm-consent-mode.md).
Choosing: Tag Manager fits any site where more than two tags fire or
the agency will change tags weekly. A site with the Google tag only,
a platform plugin for the pixel and no developer fits direct tags: a
container adds a place for something to break and no benefit.

## 5. Search Console

Exact forms, verification rules, limits and the `sites.list` check are
in [Search Console set-up](setup-search-console.md); in short:
- Add a Domain property (`sc-domain:client.ae`) and verify by one DNS
  record when the registrar is reachable [S37800]. It covers every
  subdomain and both protocols [S37801].
- Use a URL-prefix property (HTML tag, HTML file, GA4 or Tag Manager)
  only when the registrar login is unreachable; it misses other
  subdomains.
- Keep ownership with the client; the agency is added as Full user
  only where there is no Connect button yet (4gm). The
  verification token must stay in place for good: removing it drops
  verification [S37800].
- Two owners, not one: if every verified owner loses access, every
  user loses the property [S37800]. A verified owner is removed by
  deleting that owner's token, which is how to cut a former agency
  [S37802]. A site on WordPress, Wix or Shopify may have a built-in
  verification route: read the host's own help first [S37800].
Choosing: Domain property fits when the registrar is reachable and
the client wants all subdomains (booking, shop, blog). URL prefix fits
a single path or a platform that gives no DNS access (hosted builders),
and it misses other subdomains.

## 6. Business Profile (UAE local businesses)

- Search the business name and city first: an unclaimed or duplicate
  profile is claimed, not recreated [S5607].
- Verification options are chosen by Google by business type, public
  information and region and cannot be changed; video verification is
  recommended when offered, and a live video call needs the team at
  the premises within opening hours [S5607].
- A phone code cannot arrive through an automated phone menu: use a
  mobile or a line a person answers [S5607]. The client's owner keeps
  Primary owner; the agency is a Manager.
- The licence name and the profile name must agree (trade licence
  trade name): a mismatch is the usual cause of a suspension and is
  read with [uae.md](../uae.md) on trade names.
Trap: service-area businesses (home care, mobile car wash) that show a
home address. Hide the address and set service areas.

## 7. Merchant Center and YouTube

- Merchant Center (shops only): claim the website domain, add the
  feed, link to Ads. The domain claim needs the same ownership proof
  as Search Console. Product rules sit in the ecommerce pack.
- YouTube: the channel is a brand account with the client's owner as
  primary owner; the agency is a Manager. Linking the channel to Ads
  lets the account use video views as audiences.

## 8. Links and what each unlocks

- Ads to GA4: shares audiences and imports key events; confirm the
  link shows "linked" on both sides.
- Ads to Search Console: organic and paid query reports side by side.
- Ads to Merchant Center: shopping and PMax feed.
- GA4 to BigQuery: a separate link with its own choices (daily or
  streaming, cost, sandbox expiry): see
  [GA4 to BigQuery](setup-ga4-bigquery.md).
- Data Manager (Ads, Tools, Data manager): where first-party data
  from files, BigQuery or a CRM is connected once and activated for
  conversion import and audiences [S5603].
Trap: linking to a property the client does not own, or the agency's
test one. Read the property ID against the client's list.

## 9. Roles to ask for

- Ads: Standard for the agency; Admin and billing stay with the client.
- GA4: Editor, then Marketer or Analyst. Tag Manager: Edit, Approve.
- Search Console: Full. Business Profile: Manager. Merchant Center:
  Standard.
- Two client administrators on every asset, one of them a second
  person. A single administrator who leaves strands the account.

## 10. What fails in practice

- Verification codes sent to a landline nobody answers: use the
  mobile before starting, not after.
- A client's former agency still holds Owner on GA4 or Tag Manager:
  read the user list first
  ([remove a former agency](../playbooks/remove-a-former-agency.md)).
- A manager link accepted for the wrong customer ID: compare the ID in
  the client's own account before accepting.

## 11. Choosing, in one place

Start from what the client already has. Nothing exists: follow 1 in
order. Assets exist and an agency held them: audit first, move
ownership to the client, then link. Assets exist and are the client's:
add users, link, audit. A regulated brand (clinic, finance): do not
create any asset until the licence and trade name are confirmed, since
the profile and the ad account carry them.

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
