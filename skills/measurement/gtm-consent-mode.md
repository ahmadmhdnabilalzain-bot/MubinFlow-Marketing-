# Consent mode v2 in GTM, and how it applies to UAE clients

Verified: 2026-12-13. Technical settings are from Google's pages. This
file states no legal position and no compliance claim; what the law
requires of a UAE business is for the compliance pack and the client's
adviser ([compliance](../compliance/SKILL.md)).

Use when a client has a banner or wants one, when a CMP is installed,
or when Google tags must change behaviour with a visitor's choice.

## Map

Sections in order: what consent mode does; the four types; basic and
advanced; the default and update calls in GTM; per-tag checks; region
scoping; url_passthrough and ads_data_redaction; the UAE decision;
testing; failure modes.

## What it does

Consent mode passes a visitor's choice to Google tags, which then
adjust: with consent denied, tags that fire do not store cookies and
send cookieless pings; Google Analytics fills gaps with behavioural and
conversion modelling [S4120]. It does not provide a banner; a CMP or
your own code does that [S4120].

Tags with built-in consent checks: Google Analytics, Google Ads
(conversion tracking and remarketing), Floodlight, Conversion Linker
[S4120]. Other tags need the Consent Settings checks added by hand
[S4121].

## The four consent types

- `ad_storage`: advertising cookies or device ids [S4124].
- `analytics_storage`: analytics cookies [S4120].
- `ad_user_data`: sending user data to Google for advertising [S4122].
- `ad_personalization`: personalised advertising [S4122].
- Conflict: if `allow_ad_personalization_signals` and
  `ad_personalization` disagree, personalisation is off [S4122].
