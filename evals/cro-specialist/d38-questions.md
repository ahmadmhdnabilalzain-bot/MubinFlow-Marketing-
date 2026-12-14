# D38 questions: cro-specialist depth wave 7

Technical questions with keys (4gs). Core, expert, selection (4gx).

### D38-Q1 (core)
In GA4, what does marking an event as a key event do to past data, and which
event name is recommended for a submitted form?

Expected answer: It applies from the day it is marked, not to history;
`generate_lead`.
File: `frameworks/conversion-counting.md`

### D38-Q2 (expert)
A lead form and a "calls from ads" action are both in Google Ads. Which counting
method fits each by default, and why does it matter?

Expected answer: Every for sales and website actions, One for leads and calls:
one lead per ad interaction; Every on a lead form double-counts a re-submit.
File: `frameworks/conversion-counting.md`

### D38-Q3 (selection)
A clinic closes by phone and in person. Which set-up fits, and which does not?

Expected answer: Offline import with GCLID and enhanced conversions for leads,
with qualified and sale as two actions; not bidding on form fills alone.
File: `frameworks/conversion-counting.md`

### D38-Q4 (expert)
A client edits a conversion window from 30 to 10 days mid-test. What happens to
past conversions and what must you do?

Expected answer: The change applies from that day on only; log the date and
restart the baseline because before and after are not comparable.
File: `frameworks/conversion-counting.md`

### D38-Q5 (core)
Which three masking modes does Clarity offer and which content is masked in all
of them?

Expected answer: Strict, Balanced (default) and Relaxed; inputs and drop-downs
are masked in every mode.
File: `frameworks/session-replay-and-privacy.md`

### D38-Q6 (expert)
Which masking method survives a settings change and why, and what is never
masked?

Expected answer: The data-clarity-mask attribute in the template, which
overrides the website setting; content in style sheets and style tags is not
masked.
File: `frameworks/session-replay-and-privacy.md`

### D38-Q7 (selection)
A clinic wants recordings of its booking flow. Which set-up fits, and what is
the near alternative if the client will not sign off?

Expected answer: Strict mode plus attribute masking in the template; heatmaps
only with no recordings.
File: `frameworks/session-replay-and-privacy.md`

### D38-Q8 (core)
After a Baymard 2023 seal study, which seal led and how did a homemade seal
fare?

Expected answer: The Norton SSL seal led; a homemade seal beat every SSL seal
except Norton.
File: `frameworks/trust-and-social-proof.md`

### D38-Q9 (expert)
A client offers a discount for a Google review. What is the answer and what can
be done instead?

Expected answer: Decline: incentives for reviews are prohibited; ask by link or
QR code and reply to reviews.
File: `frameworks/trust-and-social-proof.md`

### D38-Q10 (selection)
A small UAE shop with no household name has a card form. Which tactic fits,
which does not?

Expected answer: Box the card fields distinctly, one or two seals or a padlock
inside, known payment brands; not a footer row of unfamiliar seals.
File: `frameworks/trust-and-social-proof.md`

### D38-Q11 (core)
Can GA4 data thresholds be adjusted, and what can they withhold?

Expected answer: No, they are system-defined; demographic data and low-user
search-query rows.
File: `frameworks/analytics-for-cro.md`

### D38-Q12 (expert)
What is the difference between basic and advanced consent mode in GA4 and who
decides which a UAE client uses?

Expected answer: Basic blocks tags until consent so no modelling; advanced loads
tags and sends cookieless pings for modelling; the compliance pack decides.
File: `frameworks/analytics-for-cro.md`

### D38-Q13 (selection)
A client compares year on year and has default retention. What setting do you
change and when?

Expected answer: Event data retention to 14 months on the first day; deleted
data does not come back.
File: `frameworks/analytics-for-cro.md`

### D38-Q14 (core)
What does Google say about full-page interstitials and what is preferred?

Expected answer: They can hurt search understanding and users; use small banners
instead; mandatory gates are exempt but should overlay.
File: `frameworks/prompts-and-overlays.md`

### D38-Q15 (selection)
Ramadan opening hours change: banner, slide-in or modal?

Expected answer: A small sticky banner; a modal blocks the page for a notice.
File: `frameworks/prompts-and-overlays.md`

### D38-Q16 (expert)
A testing script redirects users to a variation URL. Which redirect and which
tag does Google advise?

