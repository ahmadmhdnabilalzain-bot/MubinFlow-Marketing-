# Paid ads for a mobile app

Use when a paid ads order promotes a client's app. We buy and measure the
ads; store listings, keywords, push messages and paywalls are not work we
do.

- [Apple Ads](apple-ads.md): App Store paid placements.
- [Google app campaigns](google-app-campaigns.md): installs, engagement
  and pre-registration.
- [Meta app promotion](meta-app-promotion.md): Facebook and Instagram.
- [Attribution partners](attribution-partners.md): partner choice,
  reconciling installs and fraud checks.
- [iOS attribution](skan-adattributionkit.md): postbacks and delays.
- [Sources](../../sources.md): the pages behind the `[S]` tags here.

## Rules for every app ad

- An ad group points to the store page that answers its keywords or
  audience (a custom product page or custom store listing the client
  holds); read conversion by page [judgment].
- An ad that opens the app uses a deep link, tested with the app
  installed and not installed; campaign parameters survive the install.
  Meta iOS 14 SKAdNetwork campaigns cannot use a deferred deep link.
- Tracking a person across apps for advertising needs Apple's tracking
  prompt, and the privacy label and Data safety form must say so;
  AdAttributionKit and SKAdNetwork work without the prompt. The client
  accepts these declarations, not the agent.
- UAE app clients: set the goal by the sector event (first order,
  verified account), not by installs, and plan by emirate [judgment].
