# Questions: costing-analyst, unit D7 (1 of 4)

Answer from the pack alone. Technical questions only. Levels: expert,
selection (given a brief, which approach, why not the others).

### D7-Q1 (expert)
A rate page cannot be read today. What does the card do with the row?

Expected: The last reading stands, dated, tagged [unverified] with the reason;
a sheet that uses the row is incomplete, not issued, and the row is listed to
the Operations Manager.

File: frameworks/rate-card.md

### D7-Q2 (expert)
The 2026-12-11 Plus credit price (USD 49 for 1,000) differs from the
2026-12-14 page. What does the card use and why?

Expected: The newest reading governs: Plus USD 59 for 1,200 = 0.0492 a credit
at the monthly list price; the first-month and annual prices are never used.

File: frameworks/rate-card.md

### D7-Q3 (selection)
A brief needs one 2K still on a month the agency pays a plan.
Credit door or API-dollar door?

Expected: Stills (the three picture models through fal, 4zm) are priced
as dollars an image, never a credit; film seconds are priced from the
per-second rate. Not both doors on one line.

File: frameworks/rate-card.md

### D7-Q4 (expert)
A pod with a volume disk is stopped, not deleted, after a render. What does it
cost per GB a month?

Expected: USD 0.20 stopped (0.10 running); delete it or use a network volume
(0.07 under 1 TB).

File: frameworks/gpu-render-lines.md

### D7-Q5 (expert)
Why can serverless cost more than a pod for a scene that loads a large model
each time?

Expected: The cold start, including loading weights from the internet, is
billed from worker start; a cached model is not.

File: frameworks/gpu-render-lines.md

### D7-Q6 (selection)
Ten renders of one packaged scene arrive over three weeks in bursts. Pod, flex
serverless or active workers?

Expected: Flex serverless with a measured boot; a pod for a single render;
never active workers on a client sheet (24/7 idle is a shared cost).

File: frameworks/gpu-render-lines.md

### D7-Q7 (expert)
Why does the sheet take no cache credit although a Fable cache hit is 0.025 x
input?

Expected: Hits depend on gaps between turns and are measured in the run log;
the sheet prices counted plain input and output, and a later saving is margin,
not a lower figure.

File: frameworks/token-budgets.md

### D7-Q8 (expert)
What is the one named assumption in the token count?

Expected: 3 characters a token; the counts are of characters in the real files
on the sheet date.

File: frameworks/token-budgets.md

### D7-Q9 (selection)
A new playbook has no counted run. Count it, use a flat figure, or borrow?

Expected: Borrow the nearest counted run of the same agent, tag [unverified]
until counted; a flat cost a post fails because a film costs about five times
a picture.

File: frameworks/token-budgets.md

### D7-Q10 (expert)
At what measured pass rate is a named change from 90% shown, and on what sample?

Expected: Under 85% on 20 or more generations of that subject; the Managing
Director is told.

File: frameworks/retries-and-rejects.md

### D7-Q11 (expert)
Why is 1 / 0.9 not lowered when a subject passes over 95%?

Expected: The plan stays 90% so margin is not spent in advance [judgment].

File: frameworks/retries-and-rejects.md

### D7-Q12 (selection)
A hard subject (hands) keeps failing. Add a contingency line, a retry cap of
1.5 x, or the measured rate?

Expected: The measured rate shown beside 1 / 0.9 as a named change; no
contingency on the sheet (4ch); 1.5 x overprices easy subjects.

File: frameworks/retries-and-rejects.md

### D7-Q13 (expert)
Why are the first-pass line and the coverage-takes line shown apart?

Expected: So the 1 / 0.9 allowance and the planned takes stay separate; their
sum is delivered x ratio x rate / 0.9.

File: frameworks/coverage-and-film-seconds.md

### D7-Q14 (expert)
A 20-second film, two hero and two plates shots at 5 s, Happy Wan 1080p 0.20:
film line?

Expected: 20 x 2 = 40 s; /0.9 = 44.44; x 0.20 = USD 8.89.

File: frameworks/coverage-and-film-seconds.md

### D7-Q15 (selection)
No storyboard exists. How many takes a shot, and what else on the film line?

Expected: Two paid makes at most for every class, so 2:1 (never a third);
the shot list written and named as assumed on the sheet; one movement test
line a film.

File: frameworks/coverage-and-film-seconds.md

### D7-Q16 (expert)
Can a 4K video line be costed?

Expected: No: Happy Wan stops at 1080p and Muse Video 2.0 at 720p, so the film
is
delivered at 1080p and no 4K video line is costed.

File: frameworks/resolution-and-resizes.md

### D7-Q17 (expert)
Which request does not count as a written 4K spec?

Expected: A phone call, "perfect on the wall", "make it look premium"; cost
1080p until a written line arrives.

File: frameworks/resolution-and-resizes.md

### D7-Q18 (selection)
A 9:16 master needs a 16:9 cut for LinkedIn. Crop, outpaint or second
generation?

Expected: Crop or re-trim when the subject fits (zero line); outpaint at the
tagged estimate when sides must be invented; a second generation is never
chosen.

File: frameworks/resolution-and-resizes.md

### D7-Q19 (expert)
Why use one month count for every flat plan line over a project term?

Expected: Mixed bases make the total depend on the line looked at first, and x
5 multiplies each slip.

File: frameworks/shared-and-fixed-costs.md

### D7-Q20 (expert)
Fewer than three active clients: what divisor?

Expected: Three, and flag that the first clients carry less.

File: frameworks/shared-and-fixed-costs.md

### D7-Q21 (selection)
One client drives most relay traffic. Equal, revenue or measured share?

Expected: Measured share; equal is the default, revenue share makes big
clients carry cost for the same use.

File: frameworks/shared-and-fixed-costs.md

### D7-Q22 (expert)
The Central Bank page refused the request on 2026-12-14. What rate does a
sheet use?

Expected: The 10 December reading of 3.6725, tagged [unverified], and the
Managing Director told.

File: frameworks/currency-and-rounding.md

### D7-Q23 (expert)
Why round once on the total, not per line?

Expected: Rounding each line up inflates the price by the line count.

File: frameworks/currency-and-rounding.md

### D7-Q24 (selection)
Round a sheet line to the dollar, the cent or not at all?

Expected: To the cent, once, at the end (never per line); no price rounding
exists.

File: frameworks/currency-and-rounding.md

### D7-Q25 (expert)
A row with an earlier reading cannot be read today and is above 10% of the
total. What happens?

Expected: It keeps its dated reading tagged [unverified], and the Managing
Director is told before the sheet is issued; a row never read leaves the sheet
incomplete.

File: frameworks/method-and-formula.md

### D7-Q26 (expert)
Does the number of platforms multiply the generation lines?

Expected: No: one generation per piece plus each resize at its own price (4df).

File: frameworks/method-and-formula.md

### D7-Q27 (selection)
A blended price per post or a sheet per month?

Expected: A sheet from the real mix; a blended price per post is wrong for a
mixed plan.

File: frameworks/method-and-formula.md

### D7-Q28 (expert)
A client wants a licensed song. Where does the licence quote go and at what
multiple?

Expected: Apart, at cost, outside the total, with date and lapse; the
generation lines unchanged.

File: frameworks/pass-through-lines.md

### D7-Q29 (expert)
Is a track made by the agency's own music tool a licence line?

Expected: No: the card prices the generation; a licence line only on a client
request that needs one.

File: frameworks/pass-through-lines.md

### D7-Q30 (selection)
Fold a small licence into a service line or list it apart?

Expected: Apart; folding hides the quote inside a service line.

File: frameworks/pass-through-lines.md
