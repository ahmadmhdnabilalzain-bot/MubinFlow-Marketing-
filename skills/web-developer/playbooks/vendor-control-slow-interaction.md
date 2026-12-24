# Playbook: a slow tap caused by a vendor's control

Trigger: a button, menu or form answers late and the profile points at
a script the client does not own (chat widget, review badge, consent
tool, booking widget, a tag), or a vendor's demo shows timings the
field does not. Output: a diagnosis with times, the fix chosen, a
prevention rule in the build file, in the `qa-report`.

Decision rule: prove the script is the cause with two recordings (with
and without it), then choose the lightest fix that keeps what the
client needs from it. Prevention is a budget and a register, not trust.

Verified: 2026-12-13

## Diagnose

1. **Get the field number.** INP at the 75th percentile, mobile; good
   is 200 ms or less, poor above 500 ms. [S2] Done when you know the
   page, the band and whether it is URL or origin data.
2. **Record the real tap** in the Performance panel on a throttled
   profile: tap the control, find the long task or long animation
   frame that overlaps it. A task of 50 ms or more is long. [S258]
3. **Name the owner.** Long Animation Frames attribute scripts over
   5 ms to a source; cross-origin frames and workers are not attributed
   [S258], so for those compare two recordings instead.
4. **Prove it.** Record again with the script blocked (staging, or
   DevTools request blocking). Done when the same tap shows its
   delay change by a number you can quote in milliseconds.
5. **Pick the fix, lightest first** [judgment]:
   - load it after the first interaction or when idle, not on the
     product and cart pages;
   - load asynchronously or deferred; a synchronous third-party
     script blocks the page build [S263];
   - ask the vendor for the lighter embed or a setting;
   - replace it with a plain link (WhatsApp, phone) when the control
     brings less than it costs.
6. **Re-measure and retest tracking.** Done when the tap is inside
   budget, cart and pixels still fire once, and the client has the
   before and after in milliseconds.

## Reconcile a vendor's demo with the field

A demo is one page, one fast machine, warm cache, no consent banner,
no other tags. The field is every visitor at the 75th percentile. [S1]

1. Reproduce the demo's conditions, then add one difference at a time:
   mid-range phone, throttled network, cold cache, the real tag set,
   consent state. Done when you can name the step where the number
   moves most.
2. Report both numbers and the step. The client's field figure is the
   one that counts; the demo is a best case. [judgment]
3. Put the vendor's claim in the contract wording only as a field
   figure at the 75th percentile, mobile.

## Prevent

- Write a third-party budget in the build file ([performance budget](
  ../frameworks/performance-budget.md)); a new script that breaks it
  has its cost in milliseconds shown to the client before it goes on.
- Keep a register: script, purpose, owner, date added, consent
  category ([vet an app or plugin](vet-app-or-plugin.md)).
- Re-measure INP after every tag or app change; on our own site alert
  when field INP leaves "good" ([monitor](monitor-and-maintain.md)).

## Failure modes

- Removing the script from the lab page while field users still load
  it on another template.
- Blaming the vendor without a with and without recording.
- A fix that breaks the cart pixel: always retest tracking.

## Choosing

- **Delay the script, replace it, or remove it**: delay (idle or after
  first interaction) when the client needs the feature but not on
  product and cart pages; replace with a plain link (WhatsApp, phone)
  when the control brings less than it costs; remove when nothing
  measures its value.
- **Field data, or a lab recording**: field INP at the 75th percentile
  decides whether there is a problem; the lab recording finds the
  cause. Report both.
- **Vendor demo, or our reproduction**: reproduce the demo's
  conditions, then add real conditions one at a time and name the step
  where the number moves most.
- **Does not fit**: slowness caused by our own code; use the
  [core web vitals](core-web-vitals.md) playbook.
- **Trap**: a fix that is only tested on the page profiled; check the
  other templates that load the script.
