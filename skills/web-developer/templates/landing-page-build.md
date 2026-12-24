# Template: landing-page-build

Artifact id `landing-page-build`. Produced by the web developer, signed
off by the operations-manager; the client releases it. Reviewed by the
cro-specialist and the seo-specialist. Fill every field; write "Not
known:" and how it will be found, or "Not applicable:" and why, rather
than leave a field empty. Event rows answer the rows of the
`measurement-plan` (event taxonomy of the measurement pack).

```
# Built landing page with tracking (`landing-page-build`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>
- Author: `web-developer`
- Status: draft | in review | changes requested | signed off |
  released | superseded
- Built from: `landing-page-spec` v<n>, `copy-deliverable` v<n>,
  `design-deliverable` v<n>, `measurement-plan` v<n>
- Reviews: `cro-specialist`: agree | change | object, <YYYY-MM-DD>
- Sign-off: `operations-manager`, <YYYY-MM-DD>
- Client approval: <name and role>, <YYYY-MM-DD>, <where the proof is>
- Release: <who>, <YYYY-MM-DD>, level <n>, standing release <name>

## Summary
- Staging URL: address.
- Live URL: address, and whether it is live yet.
- Build reference: commit or version name, and its date (YYYY-MM-DD).
- Branch, workspace or theme id the build lives on.
- Scope: pages in, pages out (and why out).
- Pages and languages: one line each with `lang` and `dir`.

## Inputs used
- Gaps: one line each: the gap, who answered (agent id or a named
  person with their role), the date (YYYY-MM-DD).

## Stack and reason
- Platform and version: for example static HTML, WordPress 7.1.5.
- Why this choice: one sentence from the build-choice rule.
- Yearly third-party fees the client pays: the provider's page and date,
  or "Not known:".

## Performance
- Budget: HTML, CSS, JavaScript, hero, fonts, total, each in KB.
- Budget: third-party requests, a count.
- Routes covered and device classes measured.
- Network profile (name and figures) and lab method.
- Field-monitoring method, or "Not known:" and when it starts (our own site; a
  client's
  is theirs, 4rz).
- Exceptions to budget: each with value to the visitor, measured cost
  and fallback, or "none".
- Baseline, target and the figure that escalates to the
  operations-manager.
- Regression owner: an agent id.
- Lab LCP in ms, CLS, weight in KB, requests (a count), method, date.
- Lab interaction: INP or total blocking time, in ms.
- Main assets: hero format and size in KB; fonts, files and total KB.
- Field data: the three vitals, or "Not known:" and when it is read.

## Accessibility and language
- Checks run and tools.
- Defects open: a list, or "none".
- hreflang pairs; numeral style chosen (Western or Arabic-Indic).

## Form and leads
- Fields: one line each with the reason for it.
- Hidden fields: names.
- Phone format accepted and stored.
- Spam controls used.
- Destination (CRM, WhatsApp, mailbox) and its owner (agent id,
  `client` or a named person with their role).
- Failure path: what happens when delivery fails.
- Thank-you state: what the visitor sees.
- Conversion event: the plan's event name and when it fires.

## Tracking
- Consent behaviour: what waits for the visitor's choice.
- Events: Markdown table, columns Event (the plan's name), Trigger,
  System that records it, Test method, Result.
- Server-side events and de-duplication IDs, or "Not applicable:".
- Container ID.
- Published version name.

## Experiment hooks
- Selectors, flags and exposure events built for an `experiment-plan`,
  or "Not applicable:" and why.

## Search basics
- Title: the text.
- Description: the text.
- Canonical and robots.
- Sitemap: in or out.
- Schema: types, or "Not applicable:".
- Social preview: image name and text (title, description).

## Restore point and rollback
- Restore point location.
- Restore point time (YYYY-MM-DD HH:MM).
- Rollback steps and time in minutes.

## Maintenance
- Owner of the domain, of hosting, of tags and analytics, and of the
  CRM: each `client` or their named person with role (an agent only on our
  own site),
  or "Not known:" and how it will be found.
- Renewal dates: domain and certificate (YYYY-MM-DD), or "Not known:".
- Hand-over notes: where they are and in which languages.
- Who looks after the site after delivery: the client or their host.

## Grade
- Depth (`LEDGER.md` 5bb): live 3D, film, or 3D made in advance; which one
  and why for this business. Every brand website carries one, whatever its
  level. Only policy, terms, booking, form and buying pages say "none".
- Level: weekend (the default) or agency-scale. Agency-scale only
  with real authored 3D files.
- Premium: yes or no. Yes needs the review loop below.
- Authored 3D: one line each, a stored file ending .glb or .gltf and
  what it is; none for a weekend grade, whose depth is then a film or a
  sequence made in advance.

## Review loop
- Rounds: one line each, numbered 1 to n: scroll films of the page
  (at least 2), reference films (at least 1), critique by the
  `quality-reviewer`, verdict fix or accept, fixes made, date
  (YYYY-MM-DD). Premium needs 3 or more rounds: every round but the
  last is fix, the last is accept.
- Lesson: one line per round (what failed, cause, what to change next
  build); read at the start of the next build for this client.
- Not premium: "Not applicable:" and why.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Risks, unfinished work, decisions open | agent id | YYYY-MM-DD or - |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `ppc-specialist` | point ads at the URL once released | YYYY-MM-DD |
| `seo-specialist` | check the search basics | YYYY-MM-DD |
| `cro-specialist` | start the planned test with the hooks | YYYY-MM-DD |
| `marketing-analyst` | confirm each event reaches its system | YYYY-MM-DD |
| `performance-lead` | read the build before the campaign | YYYY-MM-DD |
```

## Choosing

- **Use this template when a page is built and tracked for release**:
  one page, one build file, reviewed by the cro-specialist and the
  seo-specialist.
- **Does not fit**: a multi-page site hand-over; use
  [hand-over notes](../playbooks/handover-notes.md) with a QA report.
- **Fill or say why**: "Not known:" and how it will be found, or "Not
  applicable:" and why; never an empty field.
