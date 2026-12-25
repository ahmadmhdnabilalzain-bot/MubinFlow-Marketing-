# Sentiment test design

Verified: 2026-12-10

Read when testing a listening tool, or a model such as Claude, on
sentiment for Gulf posts. This file writes the test. Run it on the
client's own data; do not buy a paid run to fill it in. Results are
"to measure in the first real job".

## Why test

- A vendor says what its model supports, not how well it reads this
  brand's posts. One vendor states typical accuracy of 60 to 75 percent
  and notes that two humans agree on sentiment about 80 percent of the
  time [S1].
- Language lists are long: 44 officially supported sentiment languages
  at one vendor [S1], "127+" at another with Arabic named [S3]. Neither
  claim says how the model handles Gulf dialect, Arabizi or sarcasm.
- Research shows dialect is harder than Modern Standard Arabic for
  general models [S15], and sarcasm detection stays weak (F1 0.62 for
  the best entry in one shared task) [S18].
- A general chat model can be tested the same way. Its language table
  includes Arabic [S25]; that table is not a Gulf sentiment test.

## The test set: 200 posts

Take 200 public posts about the client or its category, collected with
the tested query ([query testing](query-testing.md)). Strata, as
targets [judgment]:

- 70 Gulf dialect in Arabic script.
- 40 Modern Standard Arabic (news-like, formal).
- 30 Arabizi or mixed Arabic and Latin.
- 40 English written by Gulf residents.
- 20 short, emoji-led or sarcastic posts.

Rules for the draw:

1. Sample at random inside each stratum across at least four weeks,
   not one busy day. Done when no date holds over 15 percent.
2. Include at most two posts per author. Done when a count by author
   shows it.
3. Include posts the tool called positive, negative, neutral and
   unlabelled in proportion to its output, plus 20 extra from its
   rarest class so that every class has enough items [judgment].
4. Remove duplicates and reposts; keep one.
5. Strip nothing else: keep emoji, hashtags and mentions as posted.
   Replace names of private people with "[person]" in the record; keep
   public figures and the client's brand as is.

## Size: what 200 can and cannot show

At 200 posts a measured accuracy of 75 percent has a 95 percent
Wilson interval of about 69 to 80 percent [S22]. So 200 detects a
gap of 10 points or more, not 3 [judgment]. A class with under 30
posts gives a rough per-class figure only; state the count beside it.

## Labelling

1. Two labellers read each post blind to the tool's label: the gulf-reader and a
   second blind reader agent (Gulf only); dialect words are attested as in the
   gulf-reader's attested-usage check
   (`../gulf-reader/frameworks/attested-usage.md`). Done when both have labelled
   all 200.
2. Use the classes and rules in the [labelling guide](labelling-guide.md).
3. Compute Cohen's kappa between the two [S20]. Gate: 0.60 or better;
   below 0.60 the labelling rules are unclear and results are
   unstable, so revise the guide and relabel the disagreements [S29].
   Raw agreement alone overstates reliability [S29].
4. Settle each disagreement by discussion; a third reader decides
   persistent ties. The result is the reference label.
5. Record the share of posts the labellers judged unreadable or off
   topic; the tool's treatment of them is scored separately.

## Running the tool

- Tool: export the tool's sentiment label for the same 200 posts
  (paste the posts as saved searches or use its export). Record the
  tool version and date.
- Model: give the model each post in a separate request, with the
  classes defined in the labelling guide and the instruction to return
  one label. Fix the prompt and keep it. Do not send names of private
  people; see [privacy and terms](privacy-and-terms.md).
- Do not tune the prompt or the tool settings on these 200 posts and
  then score on them. If you tune, hold out 100 new posts for the final
  score [judgment].

## What to produce

The confusion table, per-class precision and recall, macro-F1, and a
list of the 20 worst misses with the reason (dialect, sarcasm, Arabizi,
negation, religious phrase, emoji). Scoring is in
[pass line and cadence](sentiment-pass-line.md); the log is the
[record sheet](record-sheet.md).

## Failure modes

- Labellers that miss Gulf usage mark religious courtesy phrases as positive or
  negative; see the guide.
- One-sided sample: all posts from a complaint thread; the tool looks
  better or worse than it is.
- Scoring on data the tool was shown while tuning.
- Using posts the labellers already know the tool's answer to.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
