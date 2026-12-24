# LinkedIn and TikTok ads in depth: exact rules

Verified: 2026-12-14. Read after [the platform fit file](
short-video-and-b2b-platforms.md) has picked the channel, and before
a plan, list upload, lead form or client-arranged post is signed. Lead
form and custom audience limits for both platforms are kept in
[platform-specs](
../../../platform-specs/ads/linkedin-tiktok-forms-audiences.md);
open it for the figure. Vendor pages were read today; where one page
was not found it says so.

## LinkedIn: audiences and lists

- Smallest ad set audience: 300 member accounts; location is a
  required facet [S39011]. LinkedIn suggests 50,000 or more for
  results, 300,000 or more for Sponsored Content and Messaging, and
  60,000 to 400,000 for text ads [S39013].
- Contact list: at least 300 rows to upload; at most 20 MB or 300,000
  records; one list per audience segment; must match 300 member
  accounts to be used in an active ad set [S39010].
- Contact list match keys: email (SHA-256 hashed or plain; plain is
  hashed in the browser; header `email`), first and last name (company
  optional), or Google mobile ad ID [S39010]. Only email may be
  hashed. LinkedIn advises 10,000 or more addresses to reach 300
  matches [S39010].
- Company list: same 300-row floor and the 20 MB or 300,000-company
  ceiling; more fields (website, industry, country, Page URL) raise
  the match rate [S39011].
- Build time: up to 48 hours, rarely 72 [S39010][S39012].
- Lifecycle: archived after 30 days unused or unedited; expired after
  90 days not used in an active or draft ad set, then the data is gone
  and the list must be edited and uploaded again [S39012][S39011].
- Contact lists cannot be combined with member interests and traits
  [S39010].
- Website audiences need 300 people before an ad set can deliver, and
  the Insight Tag must be firing; allow 24 hours to verify [S39012].
- Matched Audience size may be smaller in the EEA and Switzerland,
  where only members who opt in are matched [S39013]. Not a UAE rule;
  note it only for a client targeting those members.

Trap: a 250-row list of VIP clients fails twice: below the 300-row
upload floor, and below the 300-member match floor. Pad with the full list
of contacts with consent on record, not with look-alike names.

## LinkedIn: lead forms (specifications)

- Form headline: up to 60 characters. Details: up to 160 characters
  [S39014].
- Profile fields: up to 12; custom questions up to 3, each up to 100
  characters, and they count toward the 12 [S39014].
- Disclosure checkboxes: up to 5, each up to 500 characters [S39014].
- Privacy policy text: up to 2,000 characters; thank-you message up to
  300 characters; landing URL up to 2,000, starting `http://` or
  `https://` [S39014].
- Hidden fields: up to 20 per form; name limit 250 characters; added
  only when the form is created or edited, not while attached to an
  active ad set [S39015]. Use them for campaign, ad and agency IDs,
  with dynamic tracking values where offered.
- Form language cannot be changed once saved [S39014].
- Rule: ask for the fewest fields the sales team uses. Every extra
  field costs completion; the sales team's 3 to 4 qualifying fields
  beat 12 [judgment].

## LinkedIn: budgets

- Group budget helper (Dynamic Group Budget): minimum campaign daily
  budget USD 30; minimum lifetime budget is remaining days times that
  figure; only Sponsored Content formats [S39016].
- Campaign groups: with a lifetime group budget, USD 100 must be
  unspent to launch a new campaign [S39017].
- Lifetime budget with a set schedule must meet a minimum shown in
  Campaign Manager; daily spend may reach 100 per cent over the daily
  budget on a day, but a week does not exceed seven times it
  [S39027]. The minimum is USD 10 a day for any format [judgment];
  read the account's own figure on the day.
- Amounts above are USD; read the account currency in the account
  [judgment].

## LinkedIn: restricted categories

- Employment, housing, education and credit ads: the advertiser must
  tick a certification that the ad will not discriminate; only then do
  gender and age targeting become available. For talent leads or job
  recruitment, age targeting is not offered. No age range may include
  members under 18 [S39018].
- Member groups may be included but not excluded where offered
  [S39018].
