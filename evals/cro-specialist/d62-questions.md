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
