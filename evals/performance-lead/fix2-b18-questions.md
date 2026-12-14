# Fix wave 2 questions (performance lead)

### B18-Q1 (expert)
A refund arrives 12 days after a lead conversion that came through Data
Manager. What can you send, and what will bidding learn?

Expected answer: Data Manager cannot retract (no retraction type); restate
to 0 or use the Google Ads route. Inside 54 days for reports, outside the
7-day bidding window, so bidding ignores it. Wait 24 hours after the
original, then check the count fell.
File: `library/l1/conversion-adjustments.md`

### B18-Q2 (expert)
You retracted 6 conversions by mistake. How do you undo it?

Expected answer: No undo. Re-upload as new events with a new unique order
ID (such as a suffix) and a timestamp a few seconds different; the same
order ID is rejected. Later adjustments to a retracted conversion fail
silently.
File: `library/l1/conversion-adjustments.md`

### B18-Q3 (expert)
A Data Manager upload of adjustments fails entirely. Name two causes.

Expected answer: Fast-fail: one bad event rejects the request. An
adjustment without an identifier gives `NO_IDENTIFIERS_PROVIDED`; also
`TOO_MANY_EVENTS` over 10,000. Status is checked 30 minutes later with
`RetrieveRequestStatus`.
File: `library/l1/conversion-adjustments.md`

### B18-Q4 (expert)
A tag broke on 15 October; conversion delay is 5 days. Where does the data
exclusion start, and when do you judge the new target?

Expected answer: Start 10 October (conversions credit the click). After a
target change allow 1 to 2 conversion cycles to converge, then judge over
two cycles or two weeks, whichever is longer.
File: `frameworks/seasonality-auction.md`

### B18-Q5 (expert)
A LinkedIn contact list of 250 VIP clients is rejected. Why, and what
else would stop it serving?

Expected answer: Under the 300-row upload floor; it must also match 300
member accounts. Use the full CRM export; allow up to 48 hours.
File: `library/l1/linkedin-tiktok-in-depth.md`

### B18-Q6 (expert)
Which Lead Gen Form limits matter when a client wants 15 fields?

Expected answer: At most 12 fields (custom questions count, up to 3 of 100
characters); headline 60, details 160 characters; 20 hidden fields.
File: `library/l1/linkedin-tiktok-in-depth.md`

### B18-Q7 (expert)
A TikTok purchase is sent by Pixel and Events API. What prevents double
counting, and what must never be sent?

Expected answer: The same `event_id` and event name; deduplicated within
48 hours of the first. Never children's, health or financial data; no
Pixel on patient or account pages.
File: `library/l1/linkedin-tiktok-in-depth.md`

### B18-Q8 (expert)
A client on Google Ads API v24 and a Meta tool on Marketing API v24.0:
what is the status today?

Expected answer: Google v24 sunsets May 2027, plan the upgrade to v26.
Meta v24.0 expired 10 November 2026; v25.0 expires 23 February 2027; move
to v26.0 or v27.0 now.
File: `library/l1/api-versions-and-spend-cap.md`

### B18-Q9 (expert)
A Meta account stops spending in the 3rd week with budget left. First
check?

Expected answer: `spend_cap` against `amount_spent`. The cap is lifetime,
not monthly; at the cap all delivery stops until it is raised, deleted or
reset with `spend_cap_action`.
File: `library/l1/api-versions-and-spend-cap.md`
