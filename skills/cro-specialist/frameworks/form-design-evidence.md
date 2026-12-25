# Form design evidence

Use when setting field count, steps, validation and error handling for
any lead, booking or checkout form. Companion to the
[forms playbook](../playbooks/forms-and-lead-flows.md).

Whether to gate the asset at all comes first:
[gated or open](gated-content-decisions.md).

## What is known

- Average checkout has 11.3 form fields, down from 12.7 in 2019; most
  sites need about 8; field count matters more to usability than step
  count [S8]. Another Baymard page counts 19.9 form elements and says
  an optimised flow can have 12 [S62]. Name the page when citing: the
  counts differ by definition.
- Evidence that fewer fields always lifts leads is weak. In one
  practitioner roundup, cutting a form from nine to six fields cut
  conversions by 14%, while changing label copy on nine fields raised
  them by 19.2%; sample sizes were not stated [S61]. Shorter forms
  also give less qualifying information. Tier X, so grade D.
- Eliminate, automate, simplify: remove questions that are not
  essential, fill what you can, then simplify the rest; postpone
  account creation [S11].
- Placeholders as labels harm usability: they vanish on typing and
  are easily missed or mistaken for filled data [S10]. Use visible
  labels above fields.
- Inline validation: validating too early (on focus) frustrated
  participants; clear the error as soon as it is fixed; a positive
  check mark helped [S9].
- Use autocomplete attributes, `type="email"`, `type="tel"` and
  `inputmode="numeric"` where fitting; avoid `type="number"` for
  phone and card numbers [S18].
- Optional fields made some participants slower by 5 to 30% [S62].

## Decision rules

1. List each field and who uses its answer. A field nobody uses in the
   first reply is removed or moved after the first contact.
2. Lead generation: ask for the minimum to respond, plus at most
   two qualifying questions that change the reply (service type,
   emirate or area). Judge by qualified-lead rate, not form
   completions [judgment].
3. One page up to 7 fields (4 to 6 is a good mobile target); steps with
   progress from 8. Below 8, use steps only when logic branches
   (service-specific questions) or when the first step is easy and
   builds commitment. Evidence is vendor-grade (D): one Instapage A/B
   test of a demo-request form (25,500+ visitors per variation, about
   nine weeks) found the multi-step form ahead by roughly 21% relative,
   and the page states the gap was small [S80]. Popular "86% higher"
   figures come from self-reported surveys, not tests. Design rule:
   multi-step helps most when the form is long (8 or more fields), the
   first step asks something easy, and the step that asks for email or
   phone comes last [judgment]. Never split a short form just to look
   shorter.
4. Mark required fields; do not mark optional fields as "optional"
   everywhere. Mark the few optional ones.
5. Phone field: accept formats the customer types. See [uae.md](../uae.md).
6. Error messages: say what is wrong and how to fix it, in the page
   language, next to the field, and keep what the user typed.
7. Never clear the form on an error. Never use CAPTCHA you can avoid;
   use honeypot or server-side checks first.
8. Thank-you state: say what happens next and when, and offer a
   WhatsApp route for urgent cases.

## Design-system form rules and WCAG 3.3.8

Read 2026-12-14 [S37404] [S37405] [S37406] [S37403]. Where a client
site follows the UAE Design System, the form spec cites these by
reference (see [UAE formats](../../uae-market/dates-phones-print.md)):

| Rule | Value in the source |
|---|---|
| Label element | native label, `for` wired by `aegov-form-field` |
| Label colour | `aeblack-600` (primary, secondary); 800 and 500 |
| Required marker | `*` in `aered-600`, `aria-hidden`, hidden "(required)" |
| Optional marker | "(optional)" in `aeblack-400`, `font-normal` |
| Real requirement | `is-required` on the control, not the marker alone |
| Autocomplete | set `autocomplete` (`name`, `email`, `tel`) |
| Country code | its own field, +971 default, never empty |

Not stated on those pages: the field fill colour and the label font
weight as numbers. Do not invent them; take them from the client's
build or the design-foundations pack and say which [judgment].

WCAG 2.2 SC 3.3.8 Accessible Authentication (Minimum), level AA [S37403]:
"A cognitive function test (such as remembering a password or solving
a puzzle) is not required for any step in an authentication process
unless that step provides at least one of the following: Alternative,
Mechanism, Object Recognition, Personal Content." A mechanism includes
password-manager entry and copy and paste. Check: paste and autofill
work on every login, one-time-code and account field.

## Worked mini-example

Daleel Home Care quote form with 14 fields. Fields used in the first
dispatch call: name, phone, service, area, preferred time. The rest
(property type, floor, budget, notes, email, three more) are moved
into the dispatcher's WhatsApp reply. Measure: completions and
booked jobs per 100 form starts. Expected effect unknown; treat as a
test candidate if traffic allows, a fix otherwise.

## Failure modes

- Form completions up, bookings flat: you collected worse leads.
- Required email on a customer base that uses WhatsApp.
- A date picker that does not work with Arabic numerals or RTL.
- Autofill broken by unusual field names.

## When to depart from the rules

- Regulated or high-value enquiries (clinic, advisory): more fields
  can raise lead quality; judge by qualified-lead rate, not completions.
- A returning customer base on WhatsApp: replace the form with a
  pre-filled WhatsApp message and count taps as the conversion.
- A form of 7 fields or fewer: one page unless its logic branches.

## Choosing

- Home-service quote form on mobile, 14 fields. Fits: cut to the
  fields the first call uses; the rest move to the reply. Does not
  fit: a multi-step wizard (the length is the fault). Near
  alternative: a two-step form: only if branching logic is real.
- Long B2B demo request of nine fields. Fits: a multi-step form with
  an easy first step and phone or email last [S80]. Does not fit: one
  long page. Near alternative: fewer fields and enrichment after.
- Checkout with account creation forced. Fits: guest checkout and
  postponed account creation [S11]. Does not fit: field-count
  trimming alone. Near alternative: wallet pay on the first screen.
- Evidence level: an A/B test on the client's traffic outranks the
  vendor roundups above (grade D); run it when traffic allows.

## Check first when results are bad

Field-level drop-off, error counts per field, time to complete, device,
and whether failures cluster in one language.
