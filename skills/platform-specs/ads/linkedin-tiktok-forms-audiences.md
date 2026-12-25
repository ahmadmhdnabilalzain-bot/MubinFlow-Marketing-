# LinkedIn and TikTok ads: lead forms, audiences, tracking, budgets

Verified: 2026-12-14 (LinkedIn Help and TikTok Business Help read today)

Map: LinkedIn lead form limits, "LinkedIn lead forms"; audience
minimums, "Audience minimums"; tracking, "URL tracking"; TikTok budget
and learning phase, "TikTok budgets"; Spark Ads, "Spark Ads". Creative
specs stay in [linkedin-ads.md](linkedin-ads.md) and
[tiktok-snap-ads.md](tiktok-snap-ads.md).

## LinkedIn lead forms [S30230][S30231]

- Form image 552 x 200 px (optional); defaults to the ad image on a
  single image ad, else to the Page image.
- Language: an English form can be linked to ad sets of any language
  except simplified Chinese; any other form must match the ad set
  language. The language cannot be edited after saving.
- Headline 60 characters; details 160; both accept personalisation
  macros for members who allow personalisation. Thank-you message 300.
- Up to 12 profile fields in all. First name, last name and email are
  preselected and count toward the 12 (they can be unticked); at least
  one field or custom question is needed.
- Up to 3 custom questions of 100 characters; they count toward the 12
  and are required for the member. Multiple choice preselects the first
  answer; single-line text takes free text. Not synced by Microsoft's
  CRM connector.
