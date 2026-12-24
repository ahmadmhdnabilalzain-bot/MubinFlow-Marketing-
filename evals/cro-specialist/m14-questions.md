# M14 questions: research choice, test tools, consent (CRO)

Technical questions with keys (4gs: no hands-on task). Core, then expert,
then selection (4gx).

### M14-Q1 (core)
What is the difference between a Statsig experiment and a feature gate?

Expected answer: An experiment measures whether a change moved a metric; a
feature gate rolls out a change without measuring lift.
File: `library/m14/test-platform-reference.md`

### M14-Q2 (core)
Which statistics options does PostHog's experiment tool offer?

Expected answer: Bayesian or frequentist statistics, CUPED variance reduction
and a running-time and sample-size tool, built on events already in the
product.
File: `library/m14/test-platform-reference.md`

### M14-Q3 (core)
In which GrowthBook engine does sequential testing work?

Expected answer: Only the frequentist engine; it allows peeking at the cost of
wider intervals.
File: `library/m14/test-platform-reference.md`

### M14-Q4 (core)
Name the four consent types in Google's consent mode.

Expected answer: ad_storage, analytics_storage, ad_user_data and
ad_personalization.
File: `library/m14/consent-and-test-branches.md`

### M14-Q5 (core)
What does wait_for_update do?

Expected answer: It gives an asynchronous consent banner a set number of
milliseconds to answer before tags send data (unverified on the
re-read page; say so).
File: `library/m14/consent-and-test-branches.md`

### M14-Q6 (core)
What does consent mode provide for the banner itself?

Expected answer: Nothing: it adjusts tags to consent state and provides no
banner; Analytics fills gaps with modelled data.
File: `library/m14/consent-and-test-branches.md`

### M14-Q7 (core)
Which UAE law does the UAE portal give for personal data and when did it come
into force?

Expected answer: Federal Decree Law 45 of 2021, in force since 2 January 2022;
the agent claims no compliance and the client's adviser confirms.
File: `library/m14/consent-and-test-branches.md`

### M14-Q8 (core)
Why does a task in a prototype test read as a scenario?

Expected answer: A story with a goal gives the context to act naturally;
pointing at a button leads the participant.
File: `library/m14/prototype-tests.md`

### M14-Q9 (core)
How many participants per round for finding task problems in a prototype test?

Expected answer: 5 blind task-visitor runs a round, each a lead; report counts,
not percentages.
File: `library/m14/prototype-tests.md`

### M14-Q10 (core)
What must a UAE sector benchmark cell carry besides its median?

Expected answer: The definition, source, device, language, period, quartiles
and the number of accounts and sessions behind it.
File: `library/m14/uae-benchmarks-refresh.md`

### M14-Q11 (expert)
Why must a test under a banner be described as a test of consenting visitors?

Expected answer: Only consenting visitors are assigned and measured, and they
differ from decliners; applying the result to all traffic needs a server-side
check.
File: `library/m14/consent-and-test-branches.md`

### M14-Q12 (expert)
Why not use modelled conversions as a test's primary metric?

Expected answer: They are inferred by Google to fill consent gaps, not
observed; use the shop's server orders.
File: `library/m14/consent-and-test-branches.md`

### M14-Q13 (expert)
What are the four consent branches a test plan must define?

Expected answer: Granted (assign and measure), denied before the banner
answers (control, no storage), denied after assignment (stop storing, exclude
from then), and no banner (adviser states the position).
File: `library/m14/consent-and-test-branches.md`

### M14-Q14 (expert)
Consent is 35 per cent. What do you do?

Expected answer: Treat the test population as too small and selective; use
the client's notes, replays of consented sessions and server-side
before-after reads.
File: `library/m14/consent-and-test-branches.md`

### M14-Q15 (expert)
Why is an AI-allocated variant tool weak for a clean read?

Expected answer: It moves traffic during the test, so allocation is not fixed
and the stats read is less clean; use a fixed split for a decision.
File: `library/m14/test-platform-reference.md`

### M14-Q16 (expert)
Name five settings a client-side test tool must expose.

Expected answer: Anti-flicker, targeting by URL, device and language,
allocation, goals tied to the client's own event, statistics engine, consent
handling, SPA and caching behaviour, raw exports.
File: `library/m14/test-platform-reference.md`

