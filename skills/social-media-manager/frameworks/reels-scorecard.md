# Reels scorecard: watch time, like rate and send rate

## When to use

Use when a reel under- or over-performs and you must say why, and
before any reel goes into the weekly report. Do not use it for stories
(see [stories](../playbooks/stories.md)) or paid video, whose hook and
hold rates are in the measurement pack.

## The three diagnostics

Instagram's head, Adam Mosseri, wrote on his own account on 21 January
2025 that for connected reach (followers) and unconnected reach
(non-followers) the top three ranking signals are watch time, likes
and sends, so creators should watch average watch time, likes per
reach and sends per reach; likes weigh slightly more for connected
content and sends slightly more for unconnected. Read 2026-12-14.
[S20310] A 2026 industry survey repeats it second-hand. [S173] Instagram's own
pages confirm that watch time and retention feed reel recommendations,
and the creator tools report views, watch time and interactions.
[S159] Use the three as a scorecard:

- Average watch time: total watch time divided by plays, read against
  reel length (watch time as a share of length is the fair comparison).
  [S159]
- Like rate: likes divided by reach (viewers). The head of Instagram
  names likes per reach as a top signal, the more weighty for
  followers. [S20310]
- Send rate: shares or sends divided by reach. The survey recipe adds
  likes and sends over reach as one watchability and shareability
  figure. [S173] Sends are slightly more important for non-follower
  reach, by the head of Instagram's own wording. [S20310]

Use viewers, not views, as the denominator, so a replayed reel does not
flatter its rates. [S157] Name the denominator in the report.

## Decision rules

Compare each number with the account's median for the same format and
length band over the last 10 reels [judgment]; whether a gap is real is
the [noise rule](social-metrics.md#noise-and-the-sample-floor).

- Watch time lags, likes and sends normal: the hook or the pace is
  wrong. Rewrite the first 3 seconds and cut dead air; see
  [hooks](hooks.md) and [retention](retention-engineering.md).
- Watch time normal, likes lag: the payoff is flat. Change the ending
  or the promise, not the opening.
- Watch time and likes normal, sends lag: the idea is private or not
  useful to pass on. Rework the angle toward "send this to someone who
  needs it" (a checklist, a warning, a place) [judgment].
- All three above median: log the hook, length, audio and topic; repeat
  the pattern three times before calling it a formula (see
  [social metrics](social-metrics.md), rule 5).
- Reach high, all three below median: a trend rode the reel; do not
  copy the topic.

## Worked mini-example

Rimal Roastery, ten-reel median: watch time 41% of length, like rate
3.1%, send rate 0.6%. A new reel scores 39%, 3.0%, 0.2%. Watch time and
likes are normal; sends lag. The idea ("our new roast") was news for
the brand, not for a friend. Next reel: "three signs your V60 is
over-extracted", built to be sent. Result is read after 48 hours.

## Failure modes

- Reading a trial reel's numbers as a verdict: they show a test
  audience; see [Instagram](../playbooks/platform-instagram.md).
- Comparing a 12-second and a 60-second reel by raw seconds.
- Using the survey's quote as a platform rule in a client document.

## Advanced method: the denominator and the length band

Group the last 20 reels into length bands (for example under 15
seconds, 15 to 30, over 30). Compute the three medians per band, not
across all. A reel is read only against its band. Re-compute the bands
quarterly, because the account's mix drifts.

## Traps

- Reading the scorecard at 6 hours: sends and watch time settle over
  days; read at 48 hours and again at 7 days.
- A boosted reel scored with organic medians.
- Like rate on views for one reel and on viewers for the next.
- Calling a 3 per cent like rate good without the band median.
- Reading a reel that was reshared by a large account as the
  account's own pull.

## Choosing

- A reel for awareness: read send rate and non-follower reach first.
  Not like rate.
- A reel for a service enquiry: read watch time and profile visits.
  Not sends alone.
- A trial or test reel: read for the hook only. Not the whole card.
- A very short loop: watch time as a share of length can pass 100 per
  cent; use the platform's own retention curve.
