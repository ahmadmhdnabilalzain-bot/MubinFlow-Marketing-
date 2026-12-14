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

### D62-Q21 (core)
Which tap-target sizes do W3C, Apple and Material name, and which size does
the pack hold for a phone primary button?

Expected answer: W3C 24 by 24 CSS px minimum and 44 by 44 enhanced; Apple
44 by 44 pt; Material 48 by 48 dp. The pack holds 48 px, which meets all.
File: `playbooks/wireframe-and-component-rules.md`

### D62-Q22 (expert)
A dense footer has 28 px links 4 px apart. Which standard level do they
meet, and what is the fix if the client wants the enhanced level?

Expected answer: They meet the 24 px W3C minimum, not the 44 px enhanced
level or the Apple and Material sizes; add padding to reach 44 and
spacing before shrinking anything.
File: `playbooks/wireframe-and-component-rules.md`

### D62-Q23 (selection)
A client asks how many interviews to run for a customer-needs list. What
do you say and what does NN/g say?

Expected answer: Six first, add while new themes appear; NN/g notes no
consensus, five is often not enough, 12 reached saturation in one study and
20 to 30 reached 90 to 95% of needs in another. Sizing a theme needs a
survey.
File: `frameworks/survey-design.md`

### D62-Q24 (expert)
Why is "five users find 85% of problems" not a licence for one five-user
study of a redesign?

Expected answer: The model rests on an average 31% chance per user from
early 1990s studies, covers finding problems in one user group, and NN/g
advises several small rounds with fixes between them.
File: `frameworks/survey-design.md`

### D62-Q25 (core)
Does a poor landing page hurt Quality Score as an auction input?

Expected answer: No. Quality Score is a 1 to 10 keyword diagnostic and not
an auction input; landing page experience is one of its three components
and is rated above average, average or below average.
File: `frameworks/message-match-and-first-screen.md`

### D62-Q26 (expert)
A slide claims "57% of attention is above the fold" and "visitors leave in
10 to 20 seconds". What caveats does the pack attach?

Expected answer: 57% is NN/g's recent figure, down from 80% in 2010; the 10
to 20 second window comes from 2010 dwell-time data.
File: `frameworks/message-match-and-first-screen.md`

### D62-Q27 (expert)
A consent plan relies on `wait_for_update` and a region-wide default. What
did the re-read of Google's guide confirm and not confirm?

Expected answer: Confirmed: four consent types, defaults to denied, updates
where the choice is made, cookieless pings for modelling, scope defaults to
banner regions. `wait_for_update` was not on the re-read page and stays
[unverified].
File: `library/m14/consent-and-test-branches.md`

### D62-Q28 (core)
How long does Microsoft Clarity keep recordings, and what survives longer?

Expected answer: 30 days; favourited recordings and a random sample up to 9
months; labels up to 9 months, up to 1,000 a project.
File: `playbooks/clarity-settings.md`

### D62-Q29 (expert)
A client switches Clarity from Strict to Relaxed to "see more" and finds a
phone number on screen. What can be done?

Expected answer: Nothing retroactively; masking changes affect new
recordings only and may take up to an hour. Input boxes stay masked in all
modes. Set Strict for pages with personal data.
File: `playbooks/clarity-settings.md`

### D62-Q30 (selection)
A store wants a holdout for a year of personalisation rules. What size and
duration does Statsig recommend, and why is it too small for a small shop?

Expected answer: 1 to 2% of users for three to six months, one per
randomisation unit; at small-shop traffic that cannot be read, so size it
from the sample formula, 10 to 20% of the eligible segment, and fix it
before launch since changing it starts a new results period.
File: `playbooks/small-scale-personalisation.md`

### D62-Q31 (core)
Which Baymard figure says shoppers look for the returns policy on the
product page, and what limits using the abandonment reasons for a UAE shop?

Expected answer: 60% of 1,032 respondents; 44% of sites do not show it. The
abandonment reasons come from a survey of US shoppers, so use them as a
checklist, not a UAE rate.
File: `playbooks/store-conversion.md`

### D62-Q32 (expert)
A report quotes the EU sweep of 399 shops as UAE evidence of dark patterns
being unlawful. What do you say?

Expected answer: The sweep (148 of 399 with at least one pattern, 42 with
fake countdowns) shows prevalence, not UAE law; UAE position comes from
the portal and the compliance pack: misleading prices up to two years and
AED 2 million, discounts needing authority consent per a law-firm reading.
File: `frameworks/offers-and-dark-patterns.md`

### D62-Q33 (selection)
A page holds personal data and the client has no consent method yet. What
comes first in a CRO tool build?

Expected answer: Fix the consent method; no tool is installed before it,
then Clarity with Strict masking, key recordings favourited inside 30 days.
File: `playbooks/cro-tool-build.md`

### D62-Q34 (expert)
A deck says a decoy tier lifts the top plan. What primary evidence does the
pack hold, and what do you advise?

Expected answer: Frederick, Lee and Baskin (JMR 2014): the attraction effect
may be limited to stylised numeric product displays, does not typically
occur when attributes are shown perceptually, and its practical size is
questioned. Do not add a bad tier on the story; measure revenue per visitor.
File: `library/f5/pricing-page-tests.md`

### D62-Q35 (core)
What share of sites show "free shipping" only in a banner, and what did
testing find about users?

Expected answer: 32% of sites; as many as 27% of users missed it. State the
cost on the product page and in the cart.
File: `library/f5/shipping-and-delivery-messaging.md`

### D62-Q36 (selection)
A client's filters offer price, brand and size only. Which gaps does the
pack name, and what caveat on the sample?

Expected answer: Colour and user rating from the five essential filters (51%
of sites lack them), category-specific filters (42%), multiple values per
filter (14%), counts per option. Samples are mainly US sites.
File: `library/f5/merchandising-tests.md`

### D62-Q37 (core)
What did NN/g's writing study score for concise, scannable, objective and
combined text, and how many users always scan?

Expected answer: +58%, +47%, +27%, and +124% combined in measured usability;
79% always scanned, 16% read word by word. English text only.
File: `library/f5/headline-and-value-prop.md`

### D62-Q38 (expert)
A first-click test shows 60% correct. What does the pack's source say about
task success after a wrong first click and what is the vendor caveat?

Expected answer: Task success 87% after a correct first click against 46%
after a wrong one in the original study; 70% against 24% in tree tests; the
source sells the tool.
File: `library/f5/first-click-and-five-second.md`

### D62-Q39 (core)
State the four forces and the inequality for a switch.

Expected answer: Push of the situation and pull of the new option against
anxiety and habit; the switch happens when push plus pull outweigh anxiety
plus habit.
File: `library/f5/jtbd-and-language-mining.md`
