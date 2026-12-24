# App marketing questions

Factual questions an agent must answer from the pack. Answers carry the
file that holds them.

### Q1
How many characters may an App Store app name and subtitle hold?
30 each (name 2 to 30). File: store-listing.md.

### Q2
How long is the App Store keyword field and how must terms be separated?
100 bytes in total (Arabic letters take about two), comma-separated with no
spaces; do not repeat words from name, subtitle or category. File:
store-listing.md.

### Q3
How many screenshots can you upload per device size on the App Store, and in
what formats?
Up to 10, as .jpeg, .jpg or .png, without alpha channel. File: store-
listing.md.

### Q4
What is the length and count limit of App Store app previews?
Up to 30 seconds each, up to three per product page; they autoplay muted.
File: store-listing.md.

### Q5
What are the Google Play title, short description and full description limits?
Title 30 characters, short description 80, full description 4,000. File:
store-listing.md.

### Q6
What size are the Google Play icon and feature graphic?
Icon 512 x 512 pixels; feature graphic 1024 x 500 pixels. File: store-
listing.md.

### Q7
How many custom product pages can an app have on Apple, and from which iOS
version?
Up to 70 per app (an older figure of 35 appears elsewhere); iOS 15 and later.
File: product-page-variants.md.

### Q8
When do custom product page metrics appear in App Analytics?
After the page has at least five first-time downloads. File: product-page-
variants.md.

### Q9
How many treatments can a product page optimization test have, and how long
does it run?
Up to three treatments; up to 90 days or until stopped; a stopped test cannot
restart. File: product-page-variants.md.

### Q10
How many custom store listings can a Google Play app have?
Up to 50 store listing pages. File: product-page-variants.md.

### Q11
How many Google Play store listing experiments can run at once?
One default graphics experiment, or up to five localised experiments; up to 2
variants. File: product-page-variants.md.

### Q12
What are the length limits of an Apple in-app event's name and descriptions?
Name 30 characters, short description 50, long description 120. File: in-app-
events.md.

### Q13
How far ahead can an Apple in-app event be published, and how long can it run?
At most 14 days before start; no longer than 31 days. File: in-app-events.md.

### Q14
How many in-app events can be approved and published at once?
Up to 15 approved in App Store Connect and up to 10 published at a time. File:
in-app-events.md.

### Q15
What orientation and size are in-app event card and detail images?
Card landscape 16:9, 1920 x 1080; detail portrait 9:16, 1080 x 1920 (the
store also takes larger, which we do not supply); up to 500 MB. File:
in-app-events.md.

### Q16
How is Apple Ads priced, and what credit does Apple state for new advertisers?
Cost per tap with a maximum you set; a 100 USD credit. File: apple-ads.md.

### Q17
Which Apple Ads placements use a custom product page as the tap destination?
Today tab ads; custom pages can also tailor search and Search tab ad creative.
File: apple-ads.md.

### Q18
What three types of Google app campaign exist?
Installs (ACi), engagement (ACe) and pre-registration (ACPre). File: google-
app-campaigns.md.

### Q19
What are the headline and description limits for Google app campaign text
assets?
Up to 5 headlines of 30 characters and up to 5 descriptions of 90 characters.
File: google-app-campaigns.md.

### Q20
How many conversions does Google advise reaching before changing an app
campaign?
100 conversions (avoid changing conversion settings, top assets or bids during
learning). File: google-app-campaigns.md.

### Q21
What change did Meta make to Advantage+ app campaigns in Marketing API v25.0?
The old SMART_APP_PROMOTION field can no longer create them; use Advantage+
audience, budget and placements. File: meta-app-promotion.md.

### Q22
What are Meta's SKAdNetwork campaign limits per app ID?
9 campaigns, across up to 9 ad accounts, and 5 ad sets. File: meta-app-
promotion.md.

### Q23
How many conversion events does Meta Aggregated Event Measurement allow per
app?
The help page read on 11 Dec 2026 gives no count: quote none. It says app
events do not support custom event optimisation, and the eight-event
ranking for website events is gone. File: meta-app-promotion.md.

### Q24
What are the AdAttributionKit install windows for view-through and click-
through ads?
24 hours for view-through; 30 days for click-through. File: skan-
adattributionkit.md.

