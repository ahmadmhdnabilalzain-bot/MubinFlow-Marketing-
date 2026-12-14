ROLE: WORKER

# E1R3 fix: copywriter

Read docs/briefs/e1r3-fixes/COMMON.md first; it holds the setup,
scope, owner rules, landed test and report. Branch
claude/e1r3-fix-copywriter.

Scripts go in `skills/copywriter/scripts/` (new), each with a
`.test.mjs` beside it: plain node, no dependencies. Each playbook step
that needs one says "run it". Each worked example is an invented UAE
client with new figures, the method applied step by step, and the
finished output.

## Fixes

### F1 A decision rule written before a test is read

Method. (1) State break-even two ways: per click (cost per click over
profit per order) and against the fixed budget (profit the budget must
return over the orders it needs); where they differ, say which decides
and why (the second carries fixed costs). (2) Compute the interval for
the lift. (3) Write the rule: ship only if the lower bound clears
break-even; keep the control if the upper bound is under it; between
the two is "no evidence either way" and the brief's tie-break applies
(cheaper, safer, or run longer at a stated cost). (4) Mix effect: a
headline can change who clicks, so also read orders and order value by
arm, as revenue per click. Done when the plan ends in a rule a stranger
could apply to the next numbers.

File: `frameworks/testing-copy.md`, new section "The rule for the next
read" after "When the test cannot decide". Router line "Testing" in
SKILL.md says "proposing, reading or deciding"; add "headline test" and
"not enough clicks" to Start here, pointing at it.

Example: an invented fragrance shop, two headlines, small budget; both
break-evens, interval, rule, verdict "inside the noise, keep control".
Script `test-decision.mjs`: counts per arm and break-even give lift,
interval and ship / keep / inside-noise. Phrase: "The rule for the
next read".

### F2 A price whose condition cannot sit in a headline

Method. (1) List the price, its condition and the legal line the client
holds. (2) If the condition would not be read with the price (a "from"
price, a finance or credit condition), do not pin the price in one
headline and the condition in another. (3) Write two versions: price in
descriptions and landing page with the condition beside it, headlines
carrying the benefit; and a price-in-headline version held for the
client's lawyer. (4) Ask the lawyer through the account manager whether
the short form is allowed; ship the first meanwhile. (5) Count both
languages against the limits and count what each pin costs.

File: `playbooks/paid-ad-copy.md`, new step 4a and Decision point "Price
with a condition". Router "Paid ads" gains "price with a condition".
Example: an invented car-hire client with a "from" price; both
versions, the pin cost, the lawyer question. Phrase: "Price with a
condition".

### F3 A typical figure: base, period, what is left out

Method (steps 6 to 8 of "Quoting a typical figure"). (1) The base is
every order placed, not only those delivered; late and failed orders
are part of the speed a customer meets. (2) Compute typical figure and
tail on both bases and on the whole period, with the share above the
figure beside it. (3) Split by daypart, area and busy period (include
Ramadan evenings where the client sells then). (4) Leaving a bad spell
out is cherry-picking unless the line gives its dates and the figure
with and without it; otherwise ask for current data for that spell.
(5) No warm line built on delivered orders only.

File: `frameworks/specificity-proof-claims.md`. Start here gains
"delivered only", "outside the works".
Example: an invented laundry with one disrupted fortnight; three
figures and the line that survives. Script `typical-figure.mjs`:
durations flagged placed, delivered, disrupted give median, 90th
percentile and share over the median per basis. Phrase: "every order
placed, not only those delivered".

### F4 A discount base: recommended price, VAT and real saving

Method. For a percentage off a recommended price shown without VAT:
(1) put every price on what the customer pays, with 5 per cent VAT;
(2) VAT applies to the selling price, never to the recommended price;
(3) compute the saving against the shelf price the customer would have
paid; (4) if that saving is a fraction of the headline percentage,
drop the claim or restate it on the VAT-inclusive basis; (5) the "was"
price keeps its dated proof.

File: `playbooks/paid-ad-copy.md` Decision point "Offer ad";
`checklists/claims-and-policy.md` "Prices and offers" gets "every price
on the basis the customer pays". Router "Paid ads" gains "offers and
VAT". Example: an invented furniture offer; the arithmetic and the
restated line. Script `price-base.mjs`: list price, basis, percent off,
VAT rate give shelf price, sale price, true saving. Phrase: "VAT
applies to the selling price".

### F5 Reading what a line implies, in each language

Method. (1) Read the English alone, the Arabic alone, then together.
(2) For each line ask what it implies besides what it says: a prior
loss ("get it back"), a trait of the viewer, a ranking, a comparison,
an outcome, a time. (3) List each as its own defect; merge a pair only
when one source fixes both. (4) Rank by what a platform or regulator
acts on first. (5) Give each fix as a rewritten line.

File: `checklists/claims-and-policy.md`, new section "Read what the line
implies" after "Claims". Router "Claims check" gains "defect hunt, two
languages". Example: an invented bilingual optician ad with eight to ten
defects including an implied prior loss. Phrase: "Read what the line
implies".

### F6 A landing page does not repeat a false promise

Method. Before the first screen: (1) list each promise in the ad and
check it against the client's price list, extras and terms; (2) a
promise such as "no surprises" beside a page that lists priced extras is
not repeated: write the true promise, flag the ad for change, ask for
the old ad to be withdrawn, and date the end of any seasonal offer;
(3) run the script over both language pages.

File: `playbooks/landing-page-copy.md`, new step 3a. Router "Landing
pages" gains "ad promise check". Example: an invented gym whose ad says
"all included" while the page lists extras. Script `promise-check.mjs`:
scans English and Arabic text for absolute promises, prints each with
its line. Phrase: "do not repeat a promise the facts do not carry".

### F7 A timed radio spot: route said twice, flight read for the period

Method. (1) One contact route (a name to search or one number), said in
the body and again in the tag, never a second route. (2) A flight that
touches Ramadan or Eid: read daypart and tone for the first days in the
seasonal playbook and write the changed hours into the notes. (3) The
notes name the automated Arabic check run and label the Arabic
unreviewed.

File: `playbooks/radio-copy.md`, steps 6a and 11a. SKILL.md Start here
gains "radio, spot, :30, :15, flight" pointing at radio first, then
seasonal. Example: an invented :30 for a car wash, both languages,
route said twice. Script `radio-check.mjs`: counts spoken words against
the :30 and :15 budgets in the playbook and counts the route.
Phrase: "said at least twice".

## Lines to correct

- `playbooks/landing-page-copy.md:21-22`: headline repeats the ad
  promise with no exception; add "unless the facts do not carry it".
- `frameworks/specificity-proof-claims.md:130-131`: says whether a
  disrupted period is in or out; it must say out only with its dates
  shown. No ledger id (method).
- COMMON.md stale-phrase sweep: no hit when this brief was written;
  run it again and report any.

## Done when

- F1 to F7 are in the named files with example and phrase; scripts pass
  on two fresh cases each.
- The Router and Start here changes exist and name the playbook first.
- The two lines read as stated; the sweep finds nothing.
- The landed test fails first, then passes; all COMMON.md checks pass.
