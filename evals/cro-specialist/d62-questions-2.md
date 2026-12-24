# D62 questions 2: cro-specialist depth wave 8

Technical questions with keys (4gs).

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

### D62-Q40 (core)
How does NN/g frame the choice among 20 research methods?

Expected answer: Three axes: stated against observed behaviour,
qualitative against quantitative, and context of use; most projects gain
from several methods; usability and field studies sit between stated and
observed, leaning observed.
File: `library/m14/choosing-research-method.md`

### D62-Q41 (selection)
A flow does not exist yet and traffic is thin. What does the pack use and
what did the re-read confirm about Figma?

Expected answer: A prototype test in Figma with an unmoderated tool or
task-visitor runs; Figma prototypes play on all plans, the design must sit in
a frame; spend on paid panels goes to the managing-director agent.
File: `library/m14/prototype-tests.md`

### D62-Q42 (expert)
Which parts of the PIE entry rest on a source and which on practice?

Expected answer: The three variable definitions rest on CXL's page; the 1
to 10 scale and averaging are common practice [judgment]; the originator's
page was blocked.
File: `library/j8/prioritisation-models.md`

### D62-Q43 (expert)
A cancel flow tool vendor says to audit like a customer. Name the patterns
it lists and the legal limit of using it.

Expected answer: Forced phone call, false finish, mandatory retention
offer, confirmation that does not update billing. The guide is a vendor's
and ties them to US actions; no UAE renewal text was read, so the
compliance lead reviews.
File: `library/f5/subscription-flows.md`
