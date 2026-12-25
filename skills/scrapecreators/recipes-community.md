# Community recipes

Verified: 2026-12-14

For community work by the social media manager. Public comments on public posts
are data about the audience; they are also people. Reads here feed
analysis and a reply queue; the agent does not reply from a read
(SKILL.md, Acting alone).

## What comments are available

- Instagram comments (1 credit a page, 15 with replies), TikTok
  comments (1 credit a page with comments), Facebook comments (with
  `sort=all` for unfiltered), YouTube comments (top or newest,
  capped), LinkedIn comments (preview only), Reddit comments, Threads
  replies. [S3][S12]
- Replies are separate calls on most platforms (comment replies
  endpoints). Count the cost before asking for replies on every
  comment.

## Recipe 1: the client's own comment queue check

Not for scraping rivals: for the client's own posts when the client
has not connected the platform's inbox.

1. Post call to get the id; comments pages (3 pages).
2. Classify: question, complaint, praise, spam, other; language
   (Arabic, English, mixed, Hindi or Urdu in Roman script).
3. Output: unanswered questions and complaints with links, to the
   social media manager's queue. Prefer the platform's own inbox via the
   connected account when it exists; the public read misses hidden,
   filtered and deleted comments.

## Recipe 2: what the audience asks (rival or category)

1. Top five posts by engagement for the rival or hashtag.
2. Two comment pages each.
3. Extract questions (a question mark, Arabic "هل", "كم", "كيف",
   "وين", "is it", "how much", "where", "do you") and group them:
   price, availability, delivery, location, trust, product.
4. Output: ranked question themes with counts and two sample
   comments each (paraphrased; quoting a person is bounded by
   terms-and-privacy.md).

Worked example, fictional: Daleel Home Care studies two rival
air-conditioning servicers' Instagram posts in April. Of 148 comments,
52 ask price, 31 ask coverage ("Al Ain?"), 19 ask response time. The
finding: price and coverage questions go unanswered on the rivals'
posts; Daleel can put "from AED 290, Abu Dhabi and Al Ain" in the first
line of its own captions. The 148 is a sample, not the audience.

## Recipe 3: sentiment, honestly

1. Do not trust a score on short Arabic or mixed-language text from a
   generic classifier; test a sample of 30 first with
   `packages/listening` (`testSentiment`) and the Arabic gate (4me)
   [judgment].
2. Report counts by class and the tested sample's agreement, not a
   single "sentiment 72 per cent".
3. Sarcasm, dialect, emoji and transliteration (Arabizi) are the
   known failure zone.

## Recipe 4: crisis watch

1. A rise in negative comments on the client's posts: read newest
   comments hourly only inside the order's budget; use the
   platform's own notifications first.
2. Escalate to the account manager and the managing director from
   `org/org.json` on defined triggers: threats, regulated claims
   (health, finance), a viral complaint, a legal threat. The agent
   never answers from a read.

## Recipe 5: creator comment health

Advice only: not a service we sell. For influencer vetting:
sample 100 comments across five posts; share
that are generic ("nice", emoji only) and repeated across posts;
distinct commenters. A high generic share is a lead, not proof of
fake engagement [judgment]. Do not use audience age or gender
detection (terms-and-privacy.md).

## Handling people's data

- Keep username, comment text, date and post id only as long as the
  analysis needs; no profile photos; no cross-platform joins of
  people.
- Quote nothing that names a private person in a client deck; use
  counts and paraphrase.
- A user asking to be removed: pass it to the client; the vendor has
  a removal request route for its own results. [S10]

## Traps

- Treating the public read as the whole queue: hidden, filtered and
  deleted comments are missing, and a displayed total is not a
  promise that all can be fetched.
- Quoting a commenter by name in a client deck: store ids, text and
  dates; quote the text, not the person.
- Reading Arabic sentiment with an English lexicon: test a sample
  and give the Arabic editor the borderline lines.
- Replying from a read: the agent never does; replies come from the
  client's approved details only (LEDGER 4gj).

## Choosing

- The client's own posts and the client connected the account with
  the comments scope: the inbox through the connect service (the
  zernio pack's comments file) is the better read, since it sees
  hidden and filtered items; this public read is for accounts the
  agency is not connected to.
- A rival or category: recipe 2, two pages on five posts, questions
  grouped; a ceiling in credits set first.
- A suspected crisis: recipe 4, on a schedule the managing director
  approved, with the Arabic gate (4me) on the first batch.
- Sentiment for a report: recipe 3's honest version with n and the
  language mix; never a single percentage.
- Not suited: following an individual commenter or building a profile
  of one; stop and report.
