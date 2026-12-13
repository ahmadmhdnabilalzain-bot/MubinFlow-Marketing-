# Playbook: close the lead-quality loop

Verified: 2026-12-06. **Trigger.** Leads arrive by phone or WhatsApp,
sales say leads are poor, cost per lead looks good but sales are
flat, or a campaign optimises on form fills.
**Inputs.** `lifecycle-report`, lead log (CRM or sheet), call tracking, WhatsApp
enquiries, sales outcomes, platform conversion settings.
**Output.** A lead-quality plan in the `optimisation-plan`: stages,
owners, upload cadence and targets.

## Steps

1. **Define stages the client agrees**: enquiry, contacted, qualified,
   booked, attended or visited, sold. Tharwa: a qualified lead is a
   company with at least AED 3 million turnover that booked a
   discovery call. Done when each stage has a plain definition.
2. **Count every channel of enquiry.** Calls (call tracking numbers),
   WhatsApp clicks and conversations, forms, walk-ins. For WhatsApp,
   store the click identifier Meta supplies for ads that click to
   WhatsApp so the outcome can be sent back [S11]. Done when each
   enquiry carries a source.
3. **Capture outcomes weekly.** The front desk or dispatcher marks the
   stage on each lead; five minutes a day. Done when at least 90 per
   cent of last week's leads have a stage.
4. **Send outcomes back.**
   - Google: import offline conversions or use enhanced conversions
     for leads; uploads are moving to the Data Manager API from
     mid-2026 [S6].
   - Meta: send qualified-lead and purchase events through the
     Conversions API for messaging [S11] or for CRM [S12] so lead ads
     optimise for quality rather than volume.
   Done when the platform shows the offline event count.
5. **Switch the optimisation goal** from form fills to the qualified
   or booked event once there are about 30 per month; until then,
   report cost per qualified lead from the business side and keep the
   form as a proxy.
6. **Fight spam.** Qualifying questions, reCAPTCHA on forms, and
   a phone or WhatsApp verification step reduce junk leads [S9]. Mark
   spam in the log and exclude it from conversion uploads.
7. **Time the response.** Measure minutes from enquiry to the first
   human reply. A study of online leads reported that contact within
   an hour made a lead "nearly seven times as likely" to be qualified
   as contact later, qualified meaning a conversation with a decision
   maker [S14][unverified]: read on a reproduced copy, the article body
   was not reachable on the publisher's page. Set the target: under 5 minutes in
   working hours for emergency or booking services; under 1 hour for
   considered purchases [judgment].

## Judging sources

Compare channels on cost per qualified lead and cost per sale, never
on cost per enquiry. A channel with the cheapest enquiries and the
lowest qualified rate loses to a dearer one that delivers buyers.

## Worked example: Tharwa Advisory

LinkedIn lead forms: 20 leads at AED 300 = AED 6,000 spend; 2 qualify (10
per cent): AED 3,000 per qualified lead against the AED 900 ceiling. Search:
11 leads at AED 545 = AED 6,000, 5 qualify (45 per cent): AED 1,200 per
qualified lead. Neither meets the ceiling. Actions: add two qualifying
questions (company turnover band, filing deadline), upload the qualified
event, and test a lower-volume, higher-intent split. Re-read in four weeks.

## When the standard move is wrong

Under about 15 outcomes a month, uploading outcomes will not teach
the algorithm; keep tighter targeting and a weekly read of the lead
sheet by `packages/ad-report` instead.
Do not upload personal data without the consent basis the compliance
pack describes.

## Failure modes

- Optimising to calls of any length; count calls above a minimum
  duration (for example 60 seconds) or booked jobs.
- Sales marking everything "not qualified" with no reason code.
- Duplicate WhatsApp leads inflating counts; dedupe by phone number.

## Effort

Two to three hours to set up; thirty minutes weekly.
