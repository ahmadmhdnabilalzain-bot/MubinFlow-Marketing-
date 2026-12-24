# When a tool cannot be trusted

Read after a failed sentiment test, a coverage gap, a figure that looks
wrong, or a client question the tool cannot answer.

## 1. Decide what failed

- Query fails ([query testing](query-testing.md)): fix the query; the
  tool is not at fault yet.
- Sentiment fails ([pass line](sentiment-pass-line.md)): go to step 2.
- Coverage fails (known posts not in the tool): go to step 3.
- Data cannot be had (platform closed to the tool): go to step 4.

## 2. Sentiment fails

1. Find where: per stratum and per class. A tool that fails on dialect
   and passes on English is usable for English.
2. Use it for what it passed. If only English passes, report English
   sentiment and say Arabic is not measured.
3. Negative flagging: if negative recall passed, use the tool to find
   negatives and read them. Otherwise read everything above a volume
   rule: all posts from accounts above 50,000 followers, plus 100
   random posts a day [judgment].
4. Try one alternative, then test it the same way: our own seat with a
   frozen prompt, or a tool already set up (a new paid tool needs the
   owner). A model trained or tuned for
   Arabic may beat a general one, and a general chat model may trail
   tuned models on dialect [S15]; both need the test.
5. Agent-read sample for a share. To state a sentiment share within a
   margin at 95 percent confidence, read this many random posts:
   about 96 for 10 points, 196 for 7 points, 384 for 5 points (the
   normal approximation, worst case 50 percent) [S22]. Two readers on
   the first 50 to check agreement.
6. Report counts, not shares, where you read fewer posts than that.

## 3. Coverage fails

1. List missed posts and the reason (source not collected, language
   filter, spelling, hidden).
2. Fix spelling and filter reasons; re-test recall.
3. For source gaps, add a `web_search` route: the platform's own search each
   week for the 10 core terms, logged with date and count; Google
   Alerts for the web [S8].
4. Report the gap on the page, in plain words: "This tool does not
   collect closed groups or WhatsApp." Never present a partial count as
   the market.
5. If the gap sits where the client's audience speaks (for example
   Arabic on a platform the tool lacks), tell the account manager:
   it is a tool choice for the client, not a workaround for you.

## 4. Data cannot be had

- State what you cannot see and why, citing the platform rule you read
  ([platform access](platform-access.md)).
- Use owned data and public pages the platform allows.
- Do not use scraping, fake accounts, or a login to a private group.
  Decline and escalate; see [privacy and terms](privacy-and-terms.md).

## 5. A vendor claim you cannot check

- A list of "supported languages" is a claim of input, not accuracy
  [S1][S3]. Ask for per-variety accuracy and how it was measured
  (questions in [platform access](platform-access.md)).
- A benchmark score for a research model is not the vendor's tool
  ([Arabic sentiment research](arabic-sentiment-research.md)).
- Until the test is run, mark every sentiment figure from the tool as
  "not tested on Gulf Arabic".

## 6. What to tell the client

One paragraph: what the tool can see, what the test showed (counts,
verdict), how many posts were read, what is not measured, what would close
the gap. Show the client no cost or hours (4bn, 5ca); a new paid tool
needs the owner.

## Failure modes

- Publishing the chart because the client asked, with a footnote no
  one reads.
- Switching tool after each fail without a test.
- Using an LLM label without a test and a frozen prompt.
- Reading 20 posts and calling it a share.

## Choosing

- A query that fails precision: fix the query first. Not a tool
  change.
- Sentiment fails on dialect only: keep the tool for English and
  negative finding; the reader agents read Arabic. Not a new tool before a test.
- A source the tool does not collect and the client's audience uses:
  tell the account manager it is a tool choice for the client; add
  the weekly search route meanwhile. Not a workaround by scraping.
- A margin for an agent-read share: 384 posts for 5 points, 196 for 7,
  96 for 10 [S22]; fewer posts give counts only.
- A vendor that lists many languages: ask for per-variety accuracy.
  A language list is input, not accuracy.

Traps: switching tool after every fail without a test; reading 20
posts and calling it a share; a chart published because the client
asked, with the caveat in small print. Platform access changes: see
[platform access](platform-access.md) for what was read on 2026-12-14.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
