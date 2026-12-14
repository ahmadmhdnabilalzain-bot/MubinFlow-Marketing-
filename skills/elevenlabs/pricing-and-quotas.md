# Pricing and quotas

Verified: 2026-12-14

List prices are in US dollars and the same on every plan; self-serve
plans deduct credits at a plan-specific rate [S11]. Prices exclude
taxes [S11]. The figures below are what the page showed on the
verified date; re-read it before quoting a client.

## List prices

- Speech: Eleven v4 USD 0.08 per 1,000 characters; v4 Turbo 0.04; v3
  0.08; v3 Conversational 0.04; Multilingual v2 0.08; Flash and Turbo
  0.04 [S11].
- Music: USD 0.15 a minute, plus USD 1.50 per finetune; the page
  states a 5 minute limit and commercial use on Starter and above
  [S11].
- Sound effects, voice changer, voice isolator: USD 0.12 a minute each
  [S11].
- Speech to text: Scribe v3 and v2 USD 0.20 an hour, batch; realtime
  0.22; keyterm prompting 0.05 an hour extra; transcript editing 0.066
  an hour extra; billed per second with no minimum [S11].
- Dubbing v2: USD 2.20 a minute per target language; Dubbing v1 USD
  0.33 a minute, 29 languages, against 92 for v2 [S11].

Rule of thumb from the pages: about 1,000 characters a minute of speech
(100,000 characters is about 100 minutes), so a minute of v4 voice is
about USD 0.08 [S1][S11].

## Plans (monthly list)

- Free: 10,000 characters on v4, v3 and Multilingual v2; 20,000 on
  Turbo-class models. Voice Library voices cannot be used through the
  API on Free [S11]. Commercial use is not allowed on Free [S13].
- Monthly list prices: Starter USD 6 (first month 1), Creator 22
  (first month 11), Pro 99, Scale 299, Business 990 [S11].
- Included v4 characters in the same order, from Free to Business:
  10,000; 75,000; 275,000; 1,238,000; 3,738,000; 12,375,000 [S11].

Pay-as-you-go credits convert at the plan's rate and expire 12 months
after purchase; Enterprise is billed on overage [S11].

## Concurrency and priority (requests at the same time)

Multilingual v2 / Flash / music / sound effects, by plan [S1]. The
table has no separate column for v4; its limit is not stated, so
measure it from the response headers:

- Free: 2 / 4 / 0 / 4, priority 3.
- Starter: 3 / 6 / 2 / 4, priority 4.
- Creator: 5 / 10 / 2 / 6, priority 5.
- Pro: 10 / 20 / 2 / 6, priority 5.
- Scale and Business: 15 / 30 / 5 / 8, priority 5.
- Enterprise: elevated.

Beyond the limit, requests queue behind lower priority, typically adding
about 50 ms; a 429 with `concurrent_limit_exceeded` means wait for
running requests to finish [S1][S9]. Response headers
`current-concurrent-requests` and `maximum-concurrent-requests` show the
position [S1]. Over-limit Enterprise requests may still succeed, slower
[S1].

Rule for batch jobs: run at most half the concurrency limit so a
person's own use of the same account is not starved [judgment].

## Costing a job (worked)

For Rimal Roastery (fictional): a 30-second English reel voice-over of
480 characters, 4 takes on Eleven v4: 4 x 480 = 1,920 characters, USD
0.154 at 0.08 per 1,000 [S11]. A 20-second café ambience loop, 3 takes,
if each is billed as a whole minute: 3 x 0.12 = USD 0.36 [S11]
[judgment]. A 30-second instrumental, 2 takes at USD 0.15 a minute,
whole minutes assumed: USD 0.30 [S11][judgment].

AED figures use the dirham's fixed rate of 3.6725 per US dollar
(Central Bank of the UAE, updated 10 Dec 2026): the voice job is about
AED 0.57, the ambience AED 1.32 and the music AED 1.10. State both
currencies to a client and say that the platform bills in dollars.

## Cost traps

- Re-takes: each is billed like the first; budget three takes per line.
- Tags and markup count as characters [judgment].
- Unset length on music and sound: the model chooses, and so does the
  bill; always set it [S5][S7].
- Free-plan tests for a client job: forbidden, commercial use is not
  allowed on Free [S13].
- Voice Library voices on Free through the API: refused [S11].
- Plan downgrades: unused credits remain until the cycle ends, then the
  account falls to Free [S11].
- Page read again 2026-12-14 [S17400]: every list price above held;
  the Scribe v3 live and Scribe v2 realtime price is USD 0.22 an
  hour, the same as the file says [S11].

## Choosing

- A short reel voice-over, many takes, a calm read: v4 at USD 0.08 per
  1,000 characters; the v4 Turbo price is half, so use it only for
  drafts and client previews, and render the approved line on v4 [S11].
- A live or agent voice: v4 Turbo, Flash or v3 Conversational at USD
  0.04; the page quotes about 75 ms for Flash and 280 ms for v3
  Conversational [S11].
- Long-form narration in a stable voice: Multilingual v2 at USD 0.08
  with its 10,000 character limit per request; split the script [S11].
- A film with many languages: Dubbing v2 at USD 2.20 a minute a
  language only when voice and emotion must carry across; v1 at USD
  0.33 for a rough guide track in the 29 languages it covers [S11].
- Not suited: the Free plan for any paid job; commercial use is not
  allowed there [S13]. Not suited: quoting a client from this file
  without re-reading the page, as prices change.
