# Reading results

Verified: 2026-12-10

Read when reporting share of voice, topic clusters or who is speaking.
The definition of share of voice sits in the measurement pack
([KPIs: reach, attention and engagement](../measurement/SKILL.md));
this file says how to read it from listening data.

## 1. Before any chart

Confirm, and print under the chart:

- query version and test dates ([query testing](query-testing.md));
- sources the tool covers for this client, and the ones it does not
  (private groups, closed messaging, some video apps) [S5][S9];
- date range and time zone (UAE is UTC+4);
- the sentiment test verdict ([pass line](sentiment-pass-line.md));
- the share of posts with no language or no label.

## 2. Share of voice

- Define the competitor set first, with a query for each member built
  and tested to the same standard. An untested rival query makes the
  share meaningless [judgment].
- Report mentions share and, beside it, reach or engagement share where
  the tool gives it. They disagree often: a rival with fewer mentions
  and one celebrity post wins on reach.
- Remove noise per brand before computing; a common-word brand
  inflates its own share. Re-run the precision sample for each
  rival.
- A change of under about 3 points between periods is noise unless the
  base exceeds a few thousand mentions [judgment].
- Split by language. A brand can lead in English and trail in Arabic;
  say so.
- Do not compare share across tools; each tool has its own coverage.

## 3. Topic clusters

Tools group posts by words or by model; the groups are a draft.

1. Take the tool's top 8 to 12 clusters. Done when each has a list of
   its 10 highest-volume terms.
2. Read 20 random posts per cluster, in both languages. Done when you
   can name the cluster in a client's own words ("wait times at
   weekends", "price of laser packages").
3. Merge clusters that read as one topic, split any that hold two,
   and relabel. Note clusters that mix languages; tools often split one
   topic into an Arabic cluster and an English cluster.
4. Size each topic after the merge. Report volume and the negative
   share, only if the sentiment test passed.
5. Rank by what the client can act on: service issues first, then
   product, then price, then noise.

A cluster built on a few viral posts is a story, not a topic; check
that no author holds over 20 percent of it [judgment].

## 4. Who is speaking

For the top 50 authors by mentions or reach, mark: client staff,
partner or influencer (paid or gifted), customer, competitor, media,
other. Done when each has a type and the evidence is a profile link in
the log.

- Concentration: the share of volume from the top 10 authors. Above 40
  percent, the picture is a few voices [judgment].
- Likely automated accounts: many near-identical posts, posting at all
  hours, no history; flag them, do not delete them from the data,
  and show results with and without.
- Paid content: posts that carry an advertising label are tagged
  separately; do not count them as organic opinion.
- Audience location: tools infer it from profile text; treat country
  splits as indicative, and never infer a person's nationality or
  religion from a name or dialect.
- Sources are not equal: a news repost is not a customer voice.

## 5. What to say to the client

- Lead with the one finding they can act on and the evidence (three
  posts, linked).
- Give the number with its base and the test line: "Sentiment tested
  on 200 posts on [date]: accuracy 0.78."
- State what the data cannot say: private channels, language gaps,
  accounts hidden by platforms.
- Do not call a movement a trend from one week.

## Failure modes

- Reporting sentiment split without the neutral share.
- Share of voice from untested competitor queries.
- Counting each repost as a separate voice; count originals and
  reposts apart.
- Clusters named by the tool's keywords instead of read posts.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
