# Website and app delivery

Verified: 2026-12-13

## Trigger

A brief asks for a new site, a rebuild, a landing page set or a web
app, delivered by the agency's web builder (an agent or a supplier)
for a client who approves. The dependency view of tracking, approval
and trafficking is in
[marketing dependency chains](../../frameworks/marketing-dependency-chains.md);
the launch hour is in [launch runbook](../../playbooks/launch-runbook.md)
and the [go-live checklist](../../checklists/go-live.md). This
playbook covers the build phases between.

## Steps

1. Scope and map: pages, templates, forms, languages, integrations
   (payments, bookings, CRM), tracking events. Freeze the list in the
   signed scope
   ([scope and acceptance](../../playbooks/scope-and-acceptance.md)).
   Arabic pages are separate pages with their own copy and checks, not
   a toggle added at the end
   ([multi-market](../../playbooks/multi-market-adaptation.md)).
2. Content first: the client's words, images, logos and legal text
   arrive before build; a page with no content is not started. Chase
   with dates ([client input chasing](../../playbooks/client-input-chasing.md)).
3. Design approval: one signed set of templates for desktop and phone.
   After sign-off a change is a change request.
4. Build on a staging site: not indexed, behind a password, with a
   copy of the live domain's settings. Record the address and the
   people with access.
5. Content load and tags: pages entered, forms wired, tracking
   events placed and tested in staging
   ([measurement](../../../measurement/SKILL.md)).
6. Internal test (the maker's list, then the gate): links, forms,
   mobile, Arabic direction, errors, speed, accessibility checks
   ([quality plan](quality-plan.md)).
7. UAT: the client tests against written cases (below). Exit when no
   blocker remains and the client signs.
8. Pre-launch: lower the domain's DNS time-to-live, back up, write
   the rollback, freeze the content, set the launch window.
9. Go-live: we do not host or sell domains. The client's administrator
   makes the switch from our hand-over zip and set-up guide; then run the
   live checks (below) with the old site still reachable.
10. No hypercare: the guide tells the client what to check in week one
    (errors, forms, tracking, speed); we keep no watch and hold no access.
11. Handover: documentation, the set-up guide; domain, hosting
    and certificate renewals are the client's own ([project
    closure](project-closure.md)).

## UAT: how to run it

- Entry: staging complete, internal test passed, our own test data ready.
- Cases: 15 to 30 written steps for the main journeys: find the page,
  read in each chosen language, fill the form, pay or book, receive the
  confirmation, reach the thank-you page where the tag fires. Each
  has an expected result.
- Who: the client's named testers, on their own phones and laptops;
  record device and browser.
- Log each fault in the defect log with severity
  ([quality plan](quality-plan.md)).
- Exit: no blocker, no fault on the main journey, a signed acceptance.
- Time: three to five working days for a small site [judgment];
  include approver absence and holidays ([UAE](../../uae.md)).

Trap: UAT as a free-for-all "have a look". Without cases, the client
tests what they like and finds the rest after launch.

## Quality checks to schedule

- Speed: Largest Contentful Paint within 2.5 s and Interaction to
  Next Paint at or below 200 ms at the 75th percentile, mobile and
  desktop separately [S6509]. Staging gives a lab figure; the live
  figure takes real visits and cannot be read on launch day. Say so.
- Accessibility: pick the WCAG 2.2 level and test the pages named
  [S6508]; automated tools find part of the issues, so add a manual
  keyboard pass. Make no claim of compliance.
- Tracking: each event fires once, with the right parameters, on the
  live domain; consent behaves as designed.
- Redirects: old addresses map to new ones; a list and a test.
- Search: sitemap and robots on live; staging stays blocked.

## DNS and rollback

The client's administrator lowers the time-to-live to a few minutes at
least 48 hours before the switch and keeps the old server for 14 days
[judgment]; our guide writes the rollback as numbered steps. A switch
with no rollback is a bet.

## Quality gate

- Signed scope, signed design, signed UAT.
- Every integration tested with a real transaction on staging or a
  provider test mode.
- Redirect list tested; tracking tested on live within an hour of
  switch.
- Rollback written and walked through.
- The guide says the client owns domain, hosting and certificate
  renewals.

## Choosing

- New site, many pages: the full chain with UAT.
- Landing page, one form: skip a separate design sign-off; the build
  is the proof; keep tracking and form tests.
- App with payments: add a provider test pass and a rollback rehearsal.
- Content-only update to a live site: a change request, tested on
  staging, no UAT cycle.

Why not the others: UAT on a one-form page costs more than the page; no
staging on a payments app tests on customers; a design sign-off
skipped on a large site invites rebuilds.

Guidance for planning, not legal advice; data protection and consent
wording are confirmed by the client's adviser
([compliance](../../../compliance/SKILL.md)).
