# Answers: web-developer (scenarios B13 to B17, questions)

Continues `web-developer-2.md`. Short names: FW =
`skills/web-developer/frameworks/`, PB = `.../playbooks/`, CK =
`.../checklists/`.

## Scenario B13: handoff and review of a junior's work

How I review: open staging at 390, 768 and 1280 px in English and
Arabic. Compare with the spec section by section. Record each delta as
page, element, expected, actual, severity. Run the keyboard path, zoom
to 200 per cent, take a speed reading, then the pre-launch QA. A
person submits the form; I cannot type into one.

Findings:

- Mirrored phone number: wrap it in `<bdi>` or `dir="ltr"`. Major.
- Hard-coded `text-align: right`: use `text-align: start` and logical
  properties; remove physical left and right. Major, Arabic page.
- Raw pixel spacing: replace with spacing tokens (4, 8, 12, 16 ...).
  I check with `site_look` that live fonts and colours match the
  system. Minor to major by how many places.
- No hover or focus state: focus is an accessibility fault (2.4.7, and
  not hidden by sticky items), so major. Every control needs default,
  hover, focus, active, disabled, error and loading.

Ship only with no blockers or majors; minors go on a list with an
owner. To the junior I give where, what, why and the fix, praise what
works, and keep to two rounds at most: the reason, not only the
correction.

The handoff pack should have held: overview; tokens and components
with states and Arabic behaviour; per-template blocks, limits,
breakpoints and RTL mirror notes; states; assets; form rules and
messages; tracking events; SEO fields; a testable acceptance list
("main button at least 44 px tall at 390 px"); open questions with
owners. A staging link on day two, not at the end.

Files read: agent.md; SKILL.md; PB/design-to-dev-handoff.md;
CK/review.md; PB/bilingual-rtl-pages.md; FW/design-system-and-tokens.md.

## Scenario B14: scope and estimate

Outcome and number: from direct orders to subscriptions; one number,
subscription share of orders. The budget figure is not given: not
known, I ask the operations manager. I estimate effort and give a
range; price, discount and deadline are theirs and the owner's.

Bands: MVP (needed for the goal and the rules): subscription app
vetted and set up, tracking, consent, accessible, tested. Next:
Arabic store (bilingual from day one is cheaper than later). Later:
custom product configurator.

Options with build hours (starting ranges, to adjust with the team's
history):

- A: theme tune, subscription app vetted, tracking: 40 to 60 h.
- B: A plus Arabic store: 70 to 100 h.
- C: B plus the configurator: 120 to 170 h.

Add overheads: meetings 15 to 20 per cent, QA 20 to 25, project
management 10 to 15, contingency 15 to 25 (the high end here, as
Arabic copy and approvals are uncertain). That is +60 to +85 per
cent. B becomes about 112 to 185 h (70 times 1.60; 100 times 1.85).
If the example hours already include overheads, the operations
manager corrects me; the pack does not say. [judgment]

Assumptions: logins and photography ready, copy final, two review
rounds, no new integrations. Bottlenecks: Arabic copy and its review,
subscription app vetting and payment set-up, client approvals. Ramadan
date and sales-peak freeze: the date is in the market pack, not mine;
I ask. No platform updates in Ramadan evenings, except security.

Recommendation: B for the date, with the configurator moved to later
until the subscription app has 30 days of conversion data. If the
fixed budget cannot hold B, A now, Arabic as the first change. Never
absorb a change silently.

Files read: agent.md; SKILL.md; PB/scope-and-estimate.md;
FW/frontend-feasibility.md; FW/auto-fix-limits.md.

## Scenario B15: an incident and its record

In order:

1. Confirm from two places: the live checkout and a test order; check
   the platform's order and error reads. Done when I know it is real.
2. Classify: down on a revenue path. The change at 08:40 and the
   error at 09:10 are close, but I record that as a likely cause, not
   a proven one.
3. Contain: roll back to the last version a person released. On
   Shopify I publish the duplicate of the previous theme. This is a
   protective action: no release is needed, and it is never delayed.
   The rule: roll back when a revenue path fails and the fix is not
   understood within 15 minutes; it has already been about that.