- Financial products ads are restricted on LinkedIn (search summary of
  the ads policy; page not opened) [unverified]. For a UAE financial
  client apply the regulator rules in the compliance pack first.

## TikTok: audiences and budgets

- Customer file audience: CSV or TXT under 1 GB, at least 1,000
  entries, a header row naming the ID type (email, phone or MAID), one
  ID per line; 24 to 48 hours to build, and the file is deleted after
  matching [S39022].
- Audience expiry: expired when unused in any active ad group and
  unmodified for 12 months; "About to expire" at 60 days or fewer;
  an expired audience can only be deleted [S39023].
- Minimum budgets: campaign above USD 50; ad group above USD 20 a
  day; ad group lifetime minimum is the days of the campaign (including
  past days) times USD 20, so 31 days needs USD 620; keep the campaign
  budget at or above the ad group budget [S39019].
- Learning budget rules (Maximum Results, Target Cost) are in the
  [fit file](short-video-and-b2b-platforms.md) [S9011].

## TikTok: event ID and sensitive pages

- Send `event_id` in both Pixel and Events API for any event sent by
  both [S39020]. Same event name and `event_id` within 48 hours of the
  first: later copies deduplicated. Pixel with Events API: merged when
  the second arrives after 5 minutes and within 48 hours [S39020].
- No overlap, no need: AddToCart by Pixel and Purchase by Events API
  need no `event_id` [S39020].
- Never send children's, health or financial data. TikTok scans and
  notifies by email, in Events Manager Diagnostics or in Ads Manager
  [S39024]. Check URLs, UTM parameters, form fields, event names,
  product names and IDs, custom properties. Examples named: health
  data in shop URLs, appointment-booking apps, government ID numbers,
  bank or card numbers [S39024].
- Rule: no TikTok Pixel on patient, clinic-record or banking-account
  pages; send a generic event name such as `Lead`, not a service or
  condition name. For a clinic client see the compliance pack.

## TikTok: Spark Ads authorisation

We sell no creator work until talent signs up: these rules cover a post a
client arranged itself.

- A creator authorises a post with a code generated in the TikTok app
  (video, three dots, Ad settings, Generate) [S39021].
- Up to 20 codes can be authorised at once; each shows an
  authorisation period to review; at most 10,000 Spark Ads per ad
  account [S39021].
- The caption cannot be edited after authorisation; a private video
  becomes public once used in a campaign [S39021]. Videos up to 10
  minutes can be sparked [S39025].
- A code can be deleted only once every ad using it is deleted; a post
  must be un-authorised before the creator can delete it [S39021][S39025].
- The list of period lengths (7, 30, 60, 365 days in Ads Manager; 180
  in the API) comes from a search summary only; read the period under
  the post on the day [unverified].
- Paid creator posts: one post per creator with its own partnership
  toggle; see the platform-specs pack (G3) for the toggle and what the
  brand may do with each post.

## TikTok: special categories

- The Special Ad Category toggle covers housing, employment and credit
  ads in markets outside the UAE [S39026]. Not a UAE toggle: a UAE
  client targeting UAE audiences does not use it.
- When it applies it removes zip code targeting, lookalike audiences,
  hashtag and premium audience exclusions, automatic targeting and
  targeting expansion [S39026].
- Use the UAE client's own regulator rules for credit, property and
  recruitment adverts (compliance pack); the platform toggle is not
  their substitute.

## Numbered checks before sign-off

1. List size: at least 300 rows (LinkedIn) or 1,000 entries (TikTok)
   before upload; ask for the full list of contacts with consent on
   record, not a hand-picked list.
2. Time: allow 48 hours before the list can serve; do not book a launch
   on the day of upload.
3. Forms: headline at most 60, details at most 160, at most 12 fields,
   hidden fields set before the form is attached.
4. Events: the same `event_id` in both sends; one test purchase
   checked in Events Manager before spend.
5. Pages: no Pixel on health or financial-account pages.
6. Budget: LinkedIn floor read in the account; TikTok USD 50 and USD 20.
7. Spark: every code authorised, caption final, period read.
