# Questions

Factual questions an agent must answer from the pack.

### Q1
What header carries the API key, and where must it never appear?

Expected answer: The `x-api-key` header; never in the address, where logs and
caches keep it.
File: `how-the-api-works.md`

### Q2
What does `cache_max_age` accept, what does a hit cost, and what comes back on
a hit?

Expected answer: One of 1d, 3d, 7d, 14d, 30d (another value is a 400). A hit
costs 0 credits and returns `cached: true`, `cached_at` and `credits_charged:
0`.
File: `how-the-api-works.md`

### Q3
Does a request with `cache_max_age=1d` and one with `30d` read different
cached copies?

Expected answer: No. One cache per resource; the value only sets how old a
copy is accepted.
File: `how-the-api-works.md`

### Q4
What are the credit packs, and the price per thousand one-credit requests?

Expected answer: Free 100 credits; Freelance USD 47 for 25,000 (USD 1.88 per
1,000); Business USD 497 for 500,000 (USD 0.99 per 1,000); Enterprise from
1,000,000.
File: `credits-and-costs.md`

### Q5
What does an AI transcript cost by default, and with
`allow_long_transcription=true`?

Expected answer: Default: 1 credit flat for videos up to 120 seconds, no AI
over that. With the opt-in, every successful AI transcript costs 10 credits
per started minute, so 177 seconds is 30 and 60 seconds is 10; none or error
is 0.
File: `credits-and-costs.md`

### Q6
Name four calls that cost more than one credit.

Expected answer: Media download 10 (1 if no media); Instagram comments with
replies 15; TikTok audience demographics 26; Google company ads with
`get_ad_details` 25; creator email finder 10 when an email is found.
File: `credits-and-costs.md`

### Q7
What does a ScrapeCreators credit cost through Firecrawl, and what does the
Firecrawl price work out to on Standard?

Expected answer: Two Firecrawl credits per vendor credit. Standard is USD 83
for 100,000 credits, so USD 0.00166 per vendor credit (Hobby USD 0.0064).
File: `credits-and-costs.md`

### Q8
Which vendor fields are omitted on the Firecrawl route, and what replaces them
for spend?

Expected answer: `credits_charged` and `credits_remaining` (vendor account
fields). Spend is read from the Firecrawl credit meter before and after.
File: `firecrawl-route.md`

### Q9
Which profile endpoints exist in the Firecrawl catalogue of ScrapeCreators
capabilities?

Expected answer: None. Instagram, TikTok, Facebook, X, YouTube channel and
LinkedIn profile reads are absent; so are transcripts and the four vendor ad
libraries.
File: `firecrawl-route.md`

### Q10
Which Firecrawl tools discover contracts for free, and which run and bill a
capability?

Expected answer: Free: `alexandria_library_search`, `firecrawl_find_tools`,
`firecrawl_search` with sources alexandria. Billed: `alexandria_library_read`
(up to ten calls) and `firecrawl_scrape` with an `alexandria` body.
File: `firecrawl-route.md`

### Q11
What is Adyntel's price for a Meta ad library page, and when is a page free?

Expected answer: 9 credits when the page has ads; an empty page or HTTP 204
costs nothing.
File: `ad-libraries.md`

### Q12
Does the official Meta Ad Library API return a UAE commercial ad? What does it
return?

Expected answer: No. It returns ads about social issues, elections or politics
delivered anywhere in the last seven years, and ads of any type delivered to
the UK or EU in the last year. AE is an accepted country code but UAE
commercial ads do not come back.
File: `ad-libraries.md`

### Q13
What is the TikTok Commercial Content Library's coverage?

Expected answer: EEA, Switzerland and the UK, kept about a year after the last
view; no UAE coverage. This pack tags it [unverified] (help page refused
scraping).
File: `ad-libraries.md`

### Q14
Why must Meta company ads be fetched by `pageId` rather than `companyName`?

Expected answer: The name lookup can select the wrong company and give
inaccurate results.
File: `ad-libraries.md`

### Q15
How does an Instagram age-gated profile answer on `/v1/instagram/profile`?

Expected answer: HTTP 403, `success: true`, `age_restricted: true`, error
forbidden, message 'Profile is age restricted', 0 credits.
File: `instagram.md`

### Q16
What do the older Instagram HTTP 200 placeholders for private, restricted or
missing accounts cost?

Expected answer: 1 credit; their JSON `errorStatus: 404` is not the HTTP status.
File: `instagram.md`

### Q17
Why can an Instagram app show more views than the API returns?

