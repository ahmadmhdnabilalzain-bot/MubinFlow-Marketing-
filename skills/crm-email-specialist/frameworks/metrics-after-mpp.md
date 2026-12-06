# Framework: metrics after mail privacy protection

Verified: 2026-12-06

Use before reporting, testing or triggering on opens. Do not use opens
as the only signal for any decision.

## What changed

Apple's Mail Privacy Protection loads remote content, including tracking
pixels, whether or not the person engages, and hides the IP address
[S6]. Gmail serves images through Google's proxy, so counts and timing
shift [unverified]. Result: opens are inflated and time-stamped wrongly for a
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

## Worked mini-example

Rimal Roastery: 9,400 contacts, 62 per cent on Apple Mail. Welcome
email shows a 58 per cent open rate and 2.1 per cent click rate. The
non-Apple open rate is 31 per cent. Report: "31 per cent real-open
estimate, 2.1 per cent click, AED 3.40 revenue per recipient". The
last figure decides whether the flow is working.

## Failure modes

- Reporting a rising open rate as a win: check the Apple share first.
- Cutting subscribers for "no opens": you remove active Apple users.
