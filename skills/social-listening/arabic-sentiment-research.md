# Arabic sentiment research

Verified: 2026-12-10

Read when a client or a vendor cites an academic result, or when
choosing a model to test. Each line says what the paper measured, the
number as read, and what it does not tell you.

## What the studies say

- ORCA: a public Arabic understanding benchmark of 60 datasets across
  seven task clusters, used to compare 18 multilingual and Arabic
  models; it stresses that Arabic is a set of varieties, not one
  language [S11].
- ARBERT and MARBERT, with the ARLUE benchmark of 42 datasets in six
  task clusters; MARBERT is built for dialect and social-media text
  [S13].
- AraBERT: an Arabic-specific model; the authors call Arabic sentiment
  analysis hard for Arabic's morphology and limited resources [S12].
- GPTAraEval: a large evaluation of a general chat model on Arabic;
  smaller models fine-tuned on Arabic did better, and both ChatGPT and
  GPT-4 did worse on dialect than on Modern Standard Arabic [S15].
- Sarcasm and sentiment, ArSarcasm shared task 2021: the described
  system scored 0.62 F1 on sarcasm and 0.715 on a sentiment measure
  [S18]. Sarcasm stays a weak point for any system.
- Dialect identification, NADI 2024: the best team scored 50.57 F1 on
  the main dialect task; the authors call dialect processing still
  challenging [S16]. NADI 2021 built data from Twitter across 21
  countries and 100 provinces [S17].
- Model labels versus human labels: one study found labels from large
  language models, used for active learning, gave results as good as or
  better than human labels on some Arabic datasets, for example
  93 percent accuracy with 450 labelled samples on a delivery-app
  dataset [S19].

## How to use them

1. As a prior. Dialect is harder than Modern Standard Arabic, sarcasm
   is harder than plain praise, and a model built for Arabic usually
   beats one that is not [S15][S12][S13].
2. As a reason to test. None of these results is the accuracy of a
   vendor tool on the client's posts.
3. As a way to pick what to test: an Arabic-tuned model, a general
   chat model with a frozen prompt, and the vendor's own label.
   Pick two or three, not ten.
4. Check the data. Look at the platform, years and countries in a
   dataset before comparing it to Gulf posts; the study sources above
   do not say they hold a Gulf-specific test set [judgment].
5. Quote a paper only with its tag, its number and the sentence "does
   not describe this client's data".

## When the study is the wrong evidence

- A client says a tool "is 90 percent accurate in Arabic": ask on
  which data, for which variety, with how many labellers.
- A paper's F1 measures a hard shared task; a tool's accuracy on easy
  posts may be higher, and on sarcasm lower. The 200-post test settles
  it for you.

## Failure modes

- Using a leaderboard rank as a product choice.
- Treating labels from a chat model as ground truth for the test.
  The reference is always the two blind reader agents (the
  gulf-reader and a second reader, scored by `packages/listening`);
  model labels are a candidate under test.
- Reading a high accuracy on a two-class dataset as three-class
  performance.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
