# Playbook: listen to comments, replies and creator posts

## Trigger

A ride has posted; a format is rising and the question is how people
take it; a slot idea needs the audience's own words; the weekly watch
needs "what people ask". Output: themes with counts and the ideas they
feed, in working notes and in the ride review.

## Inputs

The post or the format; the span (7 days); the language(s); the
`public_read` route for the client's own and named accounts; a
`web_read` of the public post where that cannot, else "not read"
(ScrapeCreators is held, 4ic); the
[social-listening](../../social-listening/SKILL.md) pack's rules for
queries, tools and limits.

## Steps

1. Test the source before counting: run the query as it stands (the
   draft, unedited) or open the post and confirm that what comes back
   is the subject, in each language. Replay it first
   ([replay a query](replay-a-query.md)); the repost rule is in
   [query testing, Step 0](../../social-listening/query-testing.md):
   a repost matches only on its shortened text, so run it again with
   `-is:retweet` and note the gap. Done when both counts are recorded.
2. Take a sample, not the top: the latest 50 replies, and 20 from the
   top, kept apart. Done when each sample has a count.
3. Tag each reply with one theme: question, praise, objection, request,
   tag-a-friend, joke, spam, risk (faith, state, group, health claim).
   Done when themes sum to the sample.
4. Count, never name: store counts and a quoted line only when it holds
   no name, handle or private detail. Done when the notes have no
   person in them.
5. Read the creators' posts on the same thing as themes too: what the
   creator did, in what language, with which sound, and how the audience
   replied. Done when two to five creator posts are summarised.
6. Turn themes into ideas: a question repeated 5 or more times is a
   slot (an answer post); an objection repeated is a thing to avoid or to
   meet in the caption; a request is a format. Done when each idea names
   its theme and count.
7. Risk theme: any reply naming faith, a ruler, a group or a health
   claim goes to the [sensitivity screen](../frameworks/sensitivity-screen.md)
   and the account manager the same day.

## Decision points

- Fewer than 20 replies: "not enough to say"; do not report a split.
- A theme from one account's fans only: say so; do not generalise.
- Comments in Hindi, Urdu or Tagalog: a blind model reader of that language;
  never guess.
- A complaint that needs a reply: pass to the reply queue (community
  pack); the trend watch never replies.

## Failure modes

- Reading only the loudest replies.
- Storing a commenter's name "just in case".
- Treating bots and spam as sentiment.
- Counting one phrase copied 20 times as 20 voices.

## Worked example

Sahaab Skin Clinic's "skin barrier" reel. 50 latest replies, Arabic and
English: 19 questions (on products, on price, on whether it hurts), 12
praise, 8 tag-a-friend, 6 spam, 3 requests for a booking, 2 objections.
No health claim in the replies. Ideas: an answer reel for "does it
hurt" (19 questions, 11 on that), for Dr Reem to review; booking
requests go to Faisal through the reply queue. `by Fri 2026-12-18
12:00 Gulf` for the slot idea.

## Effort

30 minutes a ride; 15 for the weekly read.

## Traps

- Quoting a commenter by name or handle; keep counts and themes.
- Reading only the top replies; sample the newest too.
- Counting a bot burst as a theme.

## Choosing

- A live ride: read replies at 24 hours and 7 days; themes with
  counts only.
- A rising format: read creator posts, not only comments; the
  makers show how it is used.
- A sensitive subject: screen replies first, store nothing, report a
  count.
- Arabic and English threads: read both; one is not a sample of the
  other.
