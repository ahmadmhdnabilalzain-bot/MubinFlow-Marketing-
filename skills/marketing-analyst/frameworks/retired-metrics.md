# Framework: retired metrics and benchmarks to refuse

Verified: 2026-12-10

## When to use

A client, an old guide or a vendor deck quotes a metric or a rule that
used to circulate. Answer with the current measure and why.

## The list

1. **Bounce rate under 40 per cent, time on site over two minutes.**
   Old primers used these as health marks. In GA4 a bounce is a session
   that was not engaged, and an engaged session lasts over 10 seconds,
   or has a key event, or has two or more page views [S220]. Use
   engagement rate and key-event rate for the page's job; set the
   client's own target from its history [judgment].
2. **Social shares, fan counts and likes as the goal.** Not outcomes.
   Report reach, saves, replies and downstream leads from the
   [measurement](../../measurement/SKILL.md) pack.
3. **Domain authority or any third-party score as a ranking signal.**
   A vendor index; not a metric Google uses. Report visibility and
   clicks from Search Console.
4. **A "Panda"-style penalty frame.** Core and helpful-content systems
   change; diagnose from traffic by page group and date, not by a
   nickname. [judgment]
5. **Pageviews as a lead measure; vanity follower growth.** Count
   qualified leads and revenue (see
   [measurement plan](../playbooks/measurement-plan.md)).
6. **Engagement pods, bought engagement, follower swaps.** They create
   counts that no customer produced and corrupt baselines. If found in
   a client's history, mark the window, exclude it from baselines and
   tell the account manager.
7. **Platform-reported conversions as the outcome.** Reconcile first
   ([platform vs analytics](platform-vs-analytics.md)).

## Failure modes

- Comparing GA4 bounce with an old Universal Analytics bounce: the
  older one counted single-page visits [unverified]; GA4 uses [S220].
- Quoting a 15-year-old statistic with a new date on it.

## Re-read 2026-12-14 [S14114]
The Analytics Help page on these two metrics says: an engaged session
lasts longer than 10 seconds, or has a key event, or has two or more
page or screen views; engagement rate is the share of engaged
sessions, and bounce rate is its opposite, the share of sessions that
were not engaged. Most reports do not show either metric by default,
so an Editor adds them to a detail report. `first_visit`, `first_open`
and `session_start` do not count towards engagement even when marked
as key events [S14114].

## How to answer a client who quotes a retired number
1. Name the current measure and its definition in one line.
2. Say what the old number could not tell them.
3. Give the client's own history as the target, with an interval.
4. Write the replacement into the measurement plan so the question
   does not return.

## Decision rules
1. **Never compare** a GA4 bounce rate with an old benchmark; the
   definitions differ [S14114].
2. **Page job decides the metric.** A one-page contact site can have a
   high bounce and a healthy key-event rate; judge by the key event.
3. **Third-party scores** are reported as context, never as a target.
4. **Bought or swapped engagement** is marked, excluded from the
   baseline, and escalated to the account manager.
5. **Dated statistics**: quote only with the year of the study and
   its market; a UAE reader should see a UAE or labelled-regional
   figure `[judgment]`.

## Traps
- Telling a client their bounce rate is "good" because it is low:
  under the new definition a low bounce may reflect two page views
  from a confusing menu.
- Dropping a metric the client's board still reads without a
  bridge; keep both for one quarter, labelled.
- Treating a vendor score change as a Google event.
- Using engagement rate as an outcome; it is a quality signal for
  traffic, not revenue.

## Choosing
- Engagement rate: fits judging traffic quality by channel or page;
  does not fit judging a campaign's business result, which needs key
  events and CRM outcomes.
- Key-event rate: fits a page with one job; does not fit an
  information page, where scroll or return visits are the near
  alternative (state the definition).
- Search Console clicks and visibility: fit organic judgement instead
  of a third-party authority score.
- Qualified leads: fit any lead-gen client in place of pageviews or
  follower counts.
Choose the replacement by the page's job and the decision the number
feeds.

Sources: [S220], [S14114].
