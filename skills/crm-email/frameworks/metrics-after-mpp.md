# Framework: metrics after mail privacy protection

Verified: 2026-12-14 (Klaviyo rows re-read the same day [S12124]
[S12106])

Use before reporting, testing or triggering on opens. Do not use opens
as the only signal for any decision.

## What changed

Apple's Mail Privacy Protection loads remote content, including tracking
pixels, whether or not the person engages, and hides the IP address
[S6]. Gmail serves images through Google's proxy, so counts and timing
shift [S38]. Result: opens are inflated and time-stamped wrongly for a
large share of consumer lists.

## Metric ladder (strongest first)

1. Revenue or pipeline per recipient, from a holdout where possible.
2. Conversions and revenue attributed in the platform and the CRM.
3. Unique clicks per delivered message; filter clicks in the first
   2 seconds as security scanners where the platform allows.
4. Replies and WhatsApp reads or replies.
5. Unsubscribe and complaint rates (guardrails; see
   [deliverability](../playbooks/deliverability.md)).
6. Opens: a directional signal for subject-line tests only, and only on
   the non-Apple segment.

## Rules

- Tag Apple Mail opens where the platform can, and report non-Apple
  opens separately; if it cannot, report opens as "indicative".
- Do not build triggers ("opened but did not click") on opens alone.
  Use click, site visit or purchase events.
- Engagement for sunset rules is click, purchase, reply or site
  activity within the window, not opens; see
  [frequency and sunset](frequency-sunset.md).
- Subject-line tests: pick the winner on clicks or revenue; use opens
  only when a click is rare and the audience is mostly non-Apple.
- Compare like with like: a year-on-year open rate fall since 2021 is a
  measurement artefact, not a creative decline. State this to clients.

## The platform fields (Klaviyo, read 2026-12-14)

- Apple Privacy Open: a True or False property on Opened Email events
  from 20 November 2021; earlier opens may carry no flag. False means
  not identified as an automatic open, which is not proof a person read
  it [S12124].
- Bot Click: a True or False property on Clicked Email (from 1 January
  2022) and on Clicked SMS. SMS bots come mainly from link previews that
  phones and carriers load, and from carriers checking content
  [S12106].
- Segment conditions that work [S12124] [S12106]:
  1. Engaged: opened with Apple Privacy Open false, or clicked, in the
     last 30 days, or subscribed in the last 15 days.
  2. Unengaged MPP openers: at least one MPP open ever, and zero
     non-MPP opens and zero clicks in a window that matches the send
     rhythm; keep the same window in both conditions.
  3. Human clicks: Clicked Email at least once with Bot Click equals
     false.
- A person with two inboxes on one address can show both kinds of open
  on one message [S12124].
- Bot clicks do not change what a campaign costs or conversions such as
  Active on Site or Placed Order, but a bot click can be the last click
  before a conversion and steal the attribution. If bots are heavy,
  read Active on Site rate in place of click rate [S12106].
- No one can stop bot clicks. A branded click-tracking domain, no link
  shorteners, no links to unknown external sites and a good sender
  reputation make inbox providers less likely to test links [S12106].

## Worked mini-example

Rimal Roastery: 6,100 contacts with consent on record; 62 per cent of
opens come from Apple Mail. The welcome email shows a 58 per cent open
rate and a 2.1 per cent click rate. Of every 100 recipients, 58 "open"
and 36 of those opens are Apple's, so at most 22 per 100 are opens the
platform can trust, and that is a floor because Apple users open too.
Report: "22 per cent opens outside Apple (a floor), 2.1 per cent click,
AED 3.40 revenue per recipient". The last figure decides whether the
flow is working.

## Choosing

- Subject-line test on a list that is mostly non-Apple (under about 45
  per cent of opens from Apple Mail): opens as a tie-breaker only, on
  the non-Apple segment; clicks decide.
- Mostly Apple list (Rimal at 62 per cent): clicks or revenue per
  recipient; opens are not a test metric.
- A click rate that jumps overnight on a link-light email: check Bot
  Click before celebrating; compare Active on Site.
- A trigger on "opened, did not click": rebuild it on click, visit or
  purchase events; not on opens.
- A B2B list behind corporate security gateways: expect bot clicks on
  every send; use replies and meetings.

## Failure modes

- Reporting a rising open rate as a win: check the Apple share first.
- Cutting subscribers for "no opens": you remove active Apple users.
- Counting bot clicks as engagement: a dead profile stays on the list.
- Treating "Apple Privacy Open is false" as proof of a human read.
