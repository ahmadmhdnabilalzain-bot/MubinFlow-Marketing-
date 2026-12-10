# Questions

Factual questions an agent must answer from the pack.

### Q1
What happens if a Places Text Search, Nearby Search or Place Details call has no
field mask, and where is the mask sent?

Expected answer: It returns an error: there is no default field list. The mask
goes in the X-Goog-FieldMask header or the fields parameter.
File: `places-fields-and-skus.md`

### Q2
A Text Search mask holds places.id, places.displayName and places.rating. Which
SKU is billed, at what first-tier price, and how many free requests a month?

Expected answer: Text Search Enterprise, because the highest field (rating) sets
the SKU for the whole request: USD 35 per 1,000, with 1,000 free requests a
month.
File: `places-fields-and-skus.md`

### Q3
What does a Text Search with only places.id cost, and what is different on
Nearby Search?

Expected answer: Text Search Essentials IDs Only: free and unlimited. Nearby
Search has no IDs-only SKU; even places.id is billed as Nearby Search Pro (USD
32 per 1,000, 5,000 free).
File: `places-nearby-search.md`

### Q4
State pageSize for Text Search: range, default, and what happens above the
range, below zero, and with maxResultCount.

Expected answer: 1 to 20, default 20. Above 20 is set to 20; negative is
INVALID_ARGUMENT. maxResultCount is deprecated and ignored when pageSize is also
sent.
File: `places-text-search.md`

### Q5
How many places can a Nearby Search return, and can it be paged?

Expected answer: At most 20 (maxResultCount 1 to 20, default 20). Its parameters
list no page token, so split the circle instead.
File: `places-nearby-search.md`

### Q6
What are the limits and shapes of locationBias and locationRestriction on Text
Search?

Expected answer: Use one, never both. Bias takes a circle (radius 0 to 50,000 m)
or a rectangle; restriction takes a rectangle only and only for category
queries.
File: `places-text-search.md`

### Q7
How does minRating behave?

Expected answer: 0 to 5 in steps of 0.5; the value rounds up to the next half,
so 0.6 removes every place rated under 1.0.
File: `places-text-search.md`

### Q8
A second Text Search page fails with INVALID_ARGUMENT. Likely cause?

Expected answer: A parameter other than pageToken, pageSize or maxResultCount
differs from the first call; rebuild the body from the first request.
File: `places-text-search.md`

### Q9
Does the documentation state a total cap on Text Search results, and what does
the product's adapter assume?

Expected answer: The pages read state 20 per page and a token, but no total cap.
A live test on 2026-12-10 returned 20, 20, 20 and then no token (60 distinct
IDs), so 60 is the practical cap, as the adapter assumes.
File: `places-text-search.md`

### Q10
Which Places data may be stored and for how long?

Expected answer: The place ID indefinitely; latitude and longitude up to 30
consecutive calendar days. Names, addresses, ratings, reviews and the rest may
not be stored.
File: `places-terms.md`

### Q11
How do you refresh a stored place ID, and what does it cost?

Expected answer: Place Details with only the id field, at no charge; Google
advises refreshing IDs older than 12 months. NOT_FOUND means the ID is obsolete.
File: `places-details-photos.md`

### Q12
Distinguish the INVALID_REQUEST and NOT_FOUND errors for place IDs.

Expected answer: INVALID_REQUEST: the ID was truncated or altered. NOT_FOUND:
the ID is obsolete (closed, moved, remapped); re-run the original search, billed
normally.
File: `places-errors.md`

### Q13
How many reviews and photos does a Place return at most, and what is the photo
size range?

Expected answer: At most 5 reviews (sorted by relevance) and 10 photos.
maxHeightPx and maxWidthPx each 1 to 4800.
File: `places-details-photos.md`

### Q14
What are the Google Maps logo attribution size rules and the text attribution
size range?

Expected answer: Logo height 16 to 19 dp with 10 dp clear space left, right and
top and 5 dp below. Text 'Google Maps' at 12 to 16 sp, weight 400, never
translated or recased.
File: `places-terms.md`

### Q15
May Places latitude and longitude be used for point-in-polygon analysis?

Expected answer: The policies page lists it as a derived-content example not to
do. The pack reports the page and claims no compliance; ask counsel.
File: `places-terms.md`

### Q16
Compare the first-tier price of Place Details Enterprise and Text Search
Enterprise, and say what that means for refresh versus discovery.

Expected answer: USD 20 versus 35 per 1,000, but a search page returns up to 20
places for one request, so discovery is cheaper via search; Details suits known
IDs.
File: `places-cost-and-quota.md`

### Q17
What are the monthly free usage caps per SKU tier?

Expected answer: Essentials 10,000, Pro 5,000, Enterprise 1,000 events; IDs Only
SKUs are unlimited free. Tiers aggregate over the billing account's month.
File: `places-cost-and-quota.md`

