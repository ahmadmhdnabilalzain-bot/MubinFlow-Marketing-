# Playbook: optimise forms and lead flows

Trigger: low form completion, poor lead quality, slow response, or a
phone-first business. Output: findings and a spec section in a
`cro-audit` or `landing-page-spec`. Effort: 2 to 4 hours.
Evidence and rules: [form design](../frameworks/form-design-evidence.md).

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
10. Quality gate: submit test leads in English and Arabic on iOS and
    Android; each reaches the owner within one minute.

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

## Failure modes

- A phone field that rejects `+971` or removes the leading zero.
- Email-only confirmation to customers who live on WhatsApp.
- Leads arriving where no one watches (a shared inbox).

## What to check first when completions are low

Form start rate against completion rate; the field with the most
errors; mobile against desktop; spam filters blocking real leads.
