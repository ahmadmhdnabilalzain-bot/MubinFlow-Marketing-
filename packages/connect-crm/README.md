# @payroll/marketing-connect-crm

Reads a client's contacts and deals from their own HubSpot or Zoho CRM,
writes a lead into either with its source and the basis it is held on,
and reads their Klaviyo lists and flows. `createCrmConnector(options)`
gives `readContacts`, `readDeals`, `writeLead`, `readLists` and
`readFlows`. Every answer is `ok` or a refusal with a code
(`src/call.ts`); the provider's words are data. Klaviyo is read only.

## The key

One key per client and provider, opened from Secrets for one call
(`keyRef(client, provider)`, purpose `platform-token` unless set). It
goes out only in the `Authorization` header (`Bearer` for HubSpot's
private-app token, `Zoho-oauthtoken` for Zoho, `Klaviyo-API-Key` for
Klaviyo) and is scrubbed from every message. No key: `not-connected`.
A 401 or 403 is `token-lapsed`.

A Zoho value may instead be the grant, as JSON: `refreshToken`,
`clientId`, `clientSecret` and `accountsUrl` (the data centre's
`accounts.zoho.*`). The access token is then renewed five minutes
before it ends and kept in memory only. Any refusal to renew that is
not a 429 or a server fault is `token-lapsed` and asks for a person,
with Zoho's own word. A grant that lacks a part is `not-connected`,
naming it; a plain token Zoho no longer takes says that no refresh
grant is sealed.

## What the pages say (read 2026-12-10)

- HubSpot (developers.hubspot.com, contacts guide and usage
  guidelines): list `GET /crm/v3/objects/contacts` (and `deals`),
  `limit` up to 100, next page in `paging.next.after`; write
  `POST /crm/v3/objects/contacts/batch/upsert` with `idProperty: email`
  (the page says partial upserts are not supported on `email`, so every
  lead sends all its fields); 429 when a limit is passed.
- Zoho CRM v8 (zoho.com/crm/developer/docs/api/v8): list needs
  `fields`, `per_page` to 200, `page_token` while `info.more_records`;
  `POST /Leads/upsert` with `duplicate_check_fields: ["Email"]`, and
  `trigger: []` so no workflow runs from our write. One API host per
  data centre: the host passes the `api_domain` of its token answer
  (`zohoApiDomain`); only an https `www.zohoapis.*` host is used.
- Klaviyo (developers.klaviyo.com, Get Lists and Get Flows): `revision:
  2026-10-15`, lists 10 a page, flows 50, cursor in `links.next`
  (followed only on `a.klaviyo.com` under the same path).

## What a lead write does, in order

1. Worker capability and idempotency key.
2. A first answer for the key replays; a key used for another lead is
   `idempotency-conflict`.
3. The basis: no `consent` block is `no-consent-basis`. `consent` needs
   when and how it was given; `contract` or `legitimate-interest` need
   the reason in words (10 to 300 characters). The package records the
   basis the client names; it does not judge it.
4. The shape: email, last name, phone in `+` form, source from our own
   list (`SOURCES`), optional source detail.
5. The key is opened; `pending` is written; one upsert on the email.
   A repeat with the key sends nothing. An answer lost on the way is
   `outcome-unknown` and is never sent again with that key.

Source and basis go into the client's own custom fields. The pages give
no standard fields for them, so the names are ours by default
(`HUBSPOT_FIELDS`, `ZOHO_FIELDS`) and the host may rename them
(`hubspotFields`, `zohoFields`). The client creates them first; a
missing field is the provider's refusal, passed on. HubSpot's own
"legal basis" property has a fixed list of values we did not use. In
Zoho, point `source` at `Lead_Source` only if its picklist holds our
source words.

## Not found in the pages (so guarded)

Whether HubSpot's upsert answer marks a record new (read as `created`
or `updated` when it does, else `written`); a time to wait after 429
(ours: one minute, `waitMs`); Retry-After on any of the three; the
Zoho API hosts beyond `.com` (taken from the token answer).

## Tests

Only stand-ins: a scripted provider behind the `Http` seam, an
in-memory host, keys made at run time. Nothing calls a provider.

## Fake-lead filter

`screenLead(client, { email, phone?, firstName?, lastName?, country?,
formMs?, at })` scores a lead 0 to 100 with reasons in words. At 50 or
more the lead is held: `heldLeads(client)` lists it for the client,
`releaseLead(cap, client, id)` hands it on once they decide. Nothing is
dropped. `writeLead` screens every lead first, after the basis and
shape checks and before any key or request: a held lead is kept whole
with its reasons, answers `held: true, written: false` and sends
nothing. `releaseLead` (worker capability) then writes it with its
own idempotency key; a failed write puts it back on the list. A lead
only screened by `screenLead` is handed back whole.

Signals: phone validity and country (libphonenumber-js, MIT), UAE line
type (mobile and landline pass; internet-calling, toll-free and
premium lines raise it), disposable email domains
(`disposable-email-domains`, MIT as its package states; its list is
community-gathered, so refresh it with the package), repeated email or
phone within a day (kept as hashes), empty or nonsense names, and a
form sent faster than a person types (`formMs`, measured by the host).
Nothing reads the browser or device. These are signals, not proof: a
flagged lead can be real, which is why it is held and listed.
