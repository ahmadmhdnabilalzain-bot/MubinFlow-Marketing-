# Ad account and page risk

Verified: 2026-12-06

Use to prevent restrictions on client ad accounts and pages, and to
run the appeal if one happens. Policy wording changes; read the
platform's current policy page before any appeal. Content rules live in the
[compliance pack](../../compliance/SKILL.md).

## What triggers action

- **Meta:** ad review is mostly automated with some human review;
  the platform also looks at advertiser behaviour, not only single
  ads, and may restrict advertisers for breaching its standards
  [S54]. A disabled account is reviewed through its support route
  [S23]. Enforcement makes mistakes both ways [S54]. Special ad categories carry
  extra requirements [S54].
- **Google Ads:** three paths. Egregious violations bring immediate
  suspension with no warning; repeat violations bring strikes (holds
  of 3 and 7 days at strikes 1 and 2, suspension at strike 3, with a
  warning at least 7 days before); other suspensions come from
  billing, unauthorised activity or age requirements [S24].
- Common agency-caused causes [judgment]: new ad account spending
  hard on day one; sudden payment method changes; many people logging
  in from new devices and countries; a landing page that does not
  match the ad; claims the platform treats as restricted (health,
  finance, before-and-after); reusing a disapproved creative under a
  new name.

## Prevention

1. Warm up new accounts: start at a low daily budget and raise in
   steps over the first week [judgment]. Done when the log shows the
   steps.
2. The client keeps two admins of their own on every asset (see
   business-continuity);
   a review request needs an admin [S23][S25].
3. Use named logins with two-factor; avoid logins from many
   locations. Access from the UAE and from the agency's remote staff
   or agents should come through approved devices.
4. Run the creative and landing page through the compliance check
   before launch. Done when the check is attached to the ticket.
5. Keep payment methods stable; change them only through the client's
   payment owner.
6. Read policy notifications daily. A warning is the cheapest moment
   to fix; strikes expire only on the platform's terms.
7. Never edit a disapproved ad to evade review (cloaking, swapping
   text after approval).

## If an account is restricted or suspended

1. Stop. Do not create a new account to bypass it. Done when no new
   account or payment profile is opened.
2. Record the notice text, time, account id, and what ran in the 48
   hours before. Done when saved to the incident log.
3. Tell the account manager and Managing Director within one working
   hour [judgment]; the account manager informs the client.
4. Find the cause in the platform's notice. Meta: Business Support Home,
   Account Overview, then "What you can do" [S23]. A review request
   needs admin rights [S23].
5. Fix everything: list every violating ad and site, including
   paused ads, fix them, then submit the appeal form [S55]. Fixing
   only one ad is a common reason an appeal fails [judgment].
6. Submit one appeal at a time per account; too many can go unprocessed
   and misuse can pause processing for 7 days [S24].
7. Meta: a disabled ad account that stays ineligible for reinstatement
   for 6 months cannot be reinstated, and unused prepaid balance may be
   forfeited where law allows [S23]. Do not let a Meta review sit
   unaddressed.
8. While waiting, move work that does not need the account (organic
   social, search on other accounts) and plan the client message with
   the account manager. Done when the client has a dated update.

Google reinstates only in compelling circumstances such as a mistake
[S24]. Say so to the client: set expectation that an appeal may
fail, and plan the second route (a clean new account only after the
platform allows it).

## Detection and monitoring

- Daily: policy status, disapproved ads, payment failures, account
  health banner, per client.
- Weekly: access list, login anomalies, new users.
- Automate the daily read through each platform's API or alert email
  and send a digest; an agent may alert, never edit ads (rung 3, see
  auto-adjust-ladder).

## When the standard move is wrong

Do not appeal repeatedly to be safe. A weak second appeal on the same
facts lowers the chance of a third. Fix, then appeal once, completely.
For a healthcare client, medical claims need the client's doctor and
the regulator's rules first; the appeal cannot repair a claim that
should not have run.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
