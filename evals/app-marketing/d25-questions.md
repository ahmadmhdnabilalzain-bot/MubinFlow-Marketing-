# Questions D25: app-marketing depth

Answer from the pack alone. Dated 2026-12-14. Expert items are
marked (expert); selection items (selection).

### Q1 (expert)
An iOS screenshot set is rejected at upload though the size is right. What is
the likely cause and the fix?

Expected: PNG with an alpha channel or transparency; flatten it. Apple accepts
  .jpeg, .jpg or .png with no alpha.

File: store-listing.md

### Q2 (selection)
An app launches a seven-day sale. Where does the offer go on each store?

Expected: Apple: promotional text (170 characters, editable without a build)
  or an in-app event. Play: custom store listing or in-app message. Never in
  title, icon or screenshots.

File: store-listing.md

### Q3 (expert)
Which Apple device screenshot set is required for an iPhone app, and what
happens if it is missing?

Expected: iPhone with Dynamic Island (medium display): 1179 x 2556 or 1206 x
  2622. Apple scales from the next set up; upload the largest set when the UI
  is consistent.

File: store-listing.md

### Q4 (expert)
Name three kinds of words that waste Apple keyword field characters.

Expected: Plurals of words already used, generic words like app or game,
  filler words and special characters, and any word in name, subtitle or
  category.

File: aso-keywords.md

### Q5 (selection)
A new app with no ratings must pick a keyword target. Head term or two-to-
three-word intent phrase, and why?

Expected: The intent phrase. Head terms are owned by apps with thousands of
  ratings; Apple says popular terms are highly competitive.

File: aso-keywords.md

### Q6 (expert)
How should the 14-day rule shape a keyword review?

Expected: Read rank and impressions 14 days after shipping; a rank change
  inside seven days is noise.

File: aso-keywords.md

### Q7 (expert)
What does Google advise about changes before 100 conversions, and which
changes does it name?

Expected: Avoid changing conversion windows, counting options, top assets or
  bids; changes can disrupt learning.

File: google-app-campaigns.md

### Q8 (selection)
An established app wants lapsed users back. Which campaign type, and why not
installs?

Expected: Engagement (ACe) to a specific in-app action with a deep link;
  install campaigns pay to reach people who already have the app.

File: google-app-campaigns.md

### Q9 (expert)
Give the asset limits for an app campaign text and image.

Expected: Up to 5 headlines of 30 characters, up to 5 descriptions of 90,
  images .jpg or .png up to 5 MB, video hosted on YouTube.

File: google-app-campaigns.md

### Q10 (expert)
Why can a brand ad group conversion rate mislead, and what is the check?

Expected: Those users were already looking for the app. Compare with organic
  installs on the same days (incrementality).

File: apple-ads.md

### Q11 (selection)
A small-budget new app: which ad structure first, and which placement not?

Expected: Search results with exact brand plus about five category terms. Not
  the Today tab, a premium placement.

File: apple-ads.md

### Q12 (expert)
What could not be confirmed about Apple Ads in the UAE on 14 Dec 2026, and
what to do?

Expected: The UAE is listed as an Apple Ads country; whether it is in the
  product page placement's 90 storefronts is not stated, so confirm in the
  Apple Ads account before that budget.

File: apple-ads.md

### Q13 (expert)
State Apple custom product page and product page optimization limits.

Expected: Up to 70 custom product pages; PPO tests up to three treatments,
  runs up to 90 days, cannot restart once stopped; metrics after five first-
  time downloads.

File: product-page-variants.md

### Q14 (selection)
An Eid link audience and a general audience: custom page or test?

Expected: Custom product page (different audience by link). A test is for the
  same audience.

File: product-page-variants.md

### Q15 (expert)
Why can releasing a build spoil a product page test?

Expected: If the build contains the assets under test the result is
  contaminated, as Apple warns.

File: product-page-variants.md

### Q16 (expert)
Give the three conversion windows and the postback delays.

Expected: Days 0 to 2, 3 to 7, 8 to 35; delay 24 to 48 hours for the first, 24
  to 144 hours for the second and third.

File: skan-adattributionkit.md

### Q17 (selection)
Many tiny campaigns or fewer large ones for iOS, and why?

Expected: Fewer, larger ad groups; low crowd sizes fall into low tiers and
  give coarse data.

File: skan-adattributionkit.md

### Q18 (expert)
What does tier 0 mean for postbacks, and what do conversion tags do?

Expected: Only the first postback is sent. Conversion tags tell overlapping
  windows apart so an update reaches the right postback.

File: skan-adattributionkit.md

### Q19 (expert)
State the Apple in-app event name, short and long description limits and
timing limits.

Expected: Name 30, short description 50, long 120 characters; published at
  most 14 days before start; lasts up to 31 days.

File: in-app-events.md

### Q20 (selection)
A 48-hour flash sale: event or promotional text?

Expected: Promotional text unless the in-app experience actually changes; an
  event needs a real event.

File: in-app-events.md

### Q21 (expert)
What can be edited after an event is published?

Expected: Only the start and end dates.

File: in-app-events.md

### Q22 (expert)
Which Play apps must complete the Data safety form and which are exempt?

Expected: Every published app and closed, open or production test track;
  internal-test-only apps, system services and private apps are exempt.

File: store-review-privacy.md

### Q23 (selection)
Client does not want the ATT prompt. What measurement is left?

Expected: Aggregate methods (AdAttributionKit or SKAdNetwork); state in the
  plan that user-level iOS paths will not exist.

File: store-review-privacy.md

### Q24 (expert)
Can an Apple privacy label be corrected without a new build?

Expected: Yes, responses can be updated any time in App Store Connect.

File: store-review-privacy.md

### Q25 (expert)
What changed in the Marketing API v25.0 for app campaigns?

Expected: The SMART_APP_PROMOTION field no longer creates Advantage+ app
  campaigns; use Advantage+ audience, budget and placements.

File: meta-app-promotion.md

### Q26 (selection)
An iOS app already promoted in another agency ad account: can a second
SKAdNetwork campaign run?

Expected: No; a SKAdNetwork campaign cannot be created for an app already
  promoted in another ad account.

File: meta-app-promotion.md

### Q27 (expert)
Give the iOS 14 limits per Meta app ID.

Expected: 9 campaigns across up to 9 ad accounts and 5 ad sets; SDK 8.0
  minimum; flag locked once live.

File: meta-app-promotion.md

### Q28 (expert)
What happens on Android 12L-targeting apps if a user taps Do not allow once?

Expected: No second prompt until reinstall or an update targeting Android 13
  or higher.

File: push-and-in-app-messages.md

### Q29 (selection)
Rare-use service app: how many pushes and what instead?

Expected: Few pushes; use in-app messages for tips. Not weekly marketing to
  hold a slot.

File: push-and-in-app-messages.md

### Q30 (expert)
Which Apple guidelines govern push and what do they require?

Expected: 4.5.3 no unsolicited messages; 4.5.4 push not required for function,
  no sensitive data, promotions only with opt-in and opt-out.

File: push-and-in-app-messages.md

### Q31 (expert)
What does Meta not support for new iOS 14 SKAdNetwork campaigns?

Expected: Deferred deep linking.

File: deep-links.md

### Q32 (selection)
Traffic from WhatsApp or Instagram: link to the app or to a page?

Expected: A web page with an Open in app button, since in-app browsers often
  do not trigger universal links.

File: deep-links.md
