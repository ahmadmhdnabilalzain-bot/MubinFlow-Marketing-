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
  [unverified: only the first two seen on the page fetched.]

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
- Decision rule: advanced mode where the client's adviser accepts
  cookieless pings; basic where the client wants nothing sent before
  a choice. Default for a UAE small business: ask the client in the
  onboarding intake and record it in the tracking plan [judgment].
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
- Built-in checks: leave as designed.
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
  requests are redacted [S4120]. Set via `gtagSet` [S4123].
- `url_passthrough` true keeps click ids in URL parameters between
  pages when cookies are denied; needs the Conversion Linker tag with
  "Enable linking on all page URLs" [S4123]. Trade-off: URLs carry
  `gclid`; the client's adviser decides [judgment].

## Behavioural modelling

Eligibility is 1,000 events a day with analytics storage denied for 7
days and 1,000 daily granted users on 7 of 28 days [S4117]. A small UAE
site rarely meets it. Plan: report the observed number as a floor and
say modelling is not on ([ga4-data-settings](ga4-data-settings.md)).

## Testing

1. Tag Assistant preview: the Consent tab in the debug interface shows
   default and updated states for each event [S4126][unverified for
   the exact tab name].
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
