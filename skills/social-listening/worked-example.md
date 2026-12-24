# Worked example: Sahaab Skin Clinic

Read for a full set-up and a first report on a fictional client. All
numbers marked "illustrative" are invented to show the method; they
are not measurements. Real values: to measure in the first real job.

Client: Sahaab Skin Clinic, Jumeirah, Dubai; Instagram and Google
reviews are its main channels; audience Arabic and English speakers
(see `docs/standards/fixture-clients.md`). Healthcare claims are
reviewed by the medical director; the listening report states no
medical claim.

## 1. The query (version 1)

- Core: "Sahaab Clinic" OR "Sahaab Skin" OR sahaabclinic OR "عيادة سحاب"
  OR "سحاب للجلدية" OR "sa7ab clinic" OR "Sahab Clinic"
- Context for the bare name سحاب: AND (عيادة OR جلدية OR ليزر OR حجز OR
  clinic OR laser)
- Particles: بعيادة سحاب، لعيادة سحاب، وعيادة سحاب
- Hashtags: #SahaabClinic, #عيادة_سحاب, #سحاب_كلينك
- Noise after the first read: -"سحاب أسود" -"clouds" (weather posts)
- Sources: X, Instagram public, Facebook public pages, Google reviews
  through the client's own export, news feeds.

Log row: version 1, date, author, blocks, sources, gaps (closed groups,
WhatsApp, TikTok comments not covered).

## 2. Query test (illustrative)

- Precision: 100 recent plus 100 random hits; 78 relevant at first.
  Top noise: a weather account. Added the noise terms; second read 86
  relevant (interval about 78 to 91). Pass.
- Recall: gold set of 60 known posts (the client's tagged posts, 20
  untagged mentions found by search, reviews). Found 38: 63 percent.
  Misses: Arabizi spellings (9), a hashtag without underscore (6),
  a platform not collected (7). Added variants, re-ran: 46 of 60 (77
  percent). Pass, with the platform gap stated.

## 3. Sentiment test (design as in sentiment-test-design)

- 200 posts drawn across 5 weeks in the strata set out in the design
  file. Readers: the gulf-reader, a second blind agent (Gulf
  dialect, via the attested-usage reads) and the English
  reader agent; kappa 0.66 after one rule change on religious phrases.
- Illustrative result: accuracy 0.71; Gulf dialect stratum 0.58;
  English 0.82; negative recall 0.64. Verdict: conditional (see
  [pass line](sentiment-pass-line.md)).
- Decision: the tool finds negatives; the marketing analyst reads
  every flagged negative; no sentiment split in the client report; the
  English share is shown with its test line; Arabic share reported as
  counts.

## 4. First report (one page)

1. Headline for action: weekend waits, named in 14 of 31 negative
   posts read; three linked examples. (Illustrative.)
2. Volume and share of voice in the set of the clinic and two named
   rival clinics, queries tested to the same standard; share by
   language [reading results](reading-results.md).
3. Topics after reading: waiting time, price of laser packages, doctor
   praise, parking.
4. Who is speaking: top 10 authors hold 22 percent of volume; two are
   staff; one is a local influencer who is a paid partner (labelled).
5. News: two items in a daily, one wire reprint; Arabic and English
   counted once each ([news monitoring](arabic-news-monitoring.md)).
6. Alerts set: volume 3 times the baseline mean, negative share
   +15 points with 30 posts, and any regulator or media account
   ([crisis thresholds](crisis-thresholds.md)).
7. Not measured: closed groups, WhatsApp, TikTok comments, Arabic
   sentiment share. To close: more agent reading, or a tool that passes
   an Arabic test; no cost is shown (4bn).
8. Next test: 3 months, or sooner on a tool update.

## 5. What a senior notices

- The brand name is a weather word; a plain query would have returned
  mostly clouds.
- The tool passed on English and failed on dialect; a single average
  would have hidden it.
- The report states the gaps; the client can still act on the waiting
  time finding.

## 6. Choosing, as the example shows it

- The brand name is a common word: context block, noise terms, two
  precision rounds. Not a bare-name query.
- The tool failed Gulf dialect: counts for Arabic, a share for
  English. Not one blended share.
- The client has two rival clinics: the same tested query standard
  for each, or the share of voice is not comparable. Not a rival
  query written in a hurry.
- A health claim in a post: level 2 on the first credible claim,
  whatever the volume ([crisis thresholds](crisis-thresholds.md)).

## 7. Traps in this example

- Reading the illustrative figures as benchmarks. They are invented
  to show the method; the first real job measures its own.
- Quoting a private person's post in the report. Paraphrase; link
  only public accounts ([privacy](privacy-and-terms.md)).
- A recall gold set of 60 posts is small; at 60 the interval is wide
  (63 percent is roughly 50 to 74 percent, Wilson [S22]). State it.
- Kappa 0.66 is above the 0.60 line but not far above it; re-test
  readers on the first 50 new posts [S14700].

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
