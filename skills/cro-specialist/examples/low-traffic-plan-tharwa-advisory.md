# Example: improving a page that cannot be tested (Tharwa Advisory)

Fictional client and data. Uses the
[low-traffic playbook](../playbooks/low-traffic-pages.md). The page is
`tharwaadvisory.example/corporate-tax`, which should turn finance
managers and founders into booked discovery calls.

## 1. The arithmetic

- Traffic: about 900 sessions a month from search and LinkedIn.
- Baseline: 16 discovery-call bookings a month across the site; this
  page 1.8% of its sessions book a call (16 of 900).
- Goal: 25 qualified leads a month at no more than AED 900 each
  (`marketing-strategy`); 22% of qualified leads become clients, so the
  quality of the call matters more than the number of calls.
- Sample size per arm at 1.8% baseline, alpha 0.05, power 80%:
  +100% (to 3.6%) needs about 1,270; +50% (to 2.7%) needs about 4,260
  (formula in [test statistics](../frameworks/test-statistics.md)).
- With 450 sessions per arm a month: +100% takes 2.8 months, +50% takes
  9.5 months. An effect of +100% is not credible from a copy change,
  and more than eight weeks fails the playbook rule. Decision: do not
  run an A/B test.

## 2. Evidence plan (two weeks)

1. A blind task-visitor round: five to six `task-visitor` runs per
   language, clean sessions, on the page, task: "You need to register
   for corporate tax. Find out what it costs and what happens next."
   Model-run evidence: a lead until a second source agrees; five runs
   find most issues for one audience group; two languages need their
   own runs [S75].
2. Twenty recordings of the page, filtered to sessions of at least
   30 seconds, to see where readers stop.
3. Read 12 of Arjun's discovery-call notes for the first question
   asked and the reason a prospect did not proceed (existing notes only; no new
   calls). Names are not
   recorded in any file.
4. One-question exit survey for 4 weeks: "What would you want to know
   before you book a call?" [judgment].

## 3. Expected findings and how to read them

Findings are labelled B only when two methods agree. If, for example,
four of five runs cannot find a price range and the call notes show
cost as the first question, grade B: ship a "typical fees" section.
A finding seen in one method only is a lead.

## 4. The change (bundled, large)

Make a rebuilt page rather than a tweak, because large changes are the
only ones whose effect can be seen on this traffic [S77]:
- A first screen stating who the service is for (UAE companies at
  or above AED 3 million turnover), the outcome, and "Book a
  30-minute discovery call"; WhatsApp alongside.
- A fixed-date note on rules (Rules as at the review date, reviewed
  by Hessa") because the client's tax content must be accurate and
  dated. No promise of a tax outcome.
- Anonymised case summaries (sector, size, scope, no names).
- Price range for bookkeeping and registration, shown ex VAT because
  the audience are VAT-registered businesses; stated plainly [S41].
- A three-field form: name, work email, company turnover band, with
  a "why we ask" line.

## 5. Measurement

- Primary measure: discovery-call bookings per 100 sessions on this
  page; secondary: qualified lead rate (turnover at or above AED 3
  million) from Arjun's CRM notes.
- Before: the last 8 weeks. After: 8 weeks from launch, covering the
  same weekdays; record campaign, LinkedIn and filing-deadline
  changes in both periods.
- Control: the VAT registration page, left unchanged, tracked the
  same way. If both pages move together, the change is probably the
  season, not the page.
- Reading: a before-and-after is not an experiment [S77]. We call it
  an improvement only if bookings rise by more than the usual
  week-to-week swing (measured over the prior 8 weeks) and the control
  does not rise by the same amount.
- Harm rule: if bookings fall below the lowest weekly figure in the
  prior 8 weeks for three weeks running, roll back.

## 6. Learning record

Entry written at the end: what the task-visitor runs showed, what changed, the
before and after with the control, the grade (B for the research,
C for the before-and-after) and the review date six months out.

## 7. What not to do

- Not a headline test against one visitor at a time.
- Not a promise to the client of a specific uplift.
- Not buying paid traffic only to reach a test sample; at AED 12,000 a
  month media budget that money earns more in qualified leads.
