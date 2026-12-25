# Playbook: optimise forms and lead flows

Verified: 2026-12-14 (GOV.UK question-page pattern read 2026-12-14 [S15727];
rest is method.)

Trigger: low form completion, poor lead quality, slow response, or a
phone-first business. Output: findings and a spec section in a
`cro-audit` or `landing-page-spec`. Effort: 2 to 4 hours.

Write from the Ambition first (LEDGER 4rb). Every output opens with the
client's Ambition: one big line on what the business will be (for a
property agent in Dubai Marina: the first name buyers think of in its
area), then the plan. Guardrails, limits and measurement come after
that line, as checks run once it is written, never as the opening.
Arabic goes through the Arabic gate (4me), in formal Modern Standard
Arabic unless the client asks for a dialect (4rh, 4um).
Evidence and rules: [form design](../frameworks/form-design-evidence.md);
design-system field rules (labels, markers, autocomplete, country
code) [S39902] are in its section [design-system form rules](
../frameworks/form-design-evidence.md#design-system-form-rules-and-wcag-338).

Before building a form for an asset, decide whether the asset should
be gated at all: [gated or open](../frameworks/gated-content-decisions.md).

## Inputs

`performance-report`, `optimisation-plan`, `qa-report` for the
current form, the lead log kept by the client.

## Steps

1. Map every route from interest to contact: form, WhatsApp, call,
   booking widget, email. Done when each has a count per month
   ([counting](../frameworks/conversion-counting.md)).
2. Walk each route on a phone: taps needed, keyboards, errors,
   time to complete, language. Done when each route has a step list
   and a time.
3. Field audit for each form: purpose, who uses the answer, required
   or optional, validation. Remove fields that nobody uses in the
   first reply. Done when the form fits the minimum set.
4. Phone number handling: accept spaces, a leading zero, `+971` and
   `00971`; normalise server-side to one format (E.164). UAE mobile
   numbers start `05x` locally (+971 5x); the library libphonenumber
   lists valid mobile prefixes 50, 52 to 56 and 58 [S47]; validate with
   the library, do not hard-code. Done when five real number formats
   pass.
5. Add the click-to-chat route beside the form
   ([CTA](../frameworks/calls-to-action.md)): prefilled text per page
   and service.
6. Response flow: first reply time target (judgment: under 15 minutes
   in business hours for leads; under 5 minutes for emergency
   services), who answers, what script, how follow-up is logged. A
   perfect form with a three-hour reply loses the lead.
7. Confirmation: say what happens next, when, and from which number
   (so the customer saves it).
8. Qualification: add at most two questions that change the reply;
   measure qualified rate before and after.
9. Consent and privacy line: purpose of data use; link to the privacy
   notice; see [compliance](../../compliance/SKILL.md). UAE data law
   generally prohibits processing without consent except in listed
   cases [S43]; the status of the executive regulations is in the
   [compliance pack](../../compliance/SKILL.md) (data protection file),
   with its date; confirm the current position with counsel.
10. Quality gate: submit test leads in each language of the form on
    iOS and Android; each reaches the owner within one minute.

## Open-day and launch-event registration

Use when a launch or open day needs registrations the team must
call back. Pattern, in order:

1. Open on the page: fee band, year groups, payment terms, start
   date, campus-plan preview, event date and place. Only the full
   prospectus and fee list sit behind the form
   ([gated or open](../frameworks/gated-content-decisions.md)).
2. First form, five fields at most: name; mobile (country list with
   +971 as the default, any country code accepted, normalised to one
   format); preferred language or channel (WhatsApp, call, email);
   email optional; budget as one optional range. One unticked consent
   box per channel to be used (WhatsApp, call, email) and the privacy
   notice link.
3. Never at first contact: nationality, passport, Emirates ID, an
   upload. The client's own system collects these at enrolment.
4. Instant WhatsApp confirmation, sent on submit from the client's
   business number to a person who ticked WhatsApp: the event
   details, a calendar link, what happens next and when they will be
   called. Template text is approved by the client's signer. The
   client's system or team sends every message; the agency sends none.
5. Capacity tiering. Count what the team can honour, then tier:
   - Capacity: 300 callbacks a week. Target 2,400 registrations in 3
     weeks is 800 a week, 2.7 times capacity.
   - Tier A (budget at or above the plan's band and a buying window
     of 3 months or less): called within 4 hours, the first 150 a
     week.
   - Tier B (budget fit, later window): called within 24 hours, up to
     the remaining 150.
   - Tier C (the rest): WhatsApp message, prospectus and the event
     invitation, no call unless they reply.
   Keep the promise the team can keep: "An admissions adviser will WhatsApp
   you within one working day" is true for every tier.
6. Measure qualified registrants per AED and event attendance, not
   raw registrations: a page that fills 800 a week and lets 500 lapse
   uncalled loses.
7. Events for the `measurement-plan`: `form_start`, `generate_lead`
   (submit), `click_whatsapp`, `brochure_download`, and the CRM's
   qualified-lead import as the offline conversion.

Worked case: [Rawda Academy
spec](../examples/landing-page-spec-rawda-open-day.md).

## Instant confirmation and response by channel

A lead who lives on WhatsApp should get the first message on WhatsApp
within a minute of submitting, not an email. The first message states
who is writing, what was asked, and when the next contact happens. A
person's reply inside the promised time matters more than the
automation.

## Decision points

- Multi-step forms: use for branching or when the first step is
  trivial; there is no primary-source proof they lift conversions;
  test where traffic allows (see form design evidence).
- Booking widgets: show real availability, not a request for a call
  back, when the business can honour it.
- Phone-led businesses: make the phone and chat routes more prominent
  than the form on mobile.
- If sales say lead quality fell, measure qualified rate before
  touching the form.

## Choosing

- Service enquiry on mobile: name and phone plus one qualifying field,
  WhatsApp as the alternative. Does not fit: a ten-field form.
- High-value or regulated service: more fields but in steps, with progress
  shown, one question per step to start with, as the GOV.UK question-page
  pattern advises [S15727].
- Need to qualify leads: ask the field that sorts them last; measure
  lead quality, not only completions (see benchmarks and lead quality).
- Event registration: the open-day pattern above with instant confirmation.
- Returning customers: pre-fill and offer sign-in; do not re-ask.

## More traps

- Optional and required fields not marked.
- A form that rejects valid phone formats.
- No confirmation message or no reply promise after submit.

Field display patterns (phone number display against the stored
international form, country-code fields, dates) and the dirham sign in
prices follow the [UAE formats pack](../../uae-market/SKILL.md); write
the rule in the form spec by reference, not by copy.

## Failure modes

- A phone field that rejects `+971` or removes the leading zero.
- Email-only confirmation to customers who live on WhatsApp.
- Leads arriving where no one watches (a shared inbox).

## Form checklist: design-system rules

Labels, required and optional markers, autocomplete, the separate
country-code field and SC 3.3.8 for any login step: see
[design-system form rules](
../frameworks/form-design-evidence.md#design-system-form-rules-and-wcag-338).

## What to check first when completions are low

Form start rate against completion rate; the field with the most
errors; mobile against desktop; spam filters blocking real leads.
