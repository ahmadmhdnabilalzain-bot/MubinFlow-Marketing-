# Template: qa-report

Artifact id `qa-report`. Produced by the web developer, signed off by
the operations-manager. Reviewed by the seo-specialist and the
cro-specialist. Each line needs evidence: a screenshot, a tool output,
a log or a URL. A line without evidence is "Not known:" and how it
will be found. The automated UX check report is the last section.

```
# Pre-launch QA: tracking, links, speed, access (`qa-report`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>
- Author: `web-developer`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from: `landing-page-build` v<n>, `landing-page-spec` v<n>,
  `measurement-plan` v<n>
- Reviews: `seo-specialist`: agree | change | object, <YYYY-MM-DD>
- Sign-off: `operations-manager`, <YYYY-MM-DD>

## Scope
- Environment tested (staging or live), date (YYYY-MM-DD), tester.
- Build or theme version tested.
- URLs tested: a list.
- Not tested and why.
- Reading record: device class, browser, network profile (name and
  figures), cache state (cold or warm), third-party scripts active.
- Each result cell uses one word: tested, partly tested, untested or
  blocked (name the blocker). Emulated runs say so; a line not run on
  the real engine is UNVERIFIED with its residual risk.

## Result
- One of: pass, pass with accepted defects, fail.
- Counts of blocker, major and minor defects.
- Blocking issues: a list, or "none".
- Known limitations: residual risk of each UNVERIFIED line.

### Build and code
- Build, type check, lint, unit and integration tests: command, result
  and log link for each; "Not applicable:" and why where no repository
  was supplied.
- Dependency review: packages added since the last release, each with
  its reason.
- Input boundaries: forms and parameters checked with empty, long,
  Arabic and markup input.

## Devices and browsers
- Markdown table, columns Device, Browser, Width (px), Result,
  Evidence (a file or link).

### Components and states
- Markdown table, columns Component, Keyboard, Touch, Empty or loading
  or error or success, Evidence. Rows: nav, dropdowns and mega menus,
  mobile menu, search, filters, sorting, pagination, tabs, accordions,
  dialogs and drawers, video controls, download links, sign-in and
  booking states.

### Console and network
- Console errors: a count, first load and after interaction.
- Failed or blocked requests: a count and the addresses.
- Third-party calls outside the script register: a count.

## Links and buttons
- Crawl summary: links checked, broken found.
- Manual checks: tel link, WhatsApp link, each with its result.

## Forms
- Markdown table, columns Case, Result, Record seen, Seconds. Cases:
  valid, invalid, empty, Arabic, long, duplicate, spam; for a store
  add the checkout cases. Seconds is the notification time.

## Tracking
- Markdown table, one row per plan event, columns Event, Preview,
  Debug view, Platform helper, Consent denied, Reload.
- Tools and versions used.
- Test traffic excluded: how.
- Server and browser de-duplication result, or "Not applicable:".

## Speed
- Method (throttled mobile profile), date (YYYY-MM-DD).
- LCP in ms, and the LCP target in ms.
- CLS and requests (a count).
- Interaction: INP or total blocking time, in ms.
- Weight and budget, each in KB.
- Main cause and proposed fix, or "Not applicable:".
- Field status: the three vitals, or "Not known:" and when read.

## Accessibility
- Automated tool and result.
- Keyboard, 200% zoom, accessibility walk: each a result.
- The six common failure categories: found and fixed.

## Language and direction
- Arabic layout, English layout, language switch,
  mixed-direction text: each a result.

## Search basics
- Title: a result.
- Description: a result.
- Canonical, robots, hreflang, schema, redirects, sitemap: each a
  result.
- Social preview: image address and text, each a result.

## Security and privacy
- HTTPS and mixed content; headers; cookies after reject; scripts
  register; secrets check: each a result.

## Content match
- Price, offer, phone, address, claims against the approved copy:
  each a result.

## Rollback
- Restore point location.
- Rollback steps.
- Rollback time in minutes.
- Tested: yes or no.
- Tested where: staging or live (live: our own site only).

## Defects
Columns: Id, Severity (blocker, major or minor), Where (page), Evidence
(file or link), Reproduction (steps, width, language), Fix (the
change), Retest (date and result), Owner (agent id), Status.

| Id | Sev | Where | Evidence | Steps | Fix | Retest | Owner | Status |
|----|-----|-------|----------|-------|-----|--------|-------|--------|
| D1 | major | /page | link | 1. 2. | - | - | id | open |

## Automated UX checks
- Latest run date (YYYY-MM-DD) and the report in the format of the
  automated UX checks playbook.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Accepted defects, risks, decisions open | agent id | YYYY-MM-DD or - |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `ppc-specialist` | start or hold the campaign per the result | YYYY-MM-DD |
| `cro-specialist` | read the speed and accessibility results | YYYY-MM-DD |
| `seo-specialist` | read the search basics and crawl results | YYYY-MM-DD |
| `marketing-analyst` | use the tracking test log | YYYY-MM-DD |
| `performance-lead` | read the result before the launch | YYYY-MM-DD |
| `project-manager` | plan the launch from the result | YYYY-MM-DD |
```

## Choosing

- **Use this template for every pre-launch and post-change QA**, with
  evidence beside each line.
- **Pass, pass with accepted defects, or fail**: accepted defects need
  a name and a date; a blocker is a fail.
- **Does not fit**: a client-facing assessment; use the
  [assessment template](assessment-website.md).
