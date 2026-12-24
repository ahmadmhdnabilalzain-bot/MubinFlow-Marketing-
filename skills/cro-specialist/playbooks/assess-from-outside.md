# Playbook: assess a new client from outside

Trigger: the client brief is signed and a site address is known, with
no analytics access. Output: `assessment-conversion`
([template](../templates/assessment-conversion.md)), signed by the
performance-lead. Worked case:
[Sahaab](../examples/sahaab-assessment-conversion.md).

Inputs: `client-brief` (what counts as a conversion, the offer, the
audience); the `site_look` tool; the web search and fetch tools. No
analytics, no recordings, no tests.

You judge the page as a first-time visitor on a phone would, then say
what only the client's data could confirm.

## Steps

1. Name the conversion from the brief: the enquiry, booking or order,
   and the route (form, phone, WhatsApp, checkout). Done when the
   route is a `given` row and the page that starts it is chosen.
2. Walk the path with `site_look`, mobile first, then desktop: the
   page a customer lands on from a search or advert, the next page,
   the form or checkout page, the page after sending. Done when each
   step has a `seen` row with the first screen, the words on buttons,
   the form fields and the weight.
3. Judge the first screen as a stranger would, in five seconds: what
   is it, for whom, what next. Done when each page has a graded
   finding for the answer to each of the three.
4. Count the cost of the step: fields in the form, taps to the phone
   or WhatsApp link, any account wall, any step that asks for
   what the client could ask for later. Done when each step has its
   count from the facts.
5. Judge trust seen on the page: named people, licence or registration
   shown, reviews and where they come from, price or what happens
   next, in each language. Done when each is `observed` present or
   absent on the pages looked at.
6. Read the facts on weight, requests and load times. Done when each
   is written as "measured once, in a lab" and handed to the
   web-developer as a reason to check, not as a verdict.
7. Compare against one rival's page for the same query, read as a
   customer. Done when the row says what differs, not who is better.
8. Grade findings; choose the three opportunities a visitor would
   notice; write `notAssessed`; send for signing
   ([checklist](../checklists/pre-handoff.md)).

## Decision rules

- Fix counting before changing pages
  ([conversion counting](../frameworks/conversion-counting.md)): the
  first opportunity may be "measure the booking", `canStart` now or
  after-connection.
- A finding about the page is `observed`; a finding about why people
  leave is at best `inferred`, and is usually `assumed`. Never write
  that a page "loses" visitors without analytics.
- Do not quote a benchmark conversion rate as the client's gap
  [judgment]; no outside number says what this page should achieve.
- Do not propose a test unless the client's traffic can power it; on
  a thin site the opportunity is a change with a measure, not a test
  ([low traffic](low-traffic-pages.md)).
- Where the page makes a claim in a regulated sector, mark the claim
  for the client's expert and compliance before any rewrite.
- Mobile and Arabic are separate pages to judge: right-to-left layout,
  button words in the visitor's language, numbers and phone formats.

## Figures: what the host reads for you

Page speed: run `site_speed` on the landing page, mobile and desktop.
Quote the laboratory figures as one run in a laboratory, with the
address and the day, and the figures from real visitors only where the
service gave them; otherwise write them as not read. If the tool says
it is not connected, say so. A speed figure never stands for what a
visitor did.

## Never claim without access

Conversion rate, drop-off by step, form abandonment, scroll depth,
what visitors do or want, the effect of a change, heat or click
patterns, speed as real users feel it. A look shows the page; it
does not show behaviour.

## Fixed `notAssessed` lines

- Funnel and drop-off: needs analytics with events on each step.
- Behaviour on the page: needs a recording or heat tool installed.
- Form results and field errors: needs the form tool's reports.
- Real-user speed: needs the field report.
- Why people choose or leave: needs the client's own call notes and
  chats, or a short survey the client runs; the agency asks no one.

## Coverage: the whole site

The host reads the client's site once, at intake, and gives the same
reading to every assessment: the pages its own map lists, by language
and kind, and a cheap read of each. Open it first with `site_survey`
(`coverage`, then `pages` by kind and language, then `reading` of each
page you judge from). Do not look again at a page the host holds; use
`site_look` only for what a reading cannot show: a picture, the phone
view.

State "read N of M pages" for each kind in `coverage`, with the host's
numbers; the host refuses numbers that are not its own. Judge from
every service page. Where the bound cut some, read the rest with
`site_look` and count them, or say in `notAssessed` which you did not
read. A signer returns an assessment that judged the site from fewer
than every service page.

## Outcome-guarantee clauses

When a client asks the agency to guarantee a multiple of enquiries,
bookings or sales in a fixed time, or to refund fees if it is missed:

1. Do not sign, and do not agree in a message. Conversion depends on
   traffic, price, season and the client's own replies, which the
   agency does not control. The agent never promises an uplift.
2. Send it to the performance-lead and the account manager; people
   sign agreements, not agents.
3. Propose a clause that can be kept: dated deliverables (counting
   fixed by day 14, the page fixes by day 30, one written review
   each quarter); a written baseline of enquiries by source; a
   quarterly review of enquiries against that baseline with the
   method stated; and "no multiple or result is promised".
4. Say plainly what the ceiling is (for a small site, traffic) and
   what is outside the agency's scope.

## Quality gate

Three or more findings; each `observed` finding rests on a row; each
opportunity says how it would be measured or tested in `needs`; no
conversion figure is promised; trust and Arabic are each judged or
listed as not assessed.

## Failure modes

- A list of "best practices". Fix: only what this page shows.
- Opinion as observation. Fix: grade it `inferred`.
- A test of everything at once. Fix: three changes, in order.
- Judging the desktop page only. Fix: mobile first.

Effort: about two hours; eight looks. Stop at three opportunities.
