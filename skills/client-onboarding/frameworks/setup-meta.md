# Set-up: Meta business portfolio, assets, verification, WhatsApp

Verified: 2026-12-13. Read when a client needs Meta assets built or
repaired, or a screen must be described step by step. The campaign
build lives in the ppc-specialist pack (`meta-account-setup` and
`meta-campaign-build` playbooks); this file is the ground under it.
Access rules: [platform access models](platform-access-models.md).

Map: portfolio (1); security (2); assets (3); domain and pixel (4);
business verification (5); WhatsApp (6); system user (7); fails (8);
choosing (9).

## 1. The business portfolio

- The client's owner makes the portfolio from their own Facebook
  profile (business.facebook.com, Create a business portfolio) and
  names it with the trade-licence name [unverified]. A portfolio made
  by an employee's second profile belongs to that profile in practice.
- One portfolio per client entity. Two brands under one licence share
  it; two licensed companies get two.
- Add the agency as a partner only if the client insists on the
  partner route; the default is the app's Connect consent
  ([access models](platform-access-models.md)). Never create the
  client's assets inside the agency's own portfolio.
Trap: a personal profile that is the sole admin. If that person leaves,
the portfolio is stranded. Two admins from day one.

## 2. Security first

- Turn on two-factor sign-in for the owner, then require it for
  everyone in the portfolio (Security Centre in the portfolio
  settings) [S5622]. Meta's page names the requirement; the click
  path is [unverified]: read the screen.
- Keep recovery details (phone, backup codes) in the client's own
  record, never with the agency.
Departure: none; this is not optional on a portfolio that holds ads
and payment methods.

## 3. The four assets

1. Facebook Page: created by the client owner or claimed from an
   existing one; category and licence name set before ads.
2. Instagram professional account (business or creator), connected to
   the Page. A personal account cannot run ads in the portfolio.
3. Ad account: created inside the portfolio, time zone and currency
   chosen at creation and fixed afterwards [unverified]; the payment
   method is the client's.
4. Dataset or pixel for website events (step 4).
Order: Page, Instagram, ad account, dataset. Assign each asset to the
people who need it with the narrowest task rights (manage campaigns,
not manage the portfolio).

## 4. Domain and pixel

- Domain verification: Brand Safety, Domains in the portfolio; verify
  by a DNS TXT record or a meta tag [unverified]. Verify the registered
  domain, not each subdomain. Aggregated measurement and link-click
  attribution lean on a verified domain.
- Pixel (dataset): create in Events Manager, install by the store
  plugin, tag manager or head code, never two at once (a plugin and a
  manual snippet fire every event twice).
- Browser event plus server event for the same action must share an
  event ID and name, or Meta counts two: pairing by `event_id` and
  `event_name` is the recommended way; the second way uses `fbp` and
  `external_id` and only removes a server event that follows a browser
  event within 48 hours [S5610]. The set-up detail lives in the
  performance-lead `conversion-setup-by-platform` framework.
Choosing: the partner plugin fits a store on a supported platform and
a client with no developer. Tag Manager fits an agency that changes
events often. Server-side only fits a site where browsers block the
pixel and a developer can keep the server job running; it does not fit
a brochure site, since the maintenance costs more than it returns.

## 5. Business verification

- Required for some features (higher API access, some messaging
  limits, partner access) and a faster path through some ad reviews.
  What triggers it changes: read the notice Meta shows [unverified].
- Documents in the UAE: the trade licence, and proof of the same
  address and phone (utility bill or bank letter) [unverified]. The
  legal name, address and number typed into the portfolio must equal
  the licence. A mismatch of one character or a free-zone name against
  an onshore name fails it.
- A confirmation code comes by phone, email or domain; the phone must
  be answered by a person.
Depart: do not start verification for a client who needs only a boosted
post and one campaign. Start it before WhatsApp API work, since
messaging features lean on it.

## 6. WhatsApp: app and platform

Two different products: the free WhatsApp Business app on a phone, and
the WhatsApp Business Platform (Cloud API) for a system or a vendor.
- App: a phone number that can receive the code, a profile, catalogue,
  quick replies. It fits a shop with one or two staff and under about a
  hundred chats a day [judgment].
- Platform: needed for templates, a CRM link, automation and click to
  WhatsApp ad reporting through the API. Embedded Signup is the flow
  where the client signs in, accepts terms, verifies the number and
  enters a display name, and the vendor receives the account and
  phone-number IDs and a token code [S5615]. The client owns the assets
  and keeps full access in WhatsApp Manager; a vendor cannot restrict
  that [S5615].
- Meta is splitting the account model into a WhatsApp account (number
  and identity) and a Messaging account (templates, billing,
  webhooks); existing IDs keep working [S5615]. Re-read before quoting
  IDs.
- A number registered on the app must be migrated or used with the
  coexistence route: it cannot be on the app and the platform at once
  without that route [S5615] (see the page for the current rule).
- Developer route for an in-house build: a Meta app with the WhatsApp
  use case, linked to the portfolio, a test number, then a real number
  [S5616].
Trap: the display name must match the brand people know; a name that
differs from the website is refused. Read the number's quality rating
before sending volume.
Choosing: the app fits a small shop. The platform through a vendor fits
a clinic or school with enquiry volume, several agents and a CRM. A
self-built Cloud API integration fits only a client with an engineering
team; for anyone else the vendor is the cheaper hour.
Costs and message categories: ppc-specialist `whatsapp-message-costs`.

## 7. A system user for server events

- For server-side events the portfolio holds a system user and its
  access token (Business settings, System users) with the dataset
  assigned [S5612]. Tokens go to the engineering side through the
  platform's secret store, never in a document or chat.
- Meta's staged goals: one event sent with the system user's token,
  then automated events, then enough funnel events to be treated as
  fully onboarded; then raise match quality [S5612].

## 8. What fails in practice

- Page admin is the former agency: ask the client to remove them
  ([remove a former agency](../playbooks/remove-a-former-agency.md)).
- Ad account disabled at creation because the payment card is a
  prepaid one in another name: use the client's own card.
- Instagram connected to the wrong Page: disconnect in Page settings
  and reconnect with the Page admin signed in.

## 9. Choosing, in one place

Existing portfolio with a clean user list: audit and add. Portfolio on
a staff member's profile: add the owner as admin, then move assets.
No portfolio: owner creates it, two admins, two-factor, then assets.
A client who wants only WhatsApp messages: Embedded Signup path; skip
the ad account until ads are bought.

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
