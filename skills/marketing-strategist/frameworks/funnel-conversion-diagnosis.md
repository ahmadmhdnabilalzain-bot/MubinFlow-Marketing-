# Funnel and conversion diagnosis

Verified: 2026-12-10. Step 3b of the
[situation analysis](../playbooks/situation-analysis.md). The strategist
finds where demand is lost and sets the agenda; the CRO specialist
tests, the web developer builds, the analyst measures.

## When to use

Always, before spending more on traffic. Money added above a leaking
step is wasted: fix the biggest leak first.

## The five places demand leaks

1. **Speed and stability of the page that ads and search land on.**
   Good Core Web Vitals, measured at the 75th percentile of visits:
   largest contentful paint within 2.5 seconds, interaction to next
   paint at or under 200 ms, layout shift at or under 0.1 [S58][S59].
   Lab tests are a hint; field data (CrUX, Search Console) decides.
   Check mobile first: most UAE social traffic is mobile [judgment].
2. **Page match.** Does the page repeat the ad's promise in the first
   screen, in the visitor's language, with proof and one action?
3. **The form or checkout.** Count fields and steps; list payment
   options a Gulf buyer expects (card, wallet, cash on delivery, tabby
   or tamara where the client offers them); delivery date and fee shown
   early; guest checkout; Arabic and right-to-left layout that works.
4. **Call and chat handling.** Phone and WhatsApp are often the real
   conversion in the UAE. Measure missed calls, first-reply time and
   hours covered. Speed to lead matters: record time to first reply
   and set a target (minutes, not hours); the exact lift is
   `[unverified]` here, so set the target from the client's own data.
5. **Follow-up and show-up.** Booked is not attended: measure show-up
   (Sahaab 72 per cent, fixture) and no-shows; reminders by WhatsApp.

## Method

1. Take the funnel from the situation analysis step 3. Add one row per
   step above with rate, number of visits or leads, and source grade.
2. Estimate **value of a point** per step: if visit-to-lead rises one
   point, how many extra leads, and what is that worth at contribution?
   The largest value goes first.
3. Run the cheap checks yourself: a lab speed test, a mobile walk-
   through, a call mystery-shop and a WhatsApp reply-time test (a person
   places these; the agent writes the script).
4. List the fix per leak with owner, effort (hours or days), and the
   metric that proves it; send the speed and page items to the CRO
   specialist and the web developer, call handling to the client.
5. Set a **CRO agenda**: three to five tests, one hypothesis each, and a
   guardrail. Do not start paid scaling until the first two fixes ship
   or are scheduled.

## Failure modes

- Judging on bounce rate alone. Fix: use event conversion.
- Fixing the homepage when ads land on a form. Fix: trace by landing
  page.
- Ignoring the phone. Fix: call tracking, if absent, is the first fix.

## Worked example: Sahaab Skin Clinic

Booking page on a phone: about 2.6 MB, largest element at 4.6 seconds
(over 2.5), layout shift 0.18 (over 0.1) (fixture). Leaks, in value
order: slow page (demand lost before the form), no call tracking, reply
time of the front desk unknown, show-up 72 per cent. Agenda: compress
the 1.9 MB hero and defer the 160 KB chat widget; measure again in the
field; add call and WhatsApp click tracking; set a reply-time target;
add WhatsApp reminders to lift show-up toward 80 per cent (target; the
Faisal team confirms).
