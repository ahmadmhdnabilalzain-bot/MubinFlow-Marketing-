# Google connector (read only)

Three adapters on one door (`src/call.ts`). Nothing writes. Keys come
only through the Secrets port by a name the host chooses and go out in
the `X-Goog-Api-Key` header, never in an address. No key: refuses
`not-connected` naming the secret. Tests use a scripted HTTP seam;
`tests/live.test.ts` runs only with `MARKETING_GOOGLE_LIVE=1`.

- **Places** (`src/places.ts`): the field library's maps source from
  Text Search (New). Name, place id, rating, count, price level,
  status, website, types. The terms let only the place id be kept
  (`src/places-terms.ts`: `keepable`); the rest is for the run.
- **YouTube** (`src/youtube.ts`): the public figures port for
  `youtube`: a channel by handle and its recent films.
- **PageSpeed** (`src/pagespeed.ts`): laboratory figures and, where
  the answer has them, real-visitor figures, with what was not given.

Only the Places pages show the header. The YouTube and PageSpeed pages
show only `key=`, so those two refuse (`not-offered`) until the host
sets `headerRead` after the live proof; PageSpeed may instead run
`keyless` (its page says a key is optional). Limits, prices and the
address and day each was read are data in `src/limits.ts`.

## Relay

With `MARKETING_GOOGLE_RELAY` set to the relay's https address, every
call goes to `<relay>/<google-host>/<path>` (`src/relay.ts`). Then this
package opens and sends no key, needs no stored key, and does not wait
for the header proof: the relay supplies the key header. Unset, the
calls go straight to Google as described above. The address is
configuration only and is never written into the repository. A value
that is not an https address throws.

## Google Ads (read only)

`src/gads-*.ts`, API v26 (read 2026-12-10; sunset November 2027). Same
OAuth path as the other readers (scope `adwords`), plus an optional
sealed developer token (`developerTokenRef`; Google ended developer
tokens on 2026-09-09, so it is sent only when set) and an optional
`loginCustomerId`. Only two calls can leave: the account list and a
`googleAds:search` of a fixed query (`gads-query.ts`). Reads: accounts,
a manager's client tree, campaigns, ad groups, keywords, search terms,
and spend and conversions by day. Money is in whole micros and in
currency units; the by-day totals are summed in micros.

### Build plan and search-term waste (data only)

`gads-plan.ts` checks a search campaign plan (Google's ad limits);
`gads-build.ts` turns a ready plan into the ordered operations it would
make, campaign and ads PAUSED, `applied: false`; `gads-print.ts` prints
each one. `gads-waste.ts` reads search-term rows and proposes negatives
for spend with no conversion, unwanted intent and brand leaking outside
the brand campaign. None of it sends: the gate in `gads-auth.ts` still
allows only the two read calls, so a write needs a separately approved
writer. Written in our own code; no dependency added.