- Other storage types for custom tags: `functionality_storage`,
  `personalization_storage`, `security_storage` [S4121].
  (the page's list was re-read on 2026-12-14; see below).

Google's v2 notice is addressed to publishers in another region
[S4122]. For a UAE-only audience, sending the v2 signals is a design
choice of the client; they are still how a CMP tells Google what the
visitor chose.

## Basic and advanced

- Basic: Google tags do not load until the visitor uses the banner;
  nothing reaches Google before; no modelling [S4124].
- Advanced: tags load on open with defaults (often denied), send
  cookieless pings, and upgrade when consent is granted [S4124].
- Best practice from Google: load tags in all cases, set the default
  before any measurement command, show the choice at once, update on
  the visitor's choice, and give a choice per storage type [S4120].
- Decision rule: basic mode (no tag loads before a yes) until the
  client's lawyer accepts cookieless pings in writing; advanced mode is
  allowed after that. Ask for the answer at intake and record it in the
  tracking plan [judgment].
- Cost of basic: no modelled data; consent-denied visits vanish. Cost
  of advanced: pings leave the site before a choice; some clients'
  advisers disallow that. Do not choose for them.

## Default and update in GTM

- The default must run before any tag that measures, on every page
  [S4123]. In GTM that is a tag on the **Consent Initialization - All
  Pages** trigger, which fires before every other trigger [S4121].
- Use a CMP template from the Community Template Gallery that calls
  `setDefaultConsentState` and `updateConsentState` [S4123], or your
  own template using those APIs [S4123].
- `wait_for_update` (milliseconds) lets an asynchronous banner call
  update before tags send [S4123]. Default 500 is the documented
  example [S4123]. Trap: a value of 0 or none sends the page_view
  while consent is still `denied`, so the first page is lost.
- Update call fires when the visitor chooses, and again on every page
  load from the saved choice (read the CMP cookie). Trap: update only
  on click; a returning visitor who accepted last week is treated as
  denied on each new page.
- Consent Overview: Admin, Container settings, Enable consent overview;
  the Tags list then shows each tag's checks [S4121].

## Per-tag checks

Tag, Advanced Settings, Consent Settings [S4121]:
- Built-in checks: leave as designed; in basic mode, the default here, also
  require consent on Google tags so none loads before a yes.
- Additional Consent Checks: **Not set** (default), **No additional
  consent required**, or **Require additional consent for tag to
  fire**; the tag fires only if every listed type is granted [S4121].
- Rule: every non-Google tag (Meta pixel, TikTok, Snap, Clarity)
  gets "Require additional consent" with `ad_storage` or
  `analytics_storage` as fits; each tag is marked, none left Not set
  [S4121][judgment].

## Regions

Scope defaults to the regions where a banner is shown, so that other
regions are not denied by default [S4123]. A UAE-only site can set one
default for all. A site that also serves other markets: UAE only is
this agency's scope (LEDGER 4fq); do not add another market's rules
here. Use the client's own region list only if they supply it.

## url_passthrough and ads_data_redaction

- `ads_data_redaction` true with `ad_storage` denied: Ads click ids in
  requests are redacted [S4120]. Set via `gtagSet` [S4123]. Read
  2026-12-14 [S31415]: Google Ads and Floodlight tags redact the ad
  click identifiers in their network requests and send them through a
  domain without third-party cookies (the page's example is
  `pagead2.googlesyndication.com`). With `ad_storage` denied and no
  redaction, the data sent still holds the full page URL with any ad
  click parameters. The setting does nothing when `ad_storage` is
  granted or when no consent command is used.
- With `url_passthrough` the parameters that may be appended to
  links are `gclid`, `dclid`, `gclsrc`, `_gl` and `wbraid`; make
  redirects pass them, and make analytics tools ignore them in page
  URLs [S31415]. Set it the same way on every Google tag and
  destination tag [S31415].
- Call `update` on the page where consent is granted: a page that
  loads denied and reloads granted can lose data points, and many
  consented GA4 sessions then lack a `session_start` [S31415].
- `url_passthrough` true keeps click ids in URL parameters between
  pages when cookies are denied; needs the Conversion Linker tag with
  "Enable linking on all page URLs" [S4123]. Trade-off: URLs carry
  `gclid`; the client's lawyer decides [judgment].

## Behavioural modelling

Eligibility is 1,000 events a day with analytics storage denied for 7
days and 1,000 daily granted users on 7 of 28 days [S4117]. A small UAE
site rarely meets it. Plan: report the observed number as a floor and
say modelling is not on ([ga4-data-settings](ga4-data-settings.md)).

## Testing

1. Tag Assistant preview: the Consent tab in the debug interface shows
   default and updated states for each event [S4126]; the Tag Manager page read
   on 2026-12-14 names the Consent Initialization trigger and the
   built-in consent checks to review [S14332].
2. Test four runs: first visit deny, first visit accept, return after
   accept, return after deny. Each run: which tags fired and with what
   consent state.
3. Network: with `analytics_storage` denied, requests have `gcs=G100`
   style flags and no `_ga` cookie is written [S4120][judgment on the
   flag text; read the request in DevTools].
4. Record the result in the QA sheet before publish.

## Failure modes

1. Default set after the Google tag; first events fire as granted.
2. No `wait_for_update` with an async CMP.
3. Meta and other pixels without consent checks fire while denied.
4. Update fired only on click, not on return.
5. Two CMPs on the page fighting over the state.
6. Basic mode promised and tags loaded by a hard-coded snippet.

## Read again on 2026-12-14

Google's consent guide (last updated 2026-10-13) [S14331]:
- Consent mode sends `ad_user_data` and `ad_personalization` in
  addition to `ad_storage` and `analytics_storage`; values are
  `granted` or `denied`.
- Set the default before any tag runs, then call update when the
  visitor chooses. In Tag Manager use `setDefaultConsentState` and
  `updateConsentState`; `gtagSet` can set `ads_data_redaction` and
  URL passthrough.
- A default can be scoped by region (ISO 3166-2); with two defaults
  for a region and a sub-region, the more specific one applies; a
  default with no region covers everyone else. Google advises scoping
  defaults to the regions where a banner is shown, so measurement is
  kept elsewhere.
- `url_passthrough` keeps ad click, client and session ids in the URL
  when cookies are denied; set it the same way on every Google and
  destination tag, or add it before the container snippet.
- Common faults: consent not updated on a transition page, and an
  update fired just before a page reload.
- The Tag Manager consent page [S14332] says the Consent
  Initialization trigger is for tags that set or update consent, and
  tags with built-in consent checks change behaviour with the state.

## Choosing

- UAE-only audience with a banner: one global default of `denied`
  for all four types, update on choice; no region rules needed.
- A client with no banner: do not turn on `granted` as a default to
  "keep numbers"; fix the banner, or collect no personal identifiers.
- Tags blocked by a default of `denied`: use the Google tags' built-in
  checks rather than a custom trigger on a cookie.

## Traps

- Default set after the Google tag fires: the first page view is sent
  with the wrong state.
- Update fired on the banner click but the page reloads straight
  away: the choice is lost [S14331].
- URL passthrough on one tag only: ids go missing for the others.
