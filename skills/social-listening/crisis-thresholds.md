# Crisis thresholds

Read when setting alerts or deciding whether a spike is a crisis. The
numbers are starting points from judgment; fit them to the client's
own baseline within the first month. The response itself is in the
community pack's crisis playbook; this file sets when to call it.

## 1. Baseline first

1. Pull 8 weeks of volume per hour and per day for the tested query.
   Done when you hold mean, median and the 95th percentile for each.
2. Mark known events (campaigns, sales, Ramadan, holidays) and exclude
   them from the baseline, or keep a separate baseline for them
   [judgment].
3. Record the usual negative share, only if the sentiment test passed.

A tool's own spike detection exists [S3]; read how it defines a spike
before relying on it.

## 2. Three signals

Alert when any one signal trips; escalate on two.

- Volume: hourly mentions above 3 times the baseline hourly mean, or
  above the 95th percentile for 3 hours in a row [judgment].
- Negativity: negative share above baseline by 15 points over 3 hours,
  with at least 30 negative posts [judgment]. A negative share on 8 posts
  is not a signal.
- Voice: a post about the client from an account with large reach,
  media, a regulator, a government account or a public figure,
  at any volume [judgment].

## 3. Severity ladder [judgment]

- Level 0, watch: one signal, under 30 negative posts. Read 50 posts,
  log, check again in 2 hours.
- Level 1, alert: one signal and a cause found (a post, an outage, a
  claim). Tell the social media manager and the account manager within 30
  minutes.
- Level 2, crisis: two signals, or a safety, health, legal or religious
  claim, or a regulator or media account involved. Tell the account
  manager at once; the client gets a written alert (app and email);
  pause scheduled posts until the client decides.
- Level 3, major: sustained for 6 hours, or press coverage. The
  managing director is told; the client owns every public statement.

Health, finance and legal topics go to level 2 at the first credible
claim, whatever the volume [judgment]. Religious or national
sensitivity, and anything touching a ruler or a government body, goes
straight to the account manager.

## 4. Check what it is

Before escalating, read 50 posts and answer, with links:

1. Is it about the client? (name collision, a rival's issue)
2. Is it true? (outage, defect, a fake screenshot)
3. Who started it, and who is amplifying? See
   [reading results](reading-results.md).
4. Is it a coordinated burst of near-identical posts?
5. Is the language Arabic, English or mixed? The Arabic reader agents
   read the Arabic posts; machine translation misses sarcasm [S18].

## 5. Time zones and hours

Alerts run 24 hours; the client's people do not. Set a night rule: level 2
sends the written alert at once; level 0 and 1 are logged and go in the next
morning's digest [judgment]. Weekend and Ramadan evening peaks are normal for
many sectors; keep separate baselines for them.

## 6. Worked example (fictional)

Daleel Home Care, Abu Dhabi. Baseline: 12 mentions an hour. At 21:00 a
video of a flooded flat tagged with the brand gets 60 mentions in an
hour (5 times) and 38 of 55 labelled posts are negative; a news account
with 400,000 followers quotes it. Three signals trip: level 2. The
social media manager pauses scheduled posts, the account manager writes to
the client, and the copywriter drafts the reply for the client's release.
Cause found by 21:40: a
technician's visit three days ago; the client confirms and prepares a
fix. A tool that missed a third of negatives would have shown 25 of
38 and fewer alerts, which is why negative recall is a pass-line item.

## Failure modes

- Alert fatigue: a threshold that fires daily; re-fit to the 95th
  percentile after two weeks.
- A threshold set from a quiet period: first busy week pages everyone.
- Reading a negative share on a handful of posts.
- Sentiment-only alerts: volume and voice also matter.

## Choosing

- A brand with under 5 mentions an hour: count per day and alert on
  the 95th percentile of the daily count; the hourly rule fires on
  noise. Not the 3-times rule.
- A brand with steady volume and a campaign calendar: separate
  baselines for campaign weeks. Not one 8-week mean.
- A sector with claim risk (clinic, bank, food safety): the voice
  signal and the level 2 rule for credible claims. Not a volume rule
  alone.
- A client with no night staff: level 2 sends the written alert to
  their named contact; levels 0 and 1 wait. Not a rota nobody
  owns.
- A tool with its own spike alert: use it as a second signal after
  reading how it defines a spike. Not as the only alert.

Traps: a rival's crisis that tags the client by name collision; a paid
campaign that raises volume and looks like a spike; a tool outage that
shows a drop and is read as calm.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
