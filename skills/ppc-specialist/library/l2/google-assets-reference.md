# Google ad assets: sitelinks, callouts, snippets, images, price, promotion

Use when you add or audit the assets that sit around a Search ad, or
when ad strength asks for more. Calls, locations and lead forms are in
[local, call and lead-form assets](local-call-lead-assets.md).
Headlines and descriptions are in [RSA assets and ad
strength](rsa-assets-and-ad-strength.md).

Decision rule: add every asset type that matches a real goal of the
campaign, at the level where it is true (account for everything,
campaign for a theme, ad group for a product); never add an asset
only to fill a slot.

Map: limits from "Limits"; levels from "Levels"; per-type rules from
"Per type".

## Limits

| Asset | Limit or minimum | Source |
|---|---|---|
| Sitelink text | 25 characters (12 double-width) | [S9105] |
| Sitelinks shown | 2 minimum; up to 6 desktop, 8 mobile | [S9105] |
| Callout text | 25 characters (12 double-width); up to 10 shown | [S9106] |
| Structured snippet value | 12 or fewer on mobile (advice) | [S9107] |
| Image | 1:1 and 1.91:1; up to 20 per campaign | [S9108] |
| Image file | at most 5120 KB | [S9108] |

Google's own advice: at least 4 sitelinks and 3 unique images [S9107];
6 or more sitelinks with descriptions in high-volume groups, which
also lifts ad strength and, on average, up to 3.5% more conversions
at a similar cost [S9105]. These are Google's averages, not a promise
for a small UAE account [judgment].

## Levels

Assets inherit: ad group over campaign over account. Put brand-wide
sitelinks (contact, about, offers) at account level; product-specific
ones at group level. The most specific level that has any asset of a
type wins for that type, so one stray ad-group sitelink can hide the
account set [judgment]. Check the Assets report by level.

## Per type

1. Sitelinks. Text is the destination in plain words, with two
   description lines filled (optional but advised) [S9105]. Rule:
   each sitelink goes to a different page that answers a different
   question. Starting point: 6 per campaign. Depart: a one-page
   site has none worth adding; use anchors sparingly. Trap: four
   sitelinks to near-identical pages, which wastes the slots and
   confuses the score.
2. Callouts. Short facts: "Free delivery in Dubai", "Open Fridays".
   Rule: facts, not slogans; only what is true on the day. Starting
   point: 4 to 6. Arabic and English separate campaigns carry their
   own language [S9106]. Trap: a claim the landing page does not
   back, which the [claim words](../../frameworks/claim-words.md) file
   bans.
3. Structured snippets. Choose a header from Google's fixed list
   (types, brands, services) and list values. Keep it informational,
   not promotional; short values fit mobile [S9107].
4. Images. Square first (required), landscape for extra serving.
   Eligibility: account at least 60 days old, active Search spend in
   the last 30 days, good policy history [S9108]. No added text, logos
   or overlays, which are disapproved at once [S9108]. Keep the
   subject in the central 80% [S9108]. Starting point: 4 images,
   at least one square and one landscape. Trap: lifting a banner from
   a social ad with the offer text on it.
5. Price assets. List services or categories with prices so people
   browse from the ad [S9107]. Availability varies by country; it
   was not shown for the UAE in the page read, so check the account
   before promising it. Use only for stable prices; a price that
   changes weekly becomes a policy and trust risk.
6. Promotion assets. Show a sale or offer without using headline
   room [S9107]. Tie to dates. Starting point: one per major
   calendar event (Ramadan, White Friday, National Day) with start
   and end dates set, and remove after. Trap: an expired promotion
   left live.
7. Message assets (beta) let people start a chat from a Search or
   PMax ad, on WhatsApp among others; sensitive verticals are not
   eligible ([Google's help
   page](https://support.google.com/google-ads/answer/14888522), read
   2026-12-24). Check the account offers it. See
   [WhatsApp lead forms](../../playbooks/whatsapp-lead-forms.md).

## Disapprovals and reading

An asset is reviewed apart from the ad; a disapproved sitelink does
not stop the ad. Read the Assets table for status, then
[disapproval](../../playbooks/disapproval.md). Arabic assets keep the
same limits as English (see the UAE angle); check
right-to-left previews.

## Choosing

- Account-level sitelinks and callouts: fit a small business with
  one offer; do not fit a multi-service agency account, where
  one set misleads every group.
- Group-level sitelinks: fit a clinic with separate services and
  separate landing pages; do not fit a thin account with ten groups
  and two sitelinks each, which fails the two-minimum.
- Images in Search: fit retail, food, property, where the picture
  sells; do not fit emergency services where the call is the offer.
- Price assets: fit fixed-fee services; not a quote-based trade.

Failure modes: assets at the wrong level; expired promotions;
sitelinks to a redirect that loses the language; an Arabic callout
under an English ad.
