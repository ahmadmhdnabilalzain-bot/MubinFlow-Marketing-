# Playbook: platform set-up and tracking audit, brief to hand-in

Verified: 2026-12-13. Trigger: the client brief is signed, a paid or
organic plan names the platforms, and read access exists or the
client's administrator is ready to follow a click path. Inputs:
`client-brief` (platforms in scope, goal, lead definition),
`access-checklist` (who holds what), `measurement-plan` if one
exists. Output: a set-up record added to the `access-checklist`
(asset, owner, IDs, roles, dates) and the signed tracking audit,
handed to the performance lead and the PPC specialist. The files used:
[Google](../frameworks/setup-google.md),
[Meta](../frameworks/setup-meta.md),
[other platforms](../frameworks/setup-other-platforms.md),
[domain and email](../frameworks/setup-domain-email.md),
[tracking audit](../checklists/tracking-audit.md).

## Steps

1. List the platforms the plan buys and the reason for each (the
   plan's words). Strike any platform with no line in the plan. Done
   when every asset to set up has a plan line.
2. For each platform, read the user lists and ownership of what
   exists. Done when the record shows who owns each asset, and each
   former-agency access is named for removal.
3. Order the work: domain and DNS, then Google and Meta assets, then
   others, then pixels and tags, then events. Done when the order is
   dated per step, with the client's administrator named where only
   they can act.
4. Where Connect covers the step, use it. Where it does not, write the
   click path from the framework files as numbered plain-word steps
   for the client's administrator, with the screen's name, what to
   press, and what they should see after. Done when each step ends on
   a visible result.
5. After each grant or creation, verify in the platform: log in as the
   agency user, read what it can and cannot see, copy the ID into the
   record. Done when every asset has an ID and a role line.
6. Install tags by one route per platform. Done when page source shows
   one container and one pixel each.
7. Define events with the performance lead's rules (performance-lead
   `conversion-setup-by-platform`). Done when each outcome has a name,
   a source and a value rule.
8. Run the [tracking audit](../checklists/tracking-audit.md) with five
   live test conversions. Done when each item passes or is waived with a
   date.
9. Where the client's forms or own mail send from their domain, give the
   client the SPF, DKIM and DMARC records (type, host, value); the client or
   their administrator adds them, we never edit DNS. Check with the DNS
   script. Done when the headers read pass.
   For SPF, run the envelope domain test in
   [domain and email](../frameworks/setup-domain-email.md) section 3
   for every sender (the Return-Path domain decides who goes in the
   root record).
   For DMARC at onboarding: publish `p=none` with an `rua` address
   the client owns (or a report service that has published its
   `_report._dmarc` record; section 5 has the check and the override
   rule), then read the first aggregate report
   with the crm-email-specialist pack's `dmarc-reports` framework
   before any policy change. Done when each sender in the report is
   named as legitimate or unknown.
10. Write the hand-in: the record, the audit with evidence, the failed
    and waived items, and the first spend date the audit allows. Done
    when the account manager can read it in two minutes.

## Onboarding checks for Search Console, BigQuery and LinkedIn

Run with step 2 and step 5 above; each has its own file with values.
1. Search Console: run the numbered check in
   [Search Console set-up](../frameworks/setup-search-console.md).
   Done when `sites.list` shows every needed property with
   `siteOwner` or `siteFullUser` and the exact `siteUrl` is written.
2. GA4 to BigQuery: run the numbered check in
   [GA4 to BigQuery](../frameworks/setup-ga4-bigquery.md). Done when
   the choice (daily or streaming), the region and the billing owner
   are written and the client has said yes to any spend.
3. LinkedIn: request roles as listed in
   [other platforms](../frameworks/setup-other-platforms.md) section
   4 (role names: [LinkedIn](../../platform-specs/organic/linkedin.md);
   content admin and the paid media roles the plan needs; the
   client keeps super admin). Done when the Manage admins screen shows
   each agency user once with one Page role.
Worked case: the clinic in the Search Console file adds the agency
as content admin and Sponsored Content poster on a Page whose super
admin is the practice manager; the agency's second user fails to add
with the admin-limit message, so the practice manager removes a
former agency's analyst and the add succeeds.

## Decision points

- Client will not give access: do not set up; send the click path and
  a date. The client keeps the assets; the plan's start date moves.
- Asset in the former agency's hands: ownership first, spend later.
- Audit fails in A, B or C: the first paid click waits. Say so in the
  hand-in with the item and the fix owner.
- A regulated client (clinic, finance, education): the licence and
  trade name are checked before any asset is made; ad platforms see
  health and finance categories as restricted, so read the platform
  policy with the compliance pack before the set-up is accepted.
- Client wants a platform the plan does not buy: add a plan line first
  (the account manager's change), then set up.

## Choosing the route (brief to route)

- Small shop, one person, store plugin available: plugins for the
  pixels, direct tags for Google, no container; audit lighter on D.
- Lead-gen service business with a CRM: Tag Manager, enhanced
  conversions on, offline upload route planned at set-up so the first
  lead already carries the click ID; the WhatsApp number is tracked.
- Clinic or school with enquiry volume: platform WhatsApp through a
  vendor, server events considered, and sensitive pages kept out of
  LinkedIn and unconsented tags.
- App client: stores first, the mobile measurement partner second,
  ads after.
Each route says why it fits; write the reason for this client and why
the nearest alternative does not.

## Quality gate

Every asset has an owner, an ID and a role line; no password appears
anywhere; the audit shows evidence per item; every failure has an owner
and a date; the hand-in names one start date.

## Failure modes

- Setting up for the plan the agency wishes it had sold.
- A pixel verified on a staging site only.
- Evidence collected from the agency's own browser with an ad blocker
  on, so every event "passes" but real visitors cannot be counted.
  Test in a clean browser session too.
- Accepting a green status as proof: read the counts.

## Effort

Small account: half a day of agent work and two client exchanges.
Several platforms with a CRM: two to four days, most of it waiting for
the client's administrator.
