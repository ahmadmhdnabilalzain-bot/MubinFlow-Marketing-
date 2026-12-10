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