- Privacy policy URL required (http:// or https://); privacy text up
  to 2,000 characters; up to 5 disclosure checkboxes of 500 characters,
  which do not count toward the 12.
- Confirmation (re-read 2026-12-14 [S39412]): thank-you message up to
  300 characters; landing page URL up to 2,000 characters, starting
  http:// or https://; a confirmation call to action is chosen from a
  list and links to that URL; optional appointment booking through
  Calendly or Chili Piper. Hidden fields: "Add up to 20 additional
  fields to your form for tracking purposes"; members never see them.
  LinkedIn does not send an asset to members: give an ungated link.
- Work email can be validated to block free-mail domains (Hotmail,
  Yahoo, Gmail); quality may rise and submissions fall. Gender is never
  pre-filled. Field names can be remapped per form for CRM sync.

## Audience minimums

Re-read 2026-12-14: LinkedIn [S39413][S39414], TikTok [S39415][S39416].

LinkedIn [S30232][S30233]:
- Minimum audience for an ad set: 300 member accounts; location is a
  required facet. LinkedIn suggests 50,000 or more to drive results,
  and 300,000 or more for Sponsored Content and Sponsored Messaging;
  for text ads 60,000 to 400,000.
- Matched Audiences segments under 300 can be combined; an ad set
  starts delivering once the combined audience reaches 300.
- Company list: at least 300 rows to upload, at most 300,000 companies
  or 20 MB; the list must match 300 member accounts to be used in an
  ad set; 1,000 or more companies recommended; a list unused in an
  active or draft ad set for 90 days expires. Upload can take 48 hours.
- Lookalike audiences have been discontinued (listed on the same
  help page).

TikTok [S30244][S30245]:
- A Custom Audience needs 1,000 matched users in total to be used in
  an ad group: "There is a requirement to have 1,000 total matched
  users in a Custom Audience to use it in an ad group" [S39415]. Up to
  400 custom audiences at one time per account, stated on the lead
  generation audience page, which also says a lead generation audience
  supports TikTok placement only [S39416].
- "Available Audience" in campaign set-up shows a more realistic reach
  after opt-in status, age and location.

## URL tracking

LinkedIn [S30234][S30235]:
- Dynamic parameters take the form `{{CAMPAIGN_ID}}`: capitals, double
  curly brackets, set at account or campaign level. Join several with
  `&`, for example `campaign_id={{CAMPAIGN_ID}}&utm_source=linkedin`.
- Names from October 2025: ACCOUNT_ID, ACCOUNT_NAME, CAMPAIGN_ID,
  CAMPAIGN_NAME, AD_SET_ID, AD_SET_NAME, AD_ID, AD_NAME. The earlier
  set had CAMPAIGN_GROUP_ID, CAMPAIGN_GROUP_NAME, CREATIVE_ID and
  CREATIVE_NAME; ad sets edited or created now must use the new names.
- Static parameters (any UTM key) can sit at account, campaign or ad
  level. Campaign parameters add to, and do not replace, parameters
  already in the destination URL.
- Third-party click and impression tags: UTM codes are tracked only in
  the Destination URL, not inside a click tracker's click-through URL.
  Image tags are accepted; iFrame and JavaScript tags are not.

TikTok [S30247]:
- Auto-attach adds source (TikTok), medium ("Paid"), campaign ID and
  name when you enter a destination URL; Build URL parameters sets UTM
  and custom parameters by hand. Autodetect scans the URL for
  parameters; with catalogue ads they are appended to product links.
- The official list of dynamic macros (the `__NAME__` tokens) could not
  be read on 2026-12-14; the help page read today does not list them.
  Do not write a macro token from memory or from a blog; copy it from
  the Build URL parameters panel of the account [unverified].

## TikTok budgets and the learning phase

- Minimum budgets, stated in US dollars on the page [S30240]: daily
  budget above 50 at campaign level and above 20 at ad group level;
  lifetime budget above 50 at campaign level and, at ad group level,
  days run (including past days) times the daily minimum (31 days:
  620). Read the AED figure in the account; the page gives no AED
  table [unverified].
- The campaign budget must not be lower than the ad group budget.
  A budget type cannot be switched once live.
- Raising a budget: by no more than 40% per change while in the
  learning phase and no more than 30% after it, and not more often than
  every 2 days [S30240].
- House rule, inside those limits: raise by no more than 20%, and not
  more than once in 7 days [judgment].
- Learning phase: the system finds the best users; volatility usually
  falls after about 25 results or 7 days from entry. Avoid pausing,
  edits that retrigger learning, and unreasonable budgets or creative
  volumes [S30241].
- Daily budget sizing: TikTok's formula is target CPA times 10 [S30248].
  The same page says this is to reach 50 conversions and also says
  10; the two do not agree. Treat target CPA x 10 as the floor and
  plan for 50 conversions over the learning period [judgment].
- To scale CPA-stable, prefer Target Cost per Result bidding and raise
  its budget; on Maximum Results, add ad groups instead of raising the
  budget, or switch with Hybrid Bidding [S30249]. Safe Budget Increase
  (extra daily budget with its own target) is limited to Maximum
  Results on app promotion, lead generation and sales, and may not be
  available to every account [S30250].

## Spark Ads [S30242][S30243]

- Sources: your linked TikTok account, a creator's video code, or a
  post pushed from Ads Manager to an authorised account. Up to 20 video
  codes can be authorised at a time; 10,000 Spark Ads per ad account.
- Specs: no restriction on ratio, resolution, file type, bitrate or
  size, but videos longer than 10 minutes cannot be sparked. Captions
  may be blank; account tags, emoji and hashtags are allowed.
- The caption cannot be edited after the post is authorised as an ad;
  make it final first. The page also lists direct text edits for a
  push. A private video becomes public once used in a campaign.
- A video must be un-authorised before it is deleted from the organic
  account; a code can be deleted only when every ad using it is gone.
- Engagement during promotion is credited to the organic post. Banned
  organic posts are rejected.
- The authorisation period options (7, 30, 60, 365 days) are widely
  reported but were not on the official pages read today [unverified].
- TikTok Instant Form (re-read 2026-12-14 [S39417]): carries a display name
  under 60 characters, a company name under 50 for the privacy line,
  and custom components with headlines under 30 and descriptions under
  50 characters [S30246].

## Not found on LinkedIn today

No official LinkedIn rule on raising a budget during learning was read
on 2026-12-14. Do not invent one; change budgets in steps and judge on
results [judgment].
