# Questions: ppc-specialist, TikTok, Snapchat and Google Ads (T3, part 1)

Answer from the pack alone. Each shows the expected answer and file.
Questions marked EXPERT are at the expert depth (LEDGER 4gs: no
hands-on task).

### Q1
TikTok: a cafe plans AED 40 a day on one ad group with a CPA goal of AED 10 on
the Conversion goal. Name every problem.

Expected: AED 40 is under the AED 74 ad group floor (USD 20) and under 10
times the CPA (AED 100); 40 x 7 / 10 = 28 results is thin against about 25 for
learning. Raise to AED 100 or more, or optimise a shallower event.

File: playbooks/tiktok-campaign-build.md

### Q2
What are TikTok's two bid strategies and which one needs a bid?

Expected: Maximum Results (spend-based, no bid, highest volume in budget) and
Target Cost per Result (goal-based, you set the CPA; only for the Conversion
optimisation goal on conversion campaigns). The blog calls them Maximum
Delivery and Cost Cap.

File: playbooks/tiktok-campaign-build.md

### Q3
When may you switch from Maximum Results to Target Cost per Result, and at
what target?

Expected: After at least 5 conversions and 3 days of running; set the target
to the ad group's average CPA of the past 3 days under Maximum Results.

File: playbooks/tiktok-campaign-build.md

### Q4
Why did a Target Cost per Result ad group under-spend, and what are the two
fixes?

Expected: The CPA bid is too low for the auction. Raise the bid by at most
15% once a learning period (house rule), or move to Maximum Results, which
needs no bid.

File: playbooks/tiktok-campaign-build.md

### Q5
How does TikTok deduplicate a purchase sent by the pixel and the Events API?

Expected: Share the same event_id and event through both. The first copy is
kept; identical events within 48 hours of the first are merged, and pixel with
API events merge when the second arrives after 5 minutes. No dedup is needed
if different events travel by each channel.

File: playbooks/tiktok-campaign-build.md

### Q6
What is the smallest custom audience TikTok will let you use, and what does it
mean for retargeting a new shop?

Expected: 1,000 matched users. A new shop with 200 visitors cannot retarget;
it prospects broad until the pool exists.

File: playbooks/tiktok-campaign-build.md

### Q7
Which targeting logic does TikTok use within and across dimensions?

Expected: OR inside one dimension (two interests include either), AND across
dimensions (female and 25 to 44 must both hold).

File: playbooks/tiktok-campaign-build.md

### Q8
Name the four things upgraded Smart+ lets you control in audience controls,
and what 'custom targeting' costs you.

Expected: Location, minimum age (18 to 25), languages and exclusions, plus
optional audience suggestions. Switching to custom targeting may limit
delivery and performance.

File: playbooks/tiktok-campaign-build.md

### Q9
Smart+ Web is said to forbid manual placements, yet a newer TikTok post says
otherwise. How do you settle it?

Expected: Read the account. The newer TikTok post says Smart+ now lets you
pick TikTok, Pangle, Lemon8 and Global App Bundle where available; the newer
page governs. Never promise a placement control without checking.

File: playbooks/tiktok-campaign-build.md

### Q10
A creator's video is used as a Spark Ad. What happens to engagement and what
must happen before the post is deleted?

Expected: Likes, comments, shares and follows from the boost count on the
organic post. The post must be unauthorised as a Spark Ad before it can be
deleted. Limits: 10-minute video, 10,000 Spark Ads per account.

File: playbooks/tiktok-campaign-build.md

### Q11
What video specs does an in-feed ad need, and what is special for Arabic?

Expected: 9:16 at 540 x 960 or more (16:9 and 1:1 allowed), mp4 or mov, up to
500 MB, bitrate 516 kbps or more, caption up to 4 lines with no links or
hashtags on a non-Spark ad. Arabic uses the right-to-left safe-zone files.

File: playbooks/tiktok-campaign-build.md

### Q12
A salon's instant form asks for date of birth and Emirates ID. What does the
pack say?

Expected: Lead ads need a privacy policy and must not collect sensitive or ID
data without TikTok's written consent. Ask name and phone only; a named client
person replies inside 5 minutes (the agency never answers DMs, 4gj).

File: playbooks/tiktok-campaign-build.md

### Q13
Which five objectives does Snapchat Ads Manager offer now?

Expected: Awareness and Engagement, Traffic, Leads, App Promotion, Sales (the
old twelve are retired).

File: playbooks/snapchat-campaign-build.md

### Q14
What is the Snap daily budget minimum in the API and why is the pack cautious
about it?

Expected: 5,000,000 micro, read as 5 in the account currency across
currencies. The older pack text said USD 5 or equivalent and Snap's help
centre could not be read, so the account governs [unverified].

File: playbooks/snapchat-campaign-build.md

### Q15
Which Snap bid strategies exist, and which was deprecated?

Expected: AUTO_BID, LOWEST_COST_WITH_MAX_BID and TARGET_COST. MIN_ROAS and
roas_value_micro were deprecated on 10 February 2025.

File: playbooks/snapchat-campaign-build.md

### Q16
For which goal is the Snap bid a cap and for which is it only a goal?

Expected: For IMPRESSIONS the bid is a CPM cap that is not exceeded. For
swipes, installs, video views, story opens, uses and pixel goals it is a
target that can be exceeded.

File: playbooks/snapchat-campaign-build.md

### Q17
What must match for Snap pixel and Conversions API deduplication and within
what time?

Expected: Pixel client_dedup_id must equal CAPI event_id (purchases also
transaction_id with order_id), with both copies reaching Snap within 48 hours.
Placeholders like {{id}}, null or NA break it; allow 24 hours to see a fix.

File: playbooks/snapchat-campaign-build.md

### Q18
How old may a Conversions API event be, and where does a web event go?

Expected: Up to 37 days old. Web events post to
tr.snapchat.com/v3/{pixel_id}/events with an access token; a validate endpoint
checks construction.

File: playbooks/snapchat-campaign-build.md

### Q19
A Snap squad has a frequency cap and mixed ad formats. What breaks?

Expected: A cap_and_exclusion_config inside an auction campaign blocks multi-
format delivery and forces one ad type. Drop the cap or the mix.

File: playbooks/snapchat-campaign-build.md

### Q20
Give Snap's single image or video spec and the conflict inside Snap's own
pages.

Expected: 9:16, mp4 mov jpg png, 3 to 180 seconds. One page says 1080 x 1920,
another 720 x 1280, so supply 1080 x 1920. Story ads read 1 to 20 on one page
and 3 to 20 on another.

File: playbooks/snapchat-campaign-build.md

### Q21
What is Snap's rate limit for API work?

Expected: About 20 requests a second per app and 10 per token; HTTP 429 means
slow down.

File: playbooks/snapchat-campaign-build.md

### Q22
What does the pack say Snap's own advice is for a new account's first
campaign?

Expected: Pixel first, then an always-on broad campaign with limited targeting
to gather data, then use Delivery Insights and Audience Insights to build
narrower campaigns.

File: playbooks/snapchat-campaign-build.md

### Q23
Why must broad match have Smart Bidding, and what do negatives not do?

Expected: Every query differs, so bids must be set per auction from signals.
Negative keywords do not match close variants: add plurals, synonyms and
misspellings.

File: playbooks/google-ads-build.md

