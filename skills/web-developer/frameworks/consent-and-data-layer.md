# Consent and the data layer

Use when deciding what may fire, setting up a consent banner, or
designing what the page pushes to the tag manager.

Verified: 2026-12-06

## Consent mode essentials

- Four signals: `ad_storage`, `analytics_storage`, `ad_user_data`,
  `ad_personalization`. [S15]
- Set `default` before any tag command and `update` after the visitor
  chooses. Consent mode does not remember choices; the banner must
  store and replay them on every page. [S15]
- `wait_for_update` (milliseconds) lets an asynchronous banner answer
  before tags read the state; Google's example uses 500. [S15]
- Defaults can differ by region with ISO 3166-2 codes; the most
  specific region wins. [S15]
- With `ad_storage` denied, requests still carry the page URL with
  click parameters unless you set `ads_data_redaction`. [S15]
- The two newer signals were added in November 2023. [S15][S70] A
  UAE-only advertiser serves the same default as any other region;
  the compliance pack decides whether to set them. [judgment]

```js
window.dataLayer = window.dataLayer || [];
function gtag(){ dataLayer.push(arguments); }
gtag("consent", "default", { ad_storage: "denied",
  analytics_storage: "denied", ad_user_data: "denied",
  ad_personalization: "denied", wait_for_update: 500 });
// after choice:
gtag("consent", "update", { analytics_storage: "granted" });
```

Checked: ES2015 syntax; command names match Google's guide. [S15]

## What waits for consent

Decide with the client and the compliance owner; the working default
in this agency is [judgment]:

| Item | Before choice |
|------|---------------|
| Strictly necessary (session, cart, security) | Allowed |
| Page rendering, fonts from your own host | Allowed |
| Analytics cookies and identifiers | Wait |
| Ad pixels, remarketing tags | Wait |
| Embedded video, maps, chat that set cookies | Wait or facade |
| A/B test assignment cookie | Wait unless necessary |

Read the table as "item: state". The UAE personal data law and
platform policies decide the final rules; see the
[compliance](../../compliance/SKILL.md) pack. Do not state or imply
that a banner makes a site compliant.

## Banner build rules

1. Load the banner script first and without waiting for the tag
   manager. Done when it appears before any tag fires.
2. Offer accept and reject with equal visual weight by default [judgment]
   and Arabic and English text; the banner follows the page `dir`.
3. Store the choice in a first-party cookie or storage; replay it
   with an `update` before the tag manager reads state on later pages.
4. Provide a link to change the choice from every page's footer.
5. In basic mode (the default, below) Google tags do not load until the
   banner is answered; Google may then be unable to verify consent and
   data can be lost. That is the accepted cost until the client's
   lawyer accepts advanced mode in writing. [S70]

## Prominence of Reject

Whether Reject must match Accept is a published-rules question for the
client's legal adviser; the developer asserts no rule. Flag a weaker
Reject to Legal with the page and the observed difference (size,
colour, position, clicks to refuse). Write a test that records the
clicks to accept and to refuse and fails on any difference the client
has not agreed in writing. Cite the regulator's guidance only after
reading it, else `[unverified]`. Full steps and an invented case:
[consent and trust design](consent-and-trust-design.md).

## The data layer

1. One object per event: `event` plus flat parameters. Initialise the
   array before the container snippet; never overwrite it. [S16]
2. Variables last for the current page only; push again on each page.
   [S16]
3. Keys are quoted and case sensitive. Agree names with the
   marketing-analyst once, in the plan; see
   [measurement](../../measurement/SKILL.md).
4. Late pushes may not be visible to the next event; give each push an
   `event` name and trigger on it with a Custom Event trigger. [S16]
5. Never push personal data (name, phone, email) into the data layer
   in clear text unless a tag needs it for hashed matching; if so,
   hash first or send from the server. [judgment]

## Failure modes

- Banner closes without setting `update`, so tags stay denied.
- Pages cached with a consent state baked in.
- The banner's "reject" still lets a CMS plugin set analytics cookies:
  check cookies in the browser's storage panel after rejecting.
- Consent choices not shared across `ar` and `en` subfolders: same
  origin, same cookie; check.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

- **Consent mode "basic", or "advanced"**: basic (no tag loads before a
  yes) by default; advanced (tags load and send cookieless pings while
  denied) only after the client's lawyer accepts the pings in writing,
  which suits a high-traffic site. Check Google's page that day for what
  each mode sends [S15].
- **Banner from the CMP vendor, or custom**: a vendor CMP when the
  client runs several tags and needs a consent log; custom only for a
  site with one or two tags and a developer who will maintain it.
- **Data layer first, or tags on the page**: data layer for any site
  with more than two tags; pushing events straight into each vendor's
  script breaks the day a tag is swapped.
- **Default region rules**: one global denied default for a UAE-only
  advertiser unless the compliance pack states otherwise.
- **Trap**: a banner that records the choice but never replays
  it on the next page, so tags fire denied or, worse, granted by habit.
  Test with a second page load and a cleared cache.
