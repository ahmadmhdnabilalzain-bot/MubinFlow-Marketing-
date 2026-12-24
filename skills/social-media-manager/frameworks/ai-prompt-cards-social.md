# Prompt cards for social analysis and planning

## When to use

Use to speed up the analysis and drafting steps in the
[monthly calendar](../playbooks/monthly-calendar.md) and weekly report.
A model drafts; the automated checks cover every number and every claim before
it reaches a client. The mix and ratio in card 4 are examples from a
vendor report, not evidence-based targets. [S173]

## Rules for every card

- Give the model the account's real export (posts, reach, saves,
  shares) and no personal data of followers.
- Ask for the working, then recompute two figures by hand.
- Strip any benchmark the model volunteers that has no source.
- Arabic output goes to the Arabic editor; never publish raw.

## Cards

1. Last 30 posts: "Here is a table of our last 30 posts with reach,
   saves, shares and comments. Group by pillar and format, list the
   three topics with the highest reach per post and the three weakest,
   and give the median per format. Show your arithmetic."
2. Caption variants: "Write five caption variants for this topic in
   this tone, each starting
   with a different first line, in the order's languages (Arabic formal
   unless a dialect is asked), with the keyword in the
   first sentence."
3. Reel ideas: "Give ten reel ideas tied to these three brand values;
   for each give the first three seconds, the on-screen text and who
   would send it to whom."
4. Calendar: "Draft a 30-day calendar in the UAE timezone with Saturday
   and Sunday as the weekend; per slot give format, pillar, job,
   hook and time. Mix is reach 50, trust 30, action 20; no more
   than one action post in five."
5. Three-month review: "From this export find best times and days,
   the topics with falling reach, and posts that earned follows."

## Quality gate

Two figures re-computed, sources named, no invented platform claim,
language checked.

## Failure modes

- Trusting a model's "best time to post": derive it from the export
  ([best time](best-time-to-post.md)).
- Pasting client names or customer data into a public tool.

## Platform rules for what the cards produce (read 2026-12-14)

- YouTube asks for disclosure at upload of realistic altered or
  synthetic content; unrealistic content and minor edits need none.
  Repeated non-disclosure can lead to a label added by YouTube,
  removal or loss of partner programme access [S15006].
- TikTok requires a label on realistic generated images, audio and video,
  by the creator toggle or text, and reads C2PA content credentials
  from files made elsewhere [S15007].
- Practical rule: a card that drafts words needs no label; a card that
  makes a realistic person, place or voice does, on every platform
  that asks, before scheduling. Log the label in the `publishing-log`.

## Advanced method: a card is a test, not a prompt

Run each card on a past month where you already know the answer (the
best and worst posts). If the model's top three differ from the known
three, change the card or drop it. Keep the card version in the log so
a report can say which version produced it.

## Traps

- Card 4's mix is an example, not a target: it makes the model plan to
  a ratio the account may not need.
- The model volunteers "best times" and hashtag counts that are
  invented; strip them.
- A realistic generated voice-over for a doctor: a regulated person's voice
  is not synthesised, labelled or not.

## Choosing

- Analysis of an export (card 1, 5): use the model, then recompute two
  figures. Not trust the model's totals.
- Caption variants: use the model for options, an editor for Arabic.
  Not raw publishing.
- Realistic AI video of a person or place: label it and hold for the
  client's look. Not publish unlabelled.
- A client who forbids AI: say so to the Account Manager; the order
  cannot be done without it. Do not use cards on their data.
