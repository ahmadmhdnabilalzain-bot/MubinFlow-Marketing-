# Worked example: Zaytoun Electronics, outdoor reads negative

Client: Zaytoun Electronics (fictional Dubai electronics retailer).
Figures invented. Method: step 6a of
[measurement method](../playbooks/measurement-method.md); spec in
[mix model spec](../frameworks/mix-model-spec.md).

## The finding
A mix model on 104 national weeks gives outdoor an ROI of -0.6 per
AED 1 spent, interval -1.4 to 0.2. The client's marketing lead says:
"the model says outdoor loses money, cut it". A wrong sign has three
causes; test them in order before any sentence is written.

## Three tests
1. **Collinearity.** Outdoor is booked in six flights: Ramadan, Eid,
   White Friday, Dubai Shopping Festival, back to school, one
   launch. Its correlation with the event index is 0.91; with paid
   search 0.74. Above 0.8: the model cannot tell outdoor from the
   calendar. Action: centre its prior on 0 with a wide spread, and
   plan a test. Not ruled out.
2. **Reverse causation.** Sites are booked eight weeks ahead, in
   the weeks the team expects demand; spend follows the calendar and
   brand search. Add weekly brand query volume as a control: the
   coefficient moves from -0.6 to -0.1, interval -0.9 to 0.7. The
   sign was partly demand credited to the wrong side. Not ruled out;
   no lift test exists to override the coefficient.
3. **Omitted drivers.** Missing from the first spec: discount depth
   in the three sale periods and three weeks when the best-selling
   laptop line was out of stock. Add promotion depth and a stock-out
   control: the coefficient is +0.2, interval -0.6 to 1.0. The model
   now cannot say either way.

## The written claim, at the strength the design allows
"The first model read outdoor as losing money. Three checks show it
cannot bear that reading: outdoor is flighted only in peak weeks (0.91
with the event index), it is booked ahead of expected demand, and
promotion and stock-out weeks were missing. With them added the
association is +0.2 per AED 1 with an interval of -0.6 to 1.0: not
shown at this size. This is an association adjusted for controls, not
a cause. We do not recommend cutting outdoor on this model, and we do
not recommend raising it. Next: a four-week on-off test in two
matched emirates outside Ramadan, Eid and sale weeks, booked
by you and read by us, start date set in writing by 2027-01-15."

## What was ruled out
Ruled out: the idea that the sign alone means loss. Not ruled out:
collinearity and reverse causation; the test is the only thing that
settles them. The coefficient is never quoted without the interval.
