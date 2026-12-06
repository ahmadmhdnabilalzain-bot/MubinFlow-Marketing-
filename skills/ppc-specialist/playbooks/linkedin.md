# Playbook: build LinkedIn

## Trigger

B2B plan where buyers are identifiable by role, seniority or company.

## Inputs

`paid-media-plan`, ideal-customer profile, `copy-deliverable`,
`design-deliverable`, CRM list (with consent), Insight Tag status.

## Steps

1. Check economics: LinkedIn's minimum daily budget is USD 10 and a
   lifetime budget USD 100; Dynamic Group Budget USD 30 [unverified].
   Click costs are high; require stage CPA at least 3 times your
   estimated cost per click times clicks per lead [judgment]. Done
   when the maths shows at least 30 qualified leads possible.
2. Audience: at least 300 members to run, 50,000 or more suggested;
   one profile language per ad set [S27]. Use job
   title and seniority plus company size; add a company list for
   account-based plays (needs 300 rows and 300 matches) [unverified].
3. Lookalikes are discontinued; use predictive audiences from a source
   of 300 or more [unverified]. Do not combine with audience
   expansion without a test [unverified].
4. Objective tier: Brand awareness, Consideration or Conversions;
   bid type max delivery, manual or cost cap [unverified]. Start with
   max delivery; move to cost cap once a CPA is stable.
5. Formats: single image, document (PDF up to 100 MB, 300 pages),
   carousel (2 to 10 cards), video, conversation ads, lead forms
   [unverified]. For Tharwa-type advisory, use document
   ads with a dated checklist and a lead form.
6. Conversation ads: subject 60 characters, intro 8,000, button text
   25, a "not interested" button required [unverified].
7. Lead form: 12 fields at most; choose only fields you will use
   [unverified]. Add a company-size question to qualify.
8. Tracking: Insight Tag plus Conversions API; windows default 90-day
   click and 90-day view, so record the setting [S28].
9. Set up 48 hours before start; four or more creatives per ad set;
   run at least 7 days [unverified].
10. Import qualified outcomes from the CRM weekly.

## Decision points

- Audience under 50,000 and budget under USD 30 a day: expect slow
  delivery; widen job titles before raising budget.
- Leads cost much more than other channels: acceptable if the
  qualified-lead value supports it (Tharwa: an AED 30,000 client).

## Quality gate

Lead form tested; CRM receives the lead in one hour; consent text is
the client's.

## Output

`campaign-build` block for LinkedIn.

## Failure modes

- Targeting by seniority only, giving irrelevant company types.
- Paying for form fills that are students and job seekers: exclude by
  job function and add a qualifying question.
- Reading platform leads as qualified: the Tharwa goal is a company
  over AED 3 million turnover that booked a call.

## Spend guardrail

Monthly cap per plan; no budget increase before 30 leads and a CRM
check.

## Effort

Three hours plus CRM work.