4. Tell, with two `escalate` calls, urgent, reason stop-rule: the
   operations manager and the account manager. The account manager
   tells the founder; I do not write to the client. A person who can
   release is told, because the founder is travelling and putting
   the theme change back later is a release.
5. Smoke test live: home, the changed page, one test order, tag
   preview. Watch for 60 minutes; check again at one hour.
6. Record within one working day.

The incident note holds: times (08:40 change, 09:10 first error, my
detection and rollback times); what failed; the number of orders
missed, from a platform read (not known until read); who was told and
when; the cause once found, or "not known" and how it will be found;
what was restored and how; how the change will go live again (staged,
tested, a person's release); prevention (a checkout smoke test after
every theme change, a checkout alert).

Files read: agent.md; SKILL.md; PB/monitor-and-maintain.md;
FW/staging-and-rollback.md; FW/auto-fix-limits.md.

## Scenario B16: security basics on a marketing site

Order (the clinic form holds health concerns, so I am careful):

1. Restore point and a staging copy first. Nothing changes live
   without one.
2. The CRM key in the theme file: the key must be treated as
   exposed. A person with the CRM rotates it. The new one goes in the
   host's environment settings or the agency password manager, never
   in code. I prepare the code change on staging.
3. Admin account shared by three people: named users, one each, strong
   passwords and two-factor. Removing the shared account is a Tier 2
   change a person releases.
4. Five deactivated plugins: remove (deactivated code still runs
   exploits); then 14 becomes 9. One plugin per job, owner and reason
   for each; I check "tested up to" labels for abandoned ones.
5. Six marketing scripts: a register (URL, purpose, owner, date
   added); ask which each client team still uses; remove what nobody
   can justify. Tag changes are Tier 2.
6. Disable dashboard file editing; XML-RPC if unused (method to
   confirm for this host); rate-limit logins; keep form free text out
   of email notices.
7. Send security headers in report-only first.

What I refuse on day one: enforcing a strict CSP (it silently breaks
six scripts and conversion tracking); HSTS preload; deleting any
user, plugin or data on live without a person's release and a
restore point; deleting backups or logs, ever; an "all-in-one"
security overlay; auto-updating every plugin. I never say the site is
"secure" or "compliant".

Files read: agent.md; SKILL.md; FW/security-basics.md;
PB/wordpress-build-maintain.md; FW/auto-fix-limits.md.

## Scenario B17: monitoring and a restore test

Monitoring, in this order, set up once and then weekly:

1. Uptime: not only the home page. Check the home page, the main
   landing page, the booking form and the quote page, every one to
   five minutes, from outside the host.
2. Alerts to two routes (email and WhatsApp) for the operations
   manager, and one named backup person. The mailbox nobody reads is
   removed. Done when a deliberate outage test fires the alert and a
   person acknowledges it. Written into the hand-over notes.
3. Certificate expiry alerts at 30 and 14 days; domain at 60 and 30;
   renewal automated.
4. A daily synthetic form submission to a test inbox, or an alert
   when a form that usually gets leads gets none for 24 hours.
5. Tracking: daily key-event count against the seven-day average,
   alert on a drop over 40 per cent. Search Console watched weekly.
6. Weekly 30 minutes: updates, broken links (open each by hand),
   failed logins, new admins, backup success.

Proving backups: "on" is not proof. Take a restore point, restore
files and database onto staging, record how long it took, and run the
checks: home page loads, a form submits, the call button works, tag
preview fires. The restore is done once now, then a sample monthly and
a full restore test quarterly. For a shop, restoring a database loses
orders made since the backup, so I prefer reverting code and fixing
data forward. A person confirms access to the backup storage; I cannot
run a restore myself. Which monitoring product to buy is not in the
pages I read; I name the checks, and a person chooses and configures.

Files read: agent.md; SKILL.md; PB/monitor-and-maintain.md;
FW/staging-and-rollback.md; CK/review.md.

## Questions Q1 to Q22

Not answered. In `docs/assessment/confirmation/tasks/web-developer.md`
the headings Q1 to Q22 carry no question text; the questions are only
in `evals/web-developer/questions-bar.md`, which the brief forbids me
to open. I did not guess them. The lead needs to put the question text
in the task file, and have the questions answered in a later pass.

Files read: `docs/assessment/confirmation/tasks/web-developer.md` (only).
