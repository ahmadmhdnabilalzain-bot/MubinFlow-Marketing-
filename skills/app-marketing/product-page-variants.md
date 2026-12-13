# Product page variants and tests

Verified: 2026-12-10.

Use when tailoring a store page to an audience or channel, or when
testing icons, screenshots and text. Events are in
[in-app-events](in-app-events.md).

## Apple: custom product pages (CPP)

- Up to 70 custom product pages per app, each with its own
  screenshots, previews, promotional text and keywords, and a unique
  URL. Needs iOS 15 or later. [S2] (An older figure of 35 appears in
  third-party writing; the page read today says 70.)
- A page must be approved before it is visible. People see it only by
  following its link or by searching a keyword assigned to it. [S2]
- Metrics (impressions, downloads, conversion rate) appear after a
  page has at least five first-time downloads. [S2]
- Optional app deep link (iOS 18 and later): the Open button goes to
  specific content. Use a universal link; avoid URL shorteners. [S2]
  See [deep-links](deep-links.md).
- Editing an approved page keeps its URL. A disabled or deleted page
  sends visitors to the default page. [S2]
- Apple Ads can use a CPP as the destination. [S21]

## Apple: product page optimization (PPO)

- Test up to three treatments of icon, screenshots and previews
  against the default. Not available for custom product pages. [S3]
- A test runs up to 90 days or until stopped; a stopped test cannot
  restart; results appear after five first-time downloads. [S4]
- Releasing a version that contains the assets under test can spoil
  the result. [S3]

## Google Play

- Custom store listings: up to 50 listing pages; target by country,
  by a unique URL, or by a Google Ads campaign. [S28]
- Experiments: one default graphics experiment, or up to five
  localised experiments at once; up to 2 variants against the
  current listing; the result can read "More data needed". [S29]

## Decision rules

1. **One page per intent.** Build a CPP or custom listing only where
   a distinct audience arrives by a distinct link (an ad group, a
   partner, a QR code, a keyword). A page nobody is sent to adds
   review work and no learning. [judgment]
2. **Test one change.** Change the icon or the first screenshot, not
   both. [judgment]
3. **Read tests at the stated confidence.** Do not stop on the first
   good day; stop at the console's result or at 90 days (Apple). [S4]
4. **Traffic floor.** A test needs enough first-time downloads to
   read; where the app gets under about 100 a week to the page,
   test bigger changes or run longer. [judgment]
5. **Arabic is its own test.** Run it as a localised experiment
   rather than assuming the English winner carries over. [S29]

## Worked mini-example (fictional)

Rimal Roastery runs Apple Ads on "coffee subscription". The ad group
points to a CPP whose first screenshot shows the subscription flow;
its keywords are the same terms. A second CPP serves an Eid gifting
link used in email. The default page stays the general story.
Conversion rate per page is read in App Analytics after five
first-time downloads. [S2]

## Failure modes

- Two pages share a keyword, so the wrong one shows. [S9]
- The test is spoiled by an update that changes the tested asset. [S3]
- Treating an Apple Ads page conversion rate as organic: ad traffic
  and organic traffic differ in intent. [judgment]

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