Expected answer: 302, not 301, with rel="canonical" on the variants to the
original.
File: `frameworks/seo-split-tests.md`

### D38-Q17 (selection)
Changing page titles across 60 comparable pages. Which test design fits, and
which does not?

Expected answer: A page-group test with a counterfactual; not a visitor split on
one URL.
File: `frameworks/seo-split-tests.md`

### D38-Q18 (expert)
Name WCAG 2.5.8's size rule and one exception.

Expected answer: 24 by 24 CSS pixels; exceptions include sufficient spacing,
equivalent control, inline, user-agent set, essential.
File: `frameworks/accessibility-for-conversion.md`

### D38-Q19 (selection)
A sign-in form blocks paste into the password field. Which criterion does it
breach and what is the fix?

Expected answer: 3.3.8 Accessible Authentication; allow paste and password
managers.
File: `frameworks/accessibility-for-conversion.md`

### D38-Q20 (core)
State the three Core Web Vitals good values and the percentile.

Expected answer: LCP 2.5 s, INP 200 ms, CLS 0.1, at the 75th percentile.
File: `frameworks/page-speed-and-mobile.md`

### D38-Q21 (expert)
Why can Lighthouse not give INP and what stands in for it?

Expected answer: There is no user input in a lab run; total blocking time is the
proxy.
File: `frameworks/page-speed-and-mobile.md`

### D38-Q22 (selection)
A shop's LCP is slow. In what order do you look?

Expected answer: First byte and redirects, then the hero image (size, format,
not lazy), then render-blocking scripts.
File: `frameworks/page-speed-and-mobile.md`

### D38-Q23 (core)
Which attribute sets text direction for mixed content in a post, and which
element wraps a name?

Expected answer: dir="auto" on the container and bdi around the name.
File: `frameworks/arabic-rtl-evidence.md`

### D38-Q24 (selection)
Bilingual build: one template or two sites?

Expected answer: One template with logical properties and a language switch; not
two forked sites.
File: `frameworks/arabic-rtl-evidence.md`

### D38-Q25 (core)
What prior does GrowthBook use by default and what are the proper-prior values?

Expected answer: Improper uninformative; proper: normal, mean 0, standard
deviation 0.3.
File: `playbooks/test-platform-statistics.md`

### D38-Q26 (expert)
Which engine has multiple-testing corrections and which check should stop a
test?

Expected answer: Frequentist only; sample ratio mismatch or multiple exposures
alerts.
File: `playbooks/test-platform-statistics.md`

### D38-Q27 (selection)
Client will look daily: which approach fits?

Expected answer: Sequential frequentist, or Bayesian with a written ship rule;
not fixed horizon with daily looks.
File: `playbooks/test-platform-statistics.md`

### D38-Q28 (core)
Is a minimum traffic needed to build a Clarity heatmap, and is that enough?

Expected answer: No minimum, but keep a few hundred sessions per map and filter
by device.
File: `playbooks/clarity-settings.md`

### D38-Q29 (expert)
What does the URL parameters toggle do in Clarity heatmaps?

Expected answer: On: exact URL and parameters; off: every URL starting with the
value; turn off for UTM-tagged pages.
File: `playbooks/clarity-settings.md`

### D38-Q30 (selection)
A question about whether visitors reach the form: which map?

Expected answer: Scroll map on the page group, by device.
File: `playbooks/clarity-settings.md`

### D38-Q31 (core)
What does the GOV.UK button guidance say about several main buttons on a page?

Expected answer: Avoid more than one default button; extra main actions reduce
impact and blur the next step.
File: `frameworks/calls-to-action.md`

### D38-Q32 (expert)
Which button text fits "Continue" and "Save and continue", and when?

Expected answer: Continue when nothing is saved; Save and continue when
information is saved.
File: `frameworks/calls-to-action.md`

### D38-Q33 (selection)
After-hours visit to a service page: what happens to the phone button?

Expected answer: Swap it for WhatsApp or a callback form and state when someone
answers.
File: `frameworks/calls-to-action.md`

### D38-Q34 (core)
What is Baymard's average documented cart abandonment rate and what share was
just browsing?

Expected answer: 70.22 per cent over 50 studies; 42 per cent of US shoppers had
abandoned for just browsing.
File: `frameworks/friction-and-anxiety.md`

