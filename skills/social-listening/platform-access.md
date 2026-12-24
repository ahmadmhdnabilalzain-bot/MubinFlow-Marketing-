# Platform data access

Verified: 2026-12-10

Read when asking what a tool or an API can collect, or why a source is
missing from a report. Rules of use are on each platform's page; this
file records what was read.

## What was read

- X, 2026-12-14: pay-per-usage credits; reading a post costs 0.005
  USD per resource and the plan is capped at 3 million post reads a
  month; higher volume needs enterprise [S14703]. A weekly cost is
  therefore reads times price; state it before a wide query. A paid
  API needs the owner's approval first. Earlier reading below is
  kept.
- X: recent search covers the last 7 days and is open to all
  developers; full-archive search covers the whole archive and needs
  pay-per-use or enterprise access [S5]. Query length limits are 512
  characters for recent search at self-serve level and 1,024 for
  full archive [S6].
- YouTube Data API: a project gets a default quota of 10,000 units a
  day across ordinary calls, and search.list has its own bucket of 100
  calls a day by default [S7]. A client's channel comments are cheaper
  to read from its own account than to find by search.
- YouTube quota re-read 2026-12-14: default 10,000 units a day, search
  100 calls a day, list calls 1 unit, comment writes 50, reset at
  midnight Pacific time [S14704]. Same figures as the earlier reading.
- YouTube API clients must publish a privacy policy that explains what
  is collected, and must respect users' privacy [S32].
- TikTok Research API: eligibility is for academic institutions in
  listed regions and some not-for-profit bodies; an agency in the UAE
  does not qualify on that page [S9]. Commercial listening of TikTok
  therefore depends on a vendor's own agreements; ask the vendor which
  TikTok content it holds.
- Meta (Facebook and Instagram): the Content Library and API page
  (updated 2026-12-01, read 2026-12-14) describes a controlled-access
  tool for public content: approval and contract terms apply, the API
  runs only in Meta's secure research environment, and download is in
  the web interface only after approval [S14702]. It is a research
  route; it is not a commercial listening feed. Earlier reading
  (2026-12-10): the transparency page did not open. Ask the vendor
  which Meta data it holds.
- Reddit data terms: the official page could not be opened
  (https://www.reddit.com/wiki/api/ returned a block). Treat any
  statement about Reddit access and commercial terms as [unverified].
- Vendor language claims: one vendor reports sentiment in 127+
  languages with Arabic named [S3]; another reports 44 officially
  supported sentiment languages [S1]; a third offers an Arabic
  interface and says nothing about Arabic sentiment quality [S4].
  Claims of 218 and 100+ sentiment languages for two other vendors
  came from search summaries, not pages read [unverified].

## What no tool sees

- Private accounts, closed groups, WhatsApp and direct messages.
- Posts that platforms hide from search or limit by region.
- Deleted posts, unless the vendor stored them.
- Comment sections on video apps unless the vendor collects them.
- Posts in images and video (speech, text in image) unless the tool
  lists visual or audio listening; Talkwalker lists image and video
  recognition [S3].

State these gaps in every report ([reading results](reading-results.md)).

## Questions to put to a vendor (the client sends them)

1. Which sources and languages are collected for the UAE, and since
   when? 2. Which Meta and TikTok content do you hold, under what
   agreement? 3. What is the sentiment model, which Arabic varieties
   was it evaluated on, and what accuracy per variety? 4. How are
   Arabic spellings normalised? 5. How long is history kept, and how
   far back can I search? 6. What changed in the last 12 months?

Write the answers in the query log. Do not send these yourself;
contacting a vendor is the client's act (release level, LEDGER 4a).

## Owned data is the best source

For the client's own channels use the platform's own insights and
exports, comment exports and the inbox. They are complete for those
channels and need no inference. Use listening for the rest.

## Choosing

- Vendor claims: write what the page says and its date; a search
  summary is [unverified].
- A tool for UAE brands: ask for UAE sources and Arabic varieties
  first; platform lists next.
- A cheap or free route (a platform's own search, Google Alerts)
  covers a small brand; a paid tool needs the owner's approval and
  earns its cost only after it passes the query and sentiment tests.
- A platform page that blocks reading: log the failure with the date
  and mark the claim [unverified]; retry before the next report.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
