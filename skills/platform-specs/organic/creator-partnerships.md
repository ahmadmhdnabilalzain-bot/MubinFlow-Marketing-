# Paid creator partnerships: Instagram and TikTok

Verified: 2026-12-14 (Instagram and TikTok help pages, Graph API
reference read today)

Map: the rule, "One post, one disclosure"; Instagram settings and API
fields, "Instagram"; TikTok settings, "TikTok"; what the brand can do
with each post, "Brand rights per post"; a brief checklist, "Method".

Advice only: we book no creators. The client arranges and pays any
creator.

## One post, one disclosure

Every sponsored post is one published post by one creator account, and
each post carries its own disclosure setting. Nothing carries over
from one post to the next, and the label on one creator's post does not
cover another creator's. A brief for five creators is five posts, five
toggles and, where the brand will boost, five permissions.

## Instagram

- Label in the app: `Paid partnership` label, set under `Partnership label &
  ads` on the post, Story or Reel
- API field: tag the brand: `branded_content_sponsor_ids`, array of Instagram
  user IDs, at most 2 [S37210]
- API field: label only: `is_paid_partnership`, true set automatically when
  sponsor IDs are sent; Instagram API with Facebook Login only [S37210]
- API refusal: Not supported on remixed media or close-friends-only posts
  [S37210]
- Ad permission, one post: `Get partnership ad code` toggle, or `Allow brand
  partner to boost` [S37211]
- Code users: A code can be used by at most 2 partners at a time [S37211]
- Ad permission, account: Account-level partnership ad permission lets the
  brand boost existing content or upload new content in Ads Manager [S37209]
- Brand side in Ads Manager: Ad-level `Partnership ad` toggle, then ad code,
  post ID or post URL [S37209]
- Header identity: Both identities, first identity only, or dynamic (on by
  default) [S37209]
- Report per creator: Breakdown `pa_creator_ig_handle`, used alone [S37200]

Rules that follow from the pages:

- Partnership ads are not organic branded content. The permission to
  tag the brand with the `Paid partnership` label is granted separately
  from the permission to run ads [S37209].
- Stopping a code: turn `Get partnership ad code` off. It blocks new
  ads from the code; ads already running continue [S37211].
- On Instagram, archiving a post does not remove the brand's right to
  boost it while the boost permission is on. Archived Facebook content
  cannot be boosted [S37211].
- The ad shows in the Ad Library and not on the creator's profile
  grid as an ad [S37211]. The brand cannot manage or delete likes and
  comments on the boosted post until the ad is live [S37209].
- Collaborators on a feed image, Reel or carousel: up to 3 usernames
  (`collaborators`); not supported for Stories [S37210].

## TikTok

- Setting: `Disclose commercial content`, under `Content disclosure and ads`
  on the post screen [S37212]
- Choice: `Your brand` (label: Promotional content) or `Branded content`
  (label: Paid partnership) [S37212]
- Brand tag: `Brand partnership`, after choosing `Branded content` [S37212]
- Authorisation period: 60 days by default [S37212]
- Set after posting: Profile, the post, `More options`, `Ad settings` [S37212]
- Through TikTok One: Disclosure is switched on automatically for every
  project; TikTok treats posts to a Business Account as disclosed
  [S37212]

- A post without the right disclosure may be removed or restricted
  [S37212].
- Each post has its own setting, so a creator posting three videos for
  one brand turns it on three times.

## Brand rights per post

- Boost: Instagram, through the ad code or the boost toggle; TikTok, as
  a Spark Ad from the creator's video code or the brand authorisation
  (specs in the
  Spark Ads section of
  [the forms file](../ads/linkedin-tiktok-forms-audiences.md)).
- The brand cannot boost a post whose creator has not granted
  permission, and cannot extend an expired TikTok authorisation: the client
  asks the creator to renew it.
- Codes and authorisations are per post. Changing the caption after a
  TikTok post is authorised is not possible, so approve the caption
  before authorising.
- Reporting: Instagram partnership ads break out by creator with
  `pa_creator_ig_handle`; it returns impressions, reach, link clicks
  and video quartiles only, no spend or conversions [S37200]. See
  [meta-insights-breakdowns.md](../ads/meta-insights-breakdowns.md).

## Method

1. List creators and posts: one row per post, with the platform.
2. For each row set the disclosure (Instagram `Paid partnership`;
   TikTok `Branded content`) before publishing.
3. If the brand will boost, the client collects the code or switches
   the permission on, and we record the code and its date.
4. Check the live post shows the label; screenshot it.
5. Case: three Instagram creators and one TikTok creator, brand
   boosting two Instagram posts. Four posts, four disclosures, two ad
   codes, one TikTok authorisation of 60 days.
6. Law and consent for endorsements:
   [compliance](../../compliance/SKILL.md).

