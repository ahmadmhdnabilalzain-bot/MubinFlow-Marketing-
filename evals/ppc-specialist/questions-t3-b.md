# Questions: ppc-specialist, TikTok, Snapchat and Google Ads (T3, part 2)

Answer from the pack alone. Each shows the expected answer and file.
Questions marked EXPERT are at the expert depth (LEDGER 4gs: no
hands-on task).

### Q24
Which keyword wins when an exact match keyword, a phrase keyword and a PMax
search theme all fit a query?

Expected: An identical exact keyword in Search is prioritised over everything.
Phrase and broad keywords share priority with identical PMax search themes;
then relevance and Ad Rank decide.

File: playbooks/google-ads-build.md

### Q25
How many conversions does Google ask for before Target ROAS on Search, and on
Demand Gen?

Expected: Search and Shopping: at least 15 conversions in 30 days. Demand Gen:
50 in 35 days with 10 in the last 7, or 100 across the account.

File: playbooks/google-ads-build.md

### Q26
What does 'Learning' mean for a Smart Bidding campaign and what does not
trigger it?

Expected: A recent structural change; it lasts up to 7 days and ads keep
serving. Edits to budget, targets, creative and targeting do not trigger it.

File: playbooks/google-ads-build.md

### Q27
What are the RSA limits and the pinning rule?

Expected: 3 to 15 headlines of 30 characters, up to 4 descriptions of 90, two
paths of 15; double-width characters count 2. Text that must show in every ad
pins to headline position 1 or description 1 (headline 2 is Search only).

File: playbooks/google-ads-build.md

### Q28
PMax text and image limits: give them.

Expected: Headlines 3 to 15 (30 characters, one of 15 or less), long headlines
1 to 5 (90), descriptions 2 to 5 (90), business name 25, paths 2 of 15; images
1.91:1 at 1200 x 628, 1:1 at 1200 x 1200, 4:5 at 960 x 1200, 5 MB, up to 20.

File: playbooks/google-ads-pmax-demand-gen-build.md

### Q29
Why does a clinic switch off URL expansion and text customisation in
Performance Max?

Expected: Expansion can send people to pages the clinic did not approve, and
text customisation can write claims; a clinic's wording is fixed by regulated-
ads routing. Both default off for a clinic.

File: playbooks/google-ads-pmax-demand-gen-build.md

### Q30
Enhanced conversions: which kind of goal is not supported, and what changed in
2026?

Expected: Conversions imported from Google Analytics goals are not supported;
create a Google Ads action. In April 2026 web and leads versions merged into
one setting; from 15 June 2026 offline import and leads uploads moved to the
Data Manager API.

File: playbooks/google-ads-build.md

### Q31
EXPERT. A TikTok Target Cost per Result ad group is stuck in learning with AED
90 a day and a CPA bid of AED 12. Diagnose and fix without resetting learning
twice.

Expected: Budget is 7.5 times the bid; the 10 times rule needs AED 120.
Learning resets on edits, so change once: raise budget to 120 and, if
under-spending, the bid by at most 15%, or switch to Maximum Results (hybrid
bidding is allowed after 5 conversions and 3 days). Do not cut the bid; spend
would drop.

File: playbooks/tiktok-campaign-build.md

### Q32
EXPERT. Why can a broad TikTok audience beat a narrow one on CPA, and what is
the failure when it does not?

Expected: TikTok reports over-80%-coverage audiences with 15% lower CPA and
20% higher conversion rate; the system finds buyers and the creative acts as
targeting. Failure: a dirty pixel or thin events, so the model optimises
noise. Test it here; it is TikTok's figure.

File: playbooks/tiktok-campaign-build.md

### Q33
EXPERT. A TikTok campaign shows pixel Purchases 40 and Events API Purchases 40
but Ads Manager reports 80. What is wrong?

Expected: Both channels send the same events without a shared event_id (or ids
differ in format), so deduplication fails. Fix the id, test in diagnostics.
Remember dedup only merges within 48 hours and pixel with API after 5 minutes.

File: playbooks/tiktok-campaign-build.md

### Q34
EXPERT. A Snap build uses Leads, goal PIXEL_PURCHASE, pixel and CAPI with
dedup id 'NA'. List every defect and its order of repair.

Expected: Goal and objective mismatch (use LEAD_FORM_SUBMISSIONS or a lead
pixel goal); a purchase pixel on a lead business; a placeholder dedup id
breaks deduplication, so conversions double. Fix the id first, wait 24 hours
for the reading to clear, then the goal.

File: playbooks/snapchat-campaign-build.md

