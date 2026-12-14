# D62 questions: cro-specialist depth wave 8

Technical questions with keys (4gs). Core, expert, selection (4gx).

### D62-Q1 (core)
What does WhatsApp's own page say a click-to-chat link looks like, and
what does it say of campaign tags?

Expected answer: `https://wa.me/<number>` in international format with
no zeros, brackets or dashes; `?text=` carries the URL-encoded prefilled
message. The page carries no tag into the app, so the code goes in the
text.
File: `frameworks/chat-attribution-and-answered-rate.md`

### D62-Q2 (expert)
Chats far exceed tracked taps in a month. What does it mean and what do
you report?

Expected answer: Part of the route is outside the site (ads that open
WhatsApp, direct saves); reconcile per channel and report the uncoded
share as its own line, never spread over channels.
File: `frameworks/chat-attribution-and-answered-rate.md`

### D62-Q3 (selection)
A clinic answers calls only in office hours, with a WhatsApp route after.
Which measure, and which is the wrong test?

Expected answer: Answered, returned and reached rate by hour band; not a
button-wording test, since the loss is in the gap.
File: `frameworks/chat-attribution-and-answered-rate.md`

### D62-Q4 (core)
What does the government portal say of marketing use of consumer data
and of processing under the PDPL?

Expected answer: The consumer protection law prohibits suppliers from
using consumers' data for marketing; the PDPL prohibits processing
without the owner's consent except listed cases.
File: `frameworks/gated-content-decisions.md`

### D62-Q5 (selection)
A guide is promised in an ad headline and the client wants an email gate.
What do you decide?

Expected answer: Keep it open; the ad's promise is the reason for the
visit. Gate a deeper asset instead, with a preview.
File: `frameworks/gated-content-decisions.md`

### D62-Q6 (expert)
A client wants SMS follow-up from a gated form. How is consent taken and
why?

Expected answer: A separate unticked SMS box, not one box for all
channels; TDRA acts against marketing SMS sent without prior consent.
File: `frameworks/gated-content-decisions.md`

### D62-Q7 (core)
What penalty does the portal state for misleading prices, and how does
it change how you rank findings?

Expected answer: Up to two years' imprisonment and a fine up to AED 2
million for misleading prices or false data; price mismatches rank first.
It is a ranking reason, not a finding of breach.
File: `frameworks/claims-cross-check.md`

### D62-Q8 (selection)
A page says "only 10 slots" with no calendar behind it. What do you
write?

Expected answer: "No record seen, asked for", classed as no record; never
"false".
File: `frameworks/claims-cross-check.md`

### D62-Q9 (core)
Which UAE mobile prefixes does libphonenumber's pattern accept and what
rule follows?

Expected answer: Nine digits starting 50, 52, 53, 54, 55, 56 or 58
(`5[02-68]\d{7}`); validate with a library, never hard-code the list.
File: `uae.md`

### D62-Q10 (expert)
A report says mobile connections are 202% of the population. What is
wrong with reading that as mobile web use?

Expected answer: DataReportal warns some connections carry voice and SMS
only; take mobile share from the client's own analytics.
File: `uae.md`

### D62-Q11 (selection)
A client wants a UAE conversion benchmark for a board paper. What do you
supply?

Expected answer: None neutral exists; the benchmark pages read carry no
UAE row. Give the client's own last 8 weeks, and any vendor figure as a
range with tier, year and sample; Unbounce's stays [unverified].
File: `frameworks/benchmarks-and-lead-quality.md`

### D62-Q12 (core)
In GrowthBook, which change to a running experiment is safe and which
risks moving users between arms?

Expected answer: Changing the overall exposure is safe; changing the split
mid-experiment risks users switching variations and multiple-exposure
warnings. To ramp, keep the split and change exposure.
File: `library/f5/feature-flags.md`

### D62-Q13 (expert)
GrowthBook shows a sample-ratio warning on a front-end exposure set-up.
What does its own troubleshooting page say to do?

Expected answer: Fire the main exposure event from the backend as the
denominator, and use the front-end "seen" event as an activation metric;
control and variant must emit the callback under the same conditions.
File: `library/j8/sample-ratio-diagnosis.md`

### D62-Q14 (selection)
A price test must hold across a visitor's phone and laptop, and the team
uses PostHog. Which identity mode, and what does it cost you?

Expected answer: Experience continuity with a user id; it is not
compatible with bootstrapping, so flicker control needs another route.
Device bucketing suits a banner test.
File: `library/f5/feature-flags.md`

### D62-Q15 (core)
How many Play experiments can run at once for one app, and what is the
Apple limit on treatments?

Expected answer: One default-graphics experiment or up to five localised
ones, not both; Apple allows up to three treatments against the original.
File: `library/j8/listing-tests.md`

### D62-Q16 (expert)
Why can a Play default-graphics test of the icon miss French users?

Expected answer: Users viewing a language that has its own localised
graphic are excluded from the default-graphics experiment, even when the
icon is the asset tested.
File: `library/j8/listing-tests.md`

### D62-Q17 (core)
What are the three parts of Google's Quality Score, and is it an auction
input?

Expected answer: Expected click-through rate, ad relevance and landing page
experience, each rated against other advertisers; it is a 1 to 10 keyword
diagnostic and not an auction input.
File: `library/f5/channel-scent.md`

### D62-Q18 (expert)
What lookback does GrowthBook use for CUPED by default and when do you
switch it off for a metric?

Expected answer: 14 days of pre-exposure data, settable by organisation,
metric or metric-experiment; switch off where the metric has no value
before entry; weaker for rare metrics and new users.
File: `library/j8/cuped-worked.md`

### D62-Q19 (core)
What do GA4's user, session and event segments return, and why can a
segment and an audience disagree?

Expected answer: User scope returns all of a matching user's activity,
session scope only matching sessions, event scope only matching events.
Audiences are not calculated retroactively and users leave them over time.
File: `library/f5/segmentation.md`

### D62-Q20 (selection)
A video sits below the fold on a landing page. Which attributes keep it from
costing load, and why not autoplay?

Expected answer: `loading="lazy"`, `preload="none"` and a `poster`;
autoplay leaves no control to the visitor and loads early. Browsers
without support ignore `loading`, so the poster loads at once.
File: `library/f5/video-on-page.md`
