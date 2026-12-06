# Playbook: handle a disapproved ad or a suspended account

## Trigger

A platform rejects an ad, limits delivery, or suspends an account.

## Inputs

The platform's notice (screenshot or export), the ad, the page, the
sector rules, the approvals held.

## Steps

1. Read the exact reason and policy name. Done when you can quote the
   policy line in your own words.
2. Contain: pause the affected ads; keep the rest running unless the
   whole account is at risk. Tell the performance lead the same day.
3. Classify:
   - Ad or asset disapproval: fix the wording, image or page, then
     resubmit or appeal.
   - Destination problem: fix the page first.
   - Account-level: payment, suspicious payment activity, unpaid
     balance, or circumvention.
4. Fix at the root. Do not tweak and resubmit repeatedly: repeated
   violations cause strikes, warnings and holds, with suspension at
   the third strike on Google [S53].
5. Appeal once, with evidence: licences, permits, the corrected page.
   Google appeals are one at a time; misuse pauses appeals for 7 days
   [S55].
6. For Meta: use Business Support Home, Account Overview and the
   review request; only an admin can request a review [S7].
7. Never open a new account to get round a suspension: Google treats
   that as circumvention and may suspend on detection [S54].
8. Record the cause and the prevention in the change log.

## Sector facts to check first

- Google does not allow certain healthcare ads in the UAE (such as
  fertility and birth-control services, and prescription-drug
  services) [S56][S57].
- Alcohol ads are not allowed on Meta in the UAE [S101].
- Licensed operators may advertise gaming on Google in the UAE from
  10 March 2026 [S102]. It remains a compliance stop (see the
  stop rules in the [compliance pack](../../compliance/SKILL.md))
  whatever the platform allows.
- Sensitive categories cannot use customer lists or lookalikes on
  Google [S58].

## Decision points

- Meta account disabled and not reinstatable: stop spending there,
  move to a new business setup only with the platform's guidance, and
  escalate; funds may be forfeited after six months [S7].
- Payment suspensions: the fix is billing, not creative.

## Quality gate

A written cause, the fix, the appeal reference, and the prevention.

## Output

Incident note to the performance lead and account manager.

## Failure modes

- Retrying the same ad with minor word changes.
- Hiding the problem from the client.
- Cloaking or redirects to pass review: severe.

## Spend guardrail

While any account-level issue is open, no new campaigns and no spend
increases anywhere on that platform.

## Effort

One to three hours; appeals take days.
