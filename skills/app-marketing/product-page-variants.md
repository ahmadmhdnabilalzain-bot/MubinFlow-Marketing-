# Product page variants and tests

Verified: 2026-12-14.

Advice only: app store work is not a service we sell (4vi).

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

## Re-read 2026-12-14 [S14431]
The 70-page limit, five-download metric rule, iOS 18 deep link, three
treatments, 90-day test, no restart and Play's 50 listings and "one
default graphics experiment or up to five localised" were confirmed
on the pages. Play foldable screenshots in custom listings: 3 to 8,
8 MB, each side 960 to 3,840 px [S14431].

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

Rimal Roastery runs Apple Ads on "coffee subscription". The ad group points
to a CPP whose first screenshot shows the subscription flow; its keywords
are the same terms. A second CPP serves an Eid gifting link the client
shares in its own posts. The default page stays the general story.
Conversion rate per page is read in App Analytics after five first-time
downloads. [S2]

## Failure modes

- Two pages share a keyword, so the wrong one shows. [S9]
- The test is spoiled by an update that changes the tested asset. [S3]
- Treating an Apple Ads page conversion rate as organic: ad traffic
  and organic traffic differ in intent. [judgment]

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Google Play listing experiments, read 2026-12-14 [S20004]
- Per app: one default graphics experiment or up to five localised
  ones at once, so Arabic can run beside English only as localised
  experiments. [S20004]
- Up to two variants; the experiment name is 50 characters or fewer;
  target metric is install clicks, open clicks or pre-registration
  clicks. [S20004]
- Advanced settings (variants, audience share, minimum detectable
  effect, confidence level) lengthen the run when changed; the
  defaults give the shortest run. [S20004]
- Play advises one asset per test. [S20004]

## Advanced methods
- **Power before launch.** Estimate the base conversion rate from App
  Analytics; with a base near 30 percent and 1,000 visits a week, a
  10 percent relative lift needs several weeks. If the test would not
  finish in 90 days, change the hypothesis to a bigger swing
  [judgment; read the console's confidence rather than a formula].
- **Sequential rule.** One test at a time per locale on Apple; run
  Arabic after English finishes, so results do not mix [judgment].
- **Segment check.** Read the result by source (search, browse, web
  referrer) in App Analytics; a winner on browse can lose on search
  [judgment].
- **Keyword-matched CPP.** Pages for search keywords win by intent
  match; pages for social links win by message match. Build each from
  the traffic's wording.

## Choosing
- Same audience, unsure which first screenshot sells: PPO on Apple,
  experiment on Play. Not a custom page; custom pages target, they
  do not test.
- Different audiences by link (Eid post, partner QR code): custom
  product page or custom store listing. Not a test.
- Small app, under 100 visits a week to the page: test one dramatic
  asset for 90 days, or skip testing and use reviews. Not three
  small tweaks.

## Traps
- Starting a test, then releasing a build that changes the tested
  icon; Apple warns the result can be spoiled [S3].
- A treatment approved in English and not in Arabic localisation:
  check each locale was reviewed.
- Declaring a winner at "More data needed" on Play [S29].

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S2] [S3]
[S4] [S28] [S29] [S14431] [S9].
Not readable today (bot check, script-only page or empty): [S21]. Lines resting
only on them keep the earlier dated reading and are [unverified] until the
page can be read again.
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