### Q18
Cost 12 categories x 5 districts x 3 pages of Enterprise Text Search.

Expected answer: 180 requests x USD 0.035 = USD 6.30 gross (about AED 23 at the
Central Bank of the UAE rate of 3.6725); net zero if at least 180 of the 1,000
free events remain.
File: `places-cost-and-quota.md`

### Q19
What happens to an Autocomplete session that is abandoned or whose token is
reused?

Expected answer: An abandoned session is billed per request as if no token; a
reused token makes the session invalid, billed per request.
File: `places-details-photos.md`

### Q20
Are two Text Search runs of the same query guaranteed to match?

Expected answer: No; the page says the list is not guaranteed consistent for
identical requests. Compare IDs, record the date.
File: `places-map.md`

### Q21
What is the default rankPreference for a Text Search category query and for
Nearby Search?

Expected answer: Text Search: RELEVANCE (leave unset for a named place or area).
Nearby Search: POPULARITY; DISTANCE is the alternative.
File: `places-text-search.md`

### Q22
Which includedType and strictTypeFiltering behaviour applies to Text Search?

Expected answer: includedType takes one Table A type and only biases; set
strictTypeFiltering true to make it a filter.
File: `places-text-search.md`

### Q23
Why not use rating alone to rank competitors?

Expected answer: A rating from few reviews is unreliable; sort by review count
first, compare within a category, and note ratings are Google users only.
File: `places-recipes.md`

### Q24
How should Arabic names be requested and matched?

Expected answer: Send languageCode ar, check displayName.languageCode, run
English and Arabic passes separately and match businesses by place ID, never by
name.
File: `places-recipes.md`

### Q25
State the default YouTube Data API quota and how search.list differs.

Expected answer: 10,000 units a day for all other methods; search.list has its
own bucket of 100 calls a day at 1 each (granular quota from June 2026).
File: `youtube-quota.md`

### Q26
When does the YouTube daily quota reset, and what time is that in Dubai?

Expected answer: Midnight Pacific Time: 11:00 or 12:00 in Dubai depending on US
daylight saving (UTC-7 or UTC-8 against UTC+4).
File: `youtube-quota.md`

### Q27
Give unit costs: channels.list, videos.list, captions.list, captions.download,
liveChatMessages.list.

Expected answer: 1, 1, 50, 200 and 5 units. Every request costs at least 1,
including invalid ones.
File: `youtube-quota.md`

### Q28
Cost a snapshot of one channel with its latest 50 films.

Expected answer: 3 units: channels.list (1) + playlistItems.list page of 50 (1)
+ videos.list for 50 ids (1).
File: `youtube-quota.md`

### Q29
What filter rule does channels.list have, and how many channels can one call
read?

Expected answer: Exactly one of forHandle, forUsername, id, managedByMe, mine
(none or several gives 400). id takes up to 50 channels for 1 unit.
File: `youtube-channels-videos.md`

### Q30
How accurate is subscriberCount and what if it is hidden?

Expected answer: Rounded down to three significant figures; if
hiddenSubscriberCount is true it goes only to the owner. Treat as a band; absent
is 'not read'.
File: `youtube-channels-videos.md`

### Q31
Is dislikeCount available?

Expected answer: No: it has been private since 13 December 2021 except for the
video owner's authenticated calls; favoriteCount is deprecated and always 0.
File: `youtube-channels-videos.md`

### Q32
How long may public YouTube statistics be stored?

Expected answer: No more than 30 calendar days for non-authorised data; the
policy's example is a channel's subscriber count. Then delete or refresh.
File: `youtube-terms-errors.md`

### Q33
Name view-count rule changes that break a series.

Expected answer: 31 March 2025: Shorts views count on start or replay. The
revision history also gives first-frame counting (27 August 2026 entry) and co-
views from 16 November 2026.
File: `youtube-channels-videos.md`

### Q34
What did June 2026 change for the YouTube API?

Expected answer: Granular quotas began with videos.insert and search.list in
their own buckets, and videos.batchGetStats was added at 1 unit in its own
10,000 a day bucket.
File: `youtube-quota.md`

### Q35
Give commentThreads.list limits and two characteristic errors.

Expected answer: maxResults 1 to 100, default 20; order time or relevance.
commentsDisabled (403); processingFailure (400) when order=relevance is combined
with allThreadsRelatedToChannelId or searchTerms. totalResults is the current
page count.
File: `youtube-search-comments.md`

### Q36
What are the videos.list id and chart rules?

Expected answer: Up to 50 ids; maxResults and pageToken are ignored with id;
exactly one of chart, id, myRating. mostPopular reflects music, movies and
gaming charts since 21 July 2025.
File: `youtube-search-comments.md`