Expected answer: The API returns Instagram-only public play counts; the app
can show Instagram plus Facebook. The vendor's 29 April 2026 example: 76,648
plus about 90,000 is about 167,000.
File: `instagram.md`

### Q18
What does `require_play_counts=true` do?

Expected answer: Requires a numeric non-negative `play_count` on every
returned video or reel; a missing one returns an uncharged error (503 on
reels) instead of a paid partial page.
File: `instagram.md`

### Q19
How many pages do Instagram hashtag and reel search allow, and what are they?

Expected answer: Pages 1 to 11; page 12 or more is a 400. They are Google-
indexed, best-effort, not a native hashtag feed.
File: `instagram.md`

### Q20
What are the three TikTok rules for a missing post?

Expected answer: Keep known URLs and refresh with the video endpoint; use the
feed for discovery with the creator's region; never treat a missing item as
deleted and keep the last known record.
File: `tiktok.md`

### Q21
What must stay fixed through a TikTok profile-videos cursor chain?

Expected answer: `region`, `sort_by` and `include_pinned`; changing one means
restarting from page one. Deduplicate by `aweme_id`.
File: `tiktok.md`

### Q22
What is TikTok `music_info.user_count`?

Expected answer: The count of videos using that exact sound, not unique users,
and not the app's grouped Posts total.
File: `tiktok.md`

### Q23
Are TikTok keyword-search `date_posted` and `sort_by` reliable?

Expected answer: No. They are forwarded upstream and not reliably enforced;
sort and filter locally by `create_time`.
File: `recipes-trends.md`

### Q24
How many posts per page does Facebook return for page posts and group posts,
and for reels?

Expected answer: 3 posts a page for both; up to 10 reels a request.
File: `facebook.md`

### Q25
Why is a Facebook reel view count from the list imprecise?

Expected answer: It comes from the public badge and is rounded (27K becomes
27000); a precise count needs the post call and is still not guaranteed.
File: `facebook.md`

### Q26
What does X `user-tweets` return?

Expected answer: About the 100 most popular tweets, not chronological or
latest; not usable for cadence.
File: `x-twitter.md`

### Q27
Is X search through the API native?

Expected answer: No. It finds Google-indexed post URLs; coverage is
incomplete, recent posts can be missing, ranking is Google's; cursors 1 to 11.
File: `x-twitter.md`

### Q28
What are the YouTube comment caps?

Expected answer: About 1,000 top comments or 7,000 newest.
File: `youtube.md`

### Q29
Which YouTube search `sortBy` values work?

Expected answer: Only relevance and popular; view_count, upload_date and
rating return a 400.
File: `youtube.md`

### Q30
What are LinkedIn's hard limits for company posts and job search?

Expected answer: Company posts: page 1 to 7. Job search cursor maximum 990;
job type, experience and remote filters return an uncharged 400.
File: `linkedin.md`

### Q31
What does the creator email finder not prove?

Expected answer: An empty result is not proof that no address exists; returned
addresses may be a creator's, manager's or booking contact and are not
verified for delivery.
File: `other-platforms.md`

### Q32
What does the vendor's data storage setting change, and not change?

Expected answer: Owners and admins can stop saving request parameters and full
responses (and cache writes). It does not delete earlier data, does not
anonymise requests, and basic usage is still logged.
File: `how-the-api-works.md`

### Q33
What does the vendor's Terms of service say about using returned data?

Expected answer: The customer may use it however they want, including
commercial use, resale and processing with third-party AI providers; the
customer is solely responsible for platform terms and laws; no uptime or
accuracy promise.
File: `terms-and-privacy.md`

### Q34
What are the stop rules for pagination and when is `complete` true?

Expected answer: Stop on null cursor or `has_more` false, the since-date
reached, the page limit, the credit ceiling, a duplicates-only page, or two
failures. `complete` is true only for the first two.
File: `bulk-and-pagination.md`

### Q35
What does the product's port do with a figure the source does not give?

Expected answer: The figure is absent and named in `notRead` with a reason; it
is never 0, and the record is refused if a figure is both given and named, or
absent and unnamed.
File: `adapter.md`

### Q36
What bounds does today's Apify adapter apply?

Expected answer: 30 posts a run, USD 0.10 a run, 120 seconds, USD 2 total per
process, 5 MB an answer; a price table older than 45 days refuses.
File: `adapter.md`

### Q37
Which action may an agent never take with the vendor's machine payments?

Expected answer: Buy credits or set up a wallet; purchases are a person's
decision.
File: `integrations.md`

