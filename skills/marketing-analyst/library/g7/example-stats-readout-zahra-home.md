# Example: statistics readout, Zahra Home (invented)

Invented business: a Dubai home-décor online store. All figures are
invented for teaching.

Question: did the new free-delivery banner raise revenue per visitor
(RPV)? Test ran 4 whole weeks, 31,000 visitors per arm.

1. Shape: RPV is zero for 97 percent of visitors; order values are
   skewed; three corporate orders of AED 9,800 to 15,000 sit in the
   banner arm.
2. Outliers: on the log scale the robust z flags the three orders. They
   are real buyers (checked order ids), so they are capped at the 99th
   percentile for the read and reported both ways.
3. Power: CV of RPV about 4; 31,000 per arm gives about +9 percent
   detectable ([power by metric](power-by-metric.md)).
4. Family: one primary metric (RPV); five segment cuts exploratory.
   BH over five segment p-values at q 0.10 keeps none.
5. Read: capped RPV +6 percent, interval -3 to +15 percent; uncapped
   +21 percent, driven by the three orders. Bayesian P(banner better)
   0.86 with expected loss 0.4 AED per hundred visitors.
6. Claim: "not shown at this sample; likely small positive". Next:
   extend to 6 weeks or test free delivery above AED 250.
7. Why not others: a before-and-after was rejected (Ramadan month
   began mid-test); a conversion-rate read alone was rejected (the
   banner may change basket size).

Quality gate: passed on method line, outlier decisions, family count,
interval, rejected methods.
