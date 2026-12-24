# Checklist: flow go-live

**Advice only: not a service we sell.**

Run before switching on an automation, and again after any change to
its trigger, filter or content.

- [ ] Trigger event fired in test and appeared with the right fields.
- [ ] Entry filter tested with one person who should enter and one who
      should not; both results recorded.
- [ ] Re-entry rule set deliberately (once, or after N days).
- [ ] Exit conditions tested: purchase, booking, reply, unsubscribe.
- [ ] Suppression against competing flows tested.
- [ ] Every step has a delay stated in hours or days, in GST.
- [ ] Each message passed [pre-send](pre-send.md) as a template.
- [ ] A cap on daily enrolments exists for the first week.
- [ ] Back-fill decision made: existing contacts who match the trigger
      are either excluded or deliberately enrolled, in batches.
- [ ] Monitoring: owner, dashboard, and an alert on send volume that
      doubles or falls to zero.
- [ ] Safe stop: how the specialist pauses the flow in one step is
      written down; it logs the stop and tells the performance lead and
      account manager at once. Restarting is a release.
- [ ] First live run: first ten real sends read by `packages/watch`
      rules and the seed-test evidence (automated readers).
