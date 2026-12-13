# Server-side conversions

Sends a conversion from the server to Meta (Conversions API) and
Google Analytics 4 (Measurement Protocol), so a sale or lead is counted
when the browser tag is blocked or the page closes early.

## What it does

- One event shape (`ConversionEvent`), mapped for each platform.
- **Event ids.** Meta keeps one of two events that share an event name
  and an `event_id`: give the server the id the browser pixel used.
  GA4 does not read an event id; it de-duplicates a purchase by
  `transaction_id`, so the browser and the server must send the same
  one. Pass the GA client id and session id from the browser.
- **Hashing.** Contact fields are normalised, then hashed with SHA-256,
  as each platform specifies: email trimmed and lower-cased (GA4 also
  drops dots in Gmail addresses), phone as digits with the country
  code (UAE `050...` becomes `97150...`), names and places lower-cased
  and stripped. A field that is empty after cleaning is left out.
- **Consent.** `sendConversion` sends nothing unless consent is
  recorded as granted: Meta needs `ad_storage` and `ad_user_data`; GA4
  needs `analytics_storage`. Contact fields go only with `ad_user_data`.
  Missing or partial consent counts as denied. The state uses the four
  Google consent-mode names, the same shape the site banner writes.
  `fromSiteConsent` turns the site banner's stored choice (read by
  `consent.fromCookieHeader`) into those names: analytics gives
  analytics_storage, marketing gives the three ad names, undecided is
  denied.
- **Age limits.** Meta drops events over seven days old, GA4 over 72
  hours: older events are skipped with a reason, not sent.

## Use

```ts
const out = await sendConversion(event, consent, cfg, http);
// [{ platform: "meta", status: "sent", http: 200 }, ...]
```

`http` is a seam: tests pass recorded answers. The access token and API
secret come from the caller's config; none is stored here.

## Not claimed

No claim of compliance, certification or regulator acceptance. This
package applies the consent state it is given; the lawful basis and the
banner wording are decisions for the business.

## Tests

Nothing is sent in tests. `pnpm --filter @payroll/marketing-conversions
test` runs recorded answers against fixtures.

Method from two Apache-2.0 projects, see `NOTICE`.