### M14-Q17 (expert)
Which tool pages could not be read and what does the file do about it?

Expected answer: Optimizely, VWO, AB Tasty, Convert and Unbounce pages were
not-found, bot-checked or blocked; the file states only what was read and
tells the agent to read the vendor page on the day.
File: `library/m14/test-platform-reference.md`

### M14-Q18 (expert)
A prototype test with 8 people shows 5 completed. How do you report it?

Expected answer: As 5 of 8 runs, labelled model runs; not as 62.5 per cent.
File: `library/m14/prototype-tests.md`

### M14-Q19 (expert)
Why build the Arabic prototype as its own right-to-left file?

Expected answer: Flipping a left-to-right design breaks icons, numerals, order
and alignment; a native build tests the real reading experience.
File: `library/m14/prototype-tests.md`

### M14-Q20 (expert)
When does a pooled sector benchmark cell not get published?

Expected answer: When fewer than about 10 accounts or too few sessions sit
behind it, or its interval is wider than the decision it informs.
File: `library/m14/uae-benchmarks-refresh.md`

### M14-Q21 (expert)
How often is a benchmark rebuilt and what else triggers it?

Expected answer: Each quarter, and after any tracking, platform or banner
change that moves the base.
File: `library/m14/uae-benchmarks-refresh.md`

### M14-Q22 (expert)
Why is a survey not the first method for 'why do they leave'?

Expected answer: A survey reports stated preference; replays show what people
did and the client's records show why; ask about past behaviour, not
future intent.
File: `library/m14/choosing-research-method.md`

### M14-Q23 (selection)
A clinic has 900 visits a month and bookings by WhatsApp. Which research and
why not an A/B test?

Expected answer: The client's buyer notes, chat log mining and a first-
click test; an A/B test cannot reach a sample.
File: `library/m14/choosing-research-method.md`

### M14-Q24 (selection)
A logistics firm rebuilds its menu. Which method and why not heatmaps?

Expected answer: Card sort then tree test; heatmaps show clicks on existing
labels, not whether people can find items in a new structure.
File: `library/m14/choosing-research-method.md`

### M14-Q25 (selection)
A shop has 40,000 visits and a checkout drop. Method and why not card sorting?

Expected answer: Funnel by device, replays of the drop step, then a test; the
menu is not the problem.
File: `library/m14/choosing-research-method.md`

### M14-Q26 (selection)
A marketing site has no developer and 20,000 visits a month. Which tool class?

Expected answer: A visual client-side tool or the site builder's own testing;
a flag platform needs code.
File: `library/m14/test-platform-reference.md`

### M14-Q27 (selection)
A shop tests delivery thresholds and prices. Which tool class and why not a
visual editor?

Expected answer: A flag platform or server-side route; a visual editor can
show a price that is not charged.
File: `library/m14/test-platform-reference.md`

### M14-Q28 (selection)
A shop has 70 per cent consent and a 3 per cent purchase rate. How do you
measure a test?

Expected answer: Assign on consent, read orders from server records, run whole
weeks, check sample ratio by consent state; tag-only data reads a subset.
File: `library/m14/consent-and-test-branches.md`

### M14-Q29 (selection)
A client wants to test banner colours for the highest accept rate. Reply?

Expected answer: Refuse that goal; test only with the adviser's approval and a
guardrail on choice quality; do not make declining harder.
File: `library/m14/consent-and-test-branches.md`

### M14-Q30 (selection)
A new booking flow has no traffic. Which test and why not a live A/B?

Expected answer: A Figma prototype test with 5 blind task-visitor runs; there
is no live traffic to test and a prototype finds task problems early.
File: `library/m14/prototype-tests.md`

### M14-Q31 (selection)
An agency with 14 retail accounts wants a retail benchmark. What do you build?

Expected answer: A pooled anonymised retail cell by source and device, with
floor and definition, dated and refreshed each quarter.
File: `library/m14/uae-benchmarks-refresh.md`

### M14-Q32 (selection)
A property client has 6 leads a month and asks 'is that good'. Answer?

Expected answer: No rate benchmark applies; use the lead quality loop and the
client's own trend.
File: `library/m14/uae-benchmarks-refresh.md`
