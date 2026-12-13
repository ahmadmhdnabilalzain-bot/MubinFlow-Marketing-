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

## Mass disapproval (a site change, a feed change, a policy sweep)

Trigger: a third or more of the ads in an account change to
Disapproved or Limited within a day, usually after a site, domain,
tracking-template or feed change. Treat it as one fault with one
cause until the notices say otherwise [judgment].

1. Export the status and policy-topic columns for every ad and asset.
   Group by policy topic. Done when you have a count per topic.
2. If one topic holds most of them, find the shared change: the
   final URL, the tracking template, the domain, a feed field, a
   header or a footer element. Compare the date of the change with
   the first disapproval time.
3. Destination topics first after a migration. Google disapproves
   for "destination not working" when AdsBot meets an HTTP error, for
   "mismatch" when the final URL redirects to another domain or a
   tracking template leads to different content, and for "not
   crawlable" when AdsBot is blocked [S4103]. Test one final URL per
   template as AdsBot would see it: status code, redirect chain,
   robots rules, the mobile page. Done when each template has a pass
   or a named fault.
4. Fix at the source once, in the page or the template, not ad by
   ad. Do not edit and resubmit ads one by one while the cause stands:
   repeated violations add strikes [S53].
5. Resubmit in one batch after the fix is live and tested. A
   disapproved ad cannot run until the fault is fixed and the ad is
   reviewed again [S4104]. Appeal only the ads you believe were
   wrongly disapproved, with the evidence [S55].
6. Keep the healthy ads running unless one shared fault, such as a
   broken tracking template, taints them too. Move budget only with a
   release. Re-run the [tracking check](tracking-check.md): a
   migration breaks tags as often as pages.
7. Do not open a second account or pause-and-recreate to escape the
   status: circumvention [S54].

Prevention, agreed before the next site change:
- The web-developer gives the redirect map and a staging address a
  week ahead; the agent tests final URLs and templates on staging.
- Freeze ad edits and feed changes during cutover; change one class
  of thing at a time.
- Post-cutover checks at 1, 4 and 24 hours: disapproval count,
  "Limited" count, final URL status codes, tag firing.
- Alert the performance lead when disapprovals pass 10% of live ads
  in a day [judgment].
- Account-level risk: Google warns at least 7 days before a
  suspension for most violations, but an egregious one is suspended
  at once [S4104]. A mass disapproval is not by itself a suspension.
- Shortcuts the client may propose while ads are down (a second
  account, a bought account, a cloaked page) are in
  [channel rejections](../frameworks/channel-rejections.md); decline them.

Worked case: Daleel Home Care (fictional). 340 of 400 ads disapproved
on Monday; 331 carry "destination mismatch". The new site redirects
from the old domain to a subdomain on a different domain. Fix: change
the final URLs to the live address in one bulk edit, test five
templates, resubmit once. The 60 healthy ads keep running. Cause and
prevention go in the change log.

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
