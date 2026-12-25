# Statistics read-out: Souq Fresh (invented grocer, Dubai)

An invented business for this example; every figure is made up to show
the method. Playbook: [statistics read-out](statistics-readout.md).
Question: did a "delivery in 90 minutes" banner on the basket page raise
orders? Plan: fixed horizon, 3 weeks, metric orders per basket start,
guardrail: the average order (AED 140 today) falls by AED 5 at
most, CUPED on each shopper's orders in the
prior 28 days.

## Step 1 and 2: rule and ratio

End date reached, read once. Baskets: control 9,420, variant 8,980 (a
planned 50/50). Script: chi 10.5, p 0.0012. That is in the flag band (0.001
to 0.01), so the result is provisional until a cause is found.

## Step 3: the cause

By device: desktop 2,610 and 2,590 (fine); phone 6,810 and 6,390, with
the break in the in-app browser of a social app (2,120 and 1,690). The
banner script blocked there. Fix: serve the banner from the server-side
template and rerun the phone arm for two weeks. The first-run lift is not
reported.

## Step 4 to 7: the rerun

Rerun: control 11,300, variant 11,240 (p 0.69, clean). Orders per basket
start: control 31.4%, variant 33.0%; difference 1.6 points, interval
+0.3 to +2.9. CUPED on the 7,900 returning shoppers in each arm (r 0.55,
variance left 70%) gives +1.7, interval +0.6 to +2.8; new shoppers are a lead
only. Average order AED 139 against AED 140: inside the AED 5 guardrail.

Verdict: supported; interval +0.3 to +2.9 points. Value at the low end:
0.3 points of 11,240 variant baskets is about 34 orders a fortnight; at
AED 140, about AED 4,700 a fortnight, before margin and delivery cost. Learning:
test the promise at 60 minutes only if the kitchen can keep it.

## Check

Quality gate met: ratio output pasted, intervals shown, plan method kept,
guardrail read, value at the low end.
