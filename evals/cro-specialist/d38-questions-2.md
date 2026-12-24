# D38 questions 2: cro-specialist depth wave 7

Technical questions with keys (4gs). Core, expert, selection (4gx).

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
Arabic flow usability test: how is it run?

Expected answer: Blind task-visitor runs with the script written in Arabic,
not translated English; no person is recruited.
File: `playbooks/usability-tests-and-interviews.md`

### D38-Q56 (expert)
When may Google's interstitial rules be set aside and what is still advised?

Expected answer: For mandatory gates such as an age gate; still overlay the
content, never redirect all URLs to one page, let verified Googlebot fetch
content.
File: `frameworks/prompts-and-overlays.md`

### D38-Q57 (core)
Which overlay trigger is best for a data ask and why?

Expected answer: A click the visitor chose, such as a Get the price list button
opening a short form.
File: `frameworks/prompts-and-overlays.md`

### D38-Q58 (expert)
Why does Google warn against running an SEO test for too long?

Expected answer: An overlong test serving one variant to many users may look
like an attempt to deceive; end it and remove scaffolding.
File: `frameworks/seo-split-tests.md`

### D38-Q59 (core)
Which attribute tells Google the original is preferred on variant URLs?

Expected answer: rel="canonical" on variants pointing to the original, not
noindex.
File: `frameworks/seo-split-tests.md`

### D38-Q60 (core)
What minimum target size does WCAG 2.2 level AA set?

Expected answer: 24 by 24 CSS pixels unless a spacing, equivalent, inline, user-
agent or essential exception applies.
File: `frameworks/accessibility-for-conversion.md`

### D38-Q61 (expert)
Authentication step needs the user to remember a password: when is that allowed?

Expected answer: When another method exists, or a mechanism assists (paste,
password manager), or the test is object or personal content recognition.
File: `frameworks/accessibility-for-conversion.md`

### D38-Q62 (core)
Which CSS approach flips layout for RTL without a second style sheet?

Expected answer: Logical properties such as margin-inline-start.
File: `frameworks/arabic-rtl-evidence.md`

### D38-Q63 (expert)
Why does dir=auto need bdi around a Latin name in an Arabic line?

Expected answer: So the name does not pull neighbouring punctuation to the wrong
end.
File: `frameworks/arabic-rtl-evidence.md`

### D38-Q64 (expert)
Why can a funnel's conversion look like it fell after a banner change?

Expected answer: Consent loss removes sessions and events; check the consent
rate first.
File: `frameworks/analytics-for-cro.md`

### D38-Q65 (core)
What does Fogg say must come together for a behaviour?

Expected answer: Motivation, ability and a prompt at the same moment.
File: `frameworks/behaviour-models-and-evidence.md`

### D38-Q66 (expert)
You find a famous bias study. What do you ask before using it?

Expected answer: The sample, the setting and the replication record.
File: `frameworks/behaviour-models-and-evidence.md`

### D38-Q67 (core)
What is the first-screen rule for a paid search landing page?

Expected answer: Repeat the searcher's words and the ad's offer in the headline
and show one action.
File: `frameworks/message-match-and-first-screen.md`

### D38-Q68 (expert)
Ad promises a price the page hides below the fold: what is the fault?

Expected answer: A message-match break; show the price or offer on the first
screen.
File: `frameworks/message-match-and-first-screen.md`

### D38-Q69 (core)
Name two pre-ticked or hidden patterns this agent declines.

Expected answer: Pre-ticked add-ons and hidden fees or a free trial hiding card
terms.
File: `frameworks/offers-and-dark-patterns.md`

### D38-Q70 (expert)
A client wants a before price that never existed. Reply?

Expected answer: Decline; use a real before price held for a stated time or lead
with value.
File: `frameworks/offers-and-dark-patterns.md`