### Q25
What are the three AdAttributionKit conversion windows?
Days 0 to 2, 3 to 7 and 8 to 35 after first launch. File: skan-
adattributionkit.md.

### Q26
What delay applies to AdAttributionKit postbacks?
A random 24 to 48 hours for the first; 24 to 144 hours for the second and
third. File: skan-adattributionkit.md.

### Q27
Do apps need the ATT prompt to call AdAttributionKit?
No. File: skan-adattributionkit.md.

### Q28
How many non-winning postbacks can be sent and to whom?
Up to five ad networks receive one non-winning postback each. File: skan-
adattributionkit.md.

### Q29
How does an attribution partner detect uninstalls?
By sending silent push messages (FCM on Android, APNs on iOS) to see if the
app is still installed. File: attribution-partners.md.

### Q30
What does Apple require before using push for promotions?
Explicit opt-in through consent language in the app and an in-app opt-out
(guideline 4.5.4). File: push-and-in-app-messages.md.

### Q31
From which Android version is a runtime permission needed for notifications?
Android 13 (API 33), POST_NOTIFICATIONS. File: push-and-in-app-messages.md.

### Q32
What are the Android vitals bad-behaviour thresholds for crashes and ANRs?
1.09 per cent of daily users with a user-perceived crash; 0.47 per cent with a
user-perceived ANR. File: retention-uninstalls.md.

### Q33
Which app link needs a file on the website owner's server to tie site and app?
Universal links (iOS). File: deep-links.md.

### Q34
What happens to a disabled or deleted custom product page URL?
Visitors are redirected to the default product page. File: product-page-
variants.md.

### Q35
What UAE mobile connection figure does the pack give?
23.0 million at the end of 2025, 202 per cent of the population. File: uae-
app-sectors.md.

### Q36
What Android share of mobile web traffic does Statcounter show for the UAE in
November 2026?
82.04 per cent Android, 17.94 per cent iOS; page views, not spend. File: uae-
app-sectors.md.

### Q37
Which Data safety duty applies to third-party SDKs on Google Play?
The developer must declare data handled by third-party libraries and SDKs and
is responsible for accuracy. File: store-review-privacy.md.

### Q38
When should a paywall not be shown?
Before the first value action, during a task such as a payment or a
booking, and again in the same session after a dismissal; wait at least
3 days after "Not now". File: paywalls-and-upgrade-screens.md.

### Q39
What must a subscription screen state before asking for payment on iOS?
What the user gets for the price, with the billing terms the developer
agreement requires, and a way to restore purchases (App Review
Guidelines 3.1.2). File: paywalls-and-upgrade-screens.md.

### Q40
A trial test shows more trial starts and less revenue. What went wrong?
Starts were read instead of paid conversion and first-renewal rate; a
trial test is only read after the first charge. File:
paywalls-and-upgrade-screens.md.

### Q41
A keyword sheet puts the same word in the name, the subtitle and the
100-byte field. What is wrong and what is the fix?
Repeated words waste space; assign each term once, highest relevance to name
and subtitle, the next tier to the field. File: aso-keywords.md.

### Q42
How long before a rank change after a keyword release is read, and why?
Read rank and impressions after 14 days; a change inside seven days is
noise. File: aso-keywords.md.

### Q43
Which event sets the goal for a fintech app, and which claims may the
agency not state without a source?
Install-to-verified account, not install; rates, returns and approval
times. Claims are checked by automated readers. File: uae-app-sectors.md.

### Q44
A client asks to aim at iOS because iOS users spend more. What does the
pack say to do first?
Statcounter shows Android at 82.04 per cent of November 2026 mobile web
page views; check the client's own store analytics before choosing a
platform to lead. File: uae-app-sectors.md.

### Q45
What must wait for the client's yes in a launch, and what checks Arabic text?
All spend and publishing wait for the client's yes; Arabic passes the Arabic
gate (`packages/arabic-check`, with its second model check). File:
launch-and-audit-playbook.md.

### Q46
Why does soft launch come before scale, and where and how long is it?
Day-1 and day-7 retention by source must be read first; UAE only, small
budget, 2 weeks. File: launch-and-audit-playbook.md.