### D38-Q35 (expert)
Top reason for abandonment excluding browsing, and its share?

Expected answer: Extra costs too high (shipping, tax, fees), 40 per cent.
File: `frameworks/friction-and-anxiety.md`

### D38-Q36 (selection)
Drop at account creation: which fix?

Expected answer: Guest checkout; or create the account after the order.
File: `frameworks/friction-and-anxiety.md`

### D38-Q37 (core)
What do Google's Pay brand guidelines ask of the button and name?

Expected answer: Official asset with clear space; exact name, no abbreviation or
translation; primary option; guest checkout.
File: `frameworks/wallet-and-bnpl-tests.md`

### D38-Q38 (selection)
Thin-margin shop considering BNPL: what do you test?

Expected answer: Only the message, not a fee-bearing method promoted everywhere.
File: `frameworks/wallet-and-bnpl-tests.md`

### D38-Q39 (expert)
Why can a conversion claim from a BNPL provider not be used as a forecast?

Expected answer: It has no method shown; it is only a reason to test.
File: `frameworks/wallet-and-bnpl-tests.md`

### D38-Q40 (core)
Where should an error message appear per GOV.UK guidance?

Expected answer: Next to the field and in a summary at the top, with the same
wording.
File: `frameworks/microcopy-and-ux-writing.md`

### D38-Q41 (expert)
A user is not eligible: error message or page?

Expected answer: A page that explains why and what to do next, not an error.
File: `frameworks/microcopy-and-ux-writing.md`

### D38-Q42 (selection)
A phone field rejecting a valid UAE number: first fix?

Expected answer: Loosen the rule to accept +971 and 05 forms before rewriting
words.
File: `frameworks/microcopy-and-ux-writing.md`

### D38-Q43 (core)
State the Fogg model in one line.

Expected answer: Behaviour happens when motivation, ability and a prompt come
together; at least one is missing when it does not.
File: `frameworks/behaviour-models-and-evidence.md`

### D38-Q44 (selection)
Client wants "biases" applied to a page: how are they treated?

Expected answer: As hypotheses with a grade, never a reason to ship.
File: `frameworks/behaviour-models-and-evidence.md`

### D38-Q45 (selection)
Paid search landing: home page or intent page?

Expected answer: An intent page repeating the searcher's words; not the home
page.
File: `frameworks/message-match-and-first-screen.md`

### D38-Q46 (selection)
Client asks for a countdown that resets: answer?

Expected answer: Decline; use a real end date or none.
File: `frameworks/offers-and-dark-patterns.md`

### D38-Q47 (expert)
How do you read open survey answers rigorously?

Expected answer: Code to fixed themes with a second coder on a tenth; report
counts and a quote per theme.
File: `frameworks/survey-design.md`

### D38-Q48 (selection)
Conversion fell on a known date: first check?

Expected answer: Tracking and releases for that date before any lens.
File: `playbooks/cro-audit.md`

### D38-Q49 (selection)
Under 100 conversions a month on a page: test or not?

Expected answer: Decline a test; before and after on a bold change or five-user
research.
File: `playbooks/low-traffic-pages.md`

### D38-Q50 (selection)
Two ideas on one page: how run?

Expected answer: In sequence; never overlapping tests on the same visitors.
File: `playbooks/experiment-plan.md`

### D38-Q51 (core)
How many questions per page does the GOV.UK pattern start with?

Expected answer: One question per page.
File: `playbooks/forms-and-lead-flows.md`

### D38-Q52 (selection)
Service enquiry on mobile: which form shape?

Expected answer: Name and phone plus one qualifying field with WhatsApp as
alternative.
File: `playbooks/forms-and-lead-flows.md`

### D38-Q53 (expert)
Why is a bundled change a weak test?

Expected answer: It shows the bundle worked, not which part; reserve for defects
and no-traffic pages.
File: `playbooks/hypotheses-and-backlog.md`

### D38-Q54 (selection)
Need for a number about a segment: interviews or survey?

Expected answer: A random-sample survey or a test; never five interviews.
File: `playbooks/user-research.md`

### D38-Q55 (selection)
Arabic flow usability test: how moderated?

Expected answer: In Arabic by a native moderator, not a translated English
script.
File: `playbooks/usability-tests-and-interviews.md`
