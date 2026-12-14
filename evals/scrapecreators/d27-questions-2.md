# D27 questions: scrapecreators, part 2

### Q1
What are the two 402 cases and the fix for each?

Expected answer: the key hit its credit limit
(`api_key_credit_limit_exceeded`: raise the limit or reset usage) or
the team is out of credits (an owner or admin buys more). Neither is
retried.
File: `credits-and-costs.md`

### Q2 (select)
A key for an agent that is not ours: what setting?

Expected answer: the smallest credit limit that does the job, revoked
after; machine payments stay off.
File: `credits-and-costs.md`

### Q3 (expert)
How do you read the balance and what does it cost?

Expected answer: `GET /v1/account/credit-balance`, 0 credits, returns
`creditCount`; compare before and after a batch with summed
`credits_charged`.
File: `credits-and-costs.md`

### Q4 (expert)
A TikTok feed page is short. Conclusion about the creator?

Expected answer: none; the feed can omit posts; count from tracked
post URLs refreshed by video info; never treat a missing item as
deleted.
File: `tiktok.md`

### Q5 (select)
The client connected the account with comments scope: public read or
inbox?

Expected answer: the inbox through the connect service, since it sees
hidden and filtered comments; the public read is for accounts the
agency is not connected to.
File: `recipes-community.md`

### Q6 (expert)
What does the trend reader keep about a creator?

Expected answer: a one-way key, enough to count distinct creators;
no names ("store no people").
File: `adapter.md`

### Q7 (expert)
User-tweets on X: what is the sample?

Expected answer: about 100 top posts by popularity, not recent or
chronological; never read as cadence.
File: `x-twitter.md`

### Q8 (select)
LinkedIn: how do you present a rival's hiring?

Expected answer: a signal with the date from local filtering of job
search; not a plan; job filters for type and remote return an
uncharged 400.
File: `linkedin.md`