### Q35
EXPERT. A Snap Target Cost bid is set at AED 3 with a bid estimate of 8 to 9.
Predict delivery and explain what the bid means.

Expected: Delivery is likely to stall: the bid is a goal and may be exceeded,
but 3 is far below the estimate range. Raise towards the estimate or start on
AUTO_BID. For impressions, the bid is a cap and would not be exceeded.

File: playbooks/snapchat-campaign-build.md

### Q36
EXPERT. Search campaign on Target CPA; Google's 17 August 2026 change affects
it how, and what do you do on the day?

Expected: It changes how budget-limited Target CPA and Target ROAS campaigns
bid, so traffic and results may swing for a while. Do not edit in the first
days; read after 14 days against the 30-day, 30-conversion benchmark, and keep
the budget unchanged.

File: playbooks/google-ads-build.md

### Q37
EXPERT. A lead business imports offline leads without GCLID and with hashed
emails older than 63 days. What matches and what does not?

Expected: Without GCLID, matching relies on user data alone, which Google says
is less accurate (GCLID is required if no tag collects data). A GCLID is kept
90 days and hashed data older than 63 days is not used, so older rows fall
out. Use Data Manager from June 2026.

File: playbooks/google-ads-build.md

### Q38
EXPERT. Performance Max shows ROAS 900% after launch; the brand Search
campaign's sales fell. What happened and how do you fix it?

Expected: PMax took brand queries as new demand. Add brand exclusions, a
shared negative list, and an exact-match brand Search campaign (an identical
exact keyword beats PMax). Re-read incrementally, not by ROAS.

File: playbooks/google-ads-pmax-demand-gen-build.md

### Q39
EXPERT. Demand Gen on Target ROAS stalls at 30 conversions in 35 days. What do
you do?

Expected: Under the 50-in-35-days condition (10 in the last 7), or 100 across
the account. Use Maximise conversion value or Maximise conversions until
volume is there; do not switch bidding mid-learning.

File: playbooks/google-ads-pmax-demand-gen-build.md

### Q40
EXPERT. Why are conversion value rules better than editing conversion values
by hand for a lead business?

Expected: A rule multiplies the value by place, audience or device in real
time and steers Smart Bidding, while reported and bid values stay aligned; a
manual edit is static. Set rules from the client's sales answers, not guesses.

File: playbooks/google-ads-build.md

### Q41
EXPERT. The Google Ads Editor posted duplicates after a CSV import. Where did
it go wrong and how is it prevented?

Expected: Imported CSV changes land as proposals; ad group or campaign names
that did not match created new items. Prevent by exporting first, editing that
export, reviewing proposals before posting, building paused and checking in
the web account.

File: playbooks/google-ads-build.md

### Q42
EXPERT. Consent mode: which three types exist and what is the pack's limit on
claiming UAE use?

Expected: ad_storage, ad_user_data and ad_personalization. It is set
when the client's site has a consent banner, and the pack claims no
compliance. The banner is the client's and the measurement
pack's.

File: playbooks/google-ads-build.md

### Q43
EXPERT. Why is an Arabic TikTok ad safe-zone check different, and what is the
cost of ignoring it?

Expected: Arabic regions use right-to-left safe-zone files, which move where
captions and buttons sit; a creative built on the left-to-right file can have
the offer hidden under interface elements. Use the Arabic files.

File: playbooks/tiktok-campaign-build.md

### Q44
EXPERT. A Google Search campaign moves from Maximise conversions to Target CPA
after 12 conversions in 30 days. Judge it.

Expected: Premature: Google says judge a Target CPA over at least 30
conversions in 30 days. With 12, stay on Maximise conversions with no target
(a Target ROAS on Search needs 15), then set the target at or above the
observed CPA.

File: playbooks/google-ads-build.md

### Q45
EXPERT. Which Snap objects limit what an optimisation goal may be, and what
does the objective_v2 table add?

Expected: The campaign objective (Awareness and Engagement, Traffic, Leads,
App Promotion, Sales) with promotion type and conversion location (web, app,
lead form) decides the goals offered; dynamic ads, SKAdNetwork and regulated
categories narrow them further.

File: playbooks/snapchat-campaign-build.md

### Q46
EXPERT. A TikTok Smart+ Web campaign wins on CPA in a closed-beta post.
Explain why that is not a basis for a client promise and how to test it here.

Expected: The 29% CPA gain is TikTok's own closed-beta figure for catalogue
ads, not a UAE result. Test by running Smart+ and a manual campaign with the
same event, budget and creative; switch automation off one module at a time to
find the cause.

File: playbooks/tiktok-campaign-build.md

