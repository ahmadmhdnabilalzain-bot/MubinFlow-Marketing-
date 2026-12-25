# Fix wave 2 after exam 2: shared packs

ROLE: WORKER briefs. Units G1 to G3 in this file own shared packs;
units B1 onward in `u-fix-e2r2-agents.md` own agent packs. A worker
does one unit. File sets do not overlap. Base branch:
`claude/adoring-franklin-htqrwx`. Push only to the branch named in
the session prompt. Open no pull request.

## Rules for every unit (shared and agent)

The eleven "Rules for every unit" in `docs/briefs/u-fix-e2.md` bind
every unit here, with these changes and additions:

1. Source numbers: only the range your unit names in this wave.
2. Time limit 150 minutes. Report to the lead session
   `session_01CnH9wt6XhAcUhHV3HNiWX3` with send_message, as rule 11
   there says.
3. Check what is already there. Before you add a fact, read what the
   pack says on the topic today and test each figure, code, field
   name and clause number against the primary source you open
   today. Correct every wrong or outdated one, in every file of your
   set that repeats it (grep for it). A wrong fact left beside a
   right one is the worst outcome.
4. Exact values, not descriptions. Write the number, the field or
   attribute name as spelled in the source, the error code with its
   text, the clause or article number, the default and the unit.
   Put them in a table near the top of the file the router names.
5. A method rule (an order of steps, a decision, a check) goes as a
   numbered check in the playbook or checklist the agent uses for
   that job, with a short worked case, reachable from the SKILL.md
   router in one step.
6. Where a vendor states something only in a dashboard or help page,
   that page is the primary source. Where two primary sources
   disagree, write both with dates and say which governs and why.

## G1: analytics data facts (measurement, google-data; S37000+)

- GA4 data import: kinds of import, file and row limits, storage
  quota per property, how imported fields are labelled and where
  they show in reports, upload frequency.
- GA4 purchase and refund de-duplication: what GA4 does with a
  repeated transaction ID within the de-duplication window, with a
  blank or missing ID, and which events are exempt (refunds); how
  the BigQuery export differs from reports.
- Campaign parameters: case sensitivity of `utm_*` values and how
  mixed case splits rows in reports; a normalisation rule.
- Attribution: current GA4 lookback windows per event kind, the
  settings and their defaults; key-event counting methods.
- GA4 BigQuery export: daily versus streaming, what streaming leaves
  out or fills late, the per-GB cost of streaming, event size and
  daily event limits for standard properties, fresh-daily.
- Search Console API: the `siteUrl` form for URL-prefix and domain
  properties, `sites.list` output, row and date limits per call, data
  only the API gives (and only the UI gives).
- Business Profile Performance API: metrics available, the date
  window and granularity, delay, and what the old insights fields
  map to.
- Files: `skills/measurement/**`, `skills/google-data/**`.

## G2: UAE rules for the agency (compliance; S37100+)

- E-invoicing after go-live: the administrative penalties for
  failing to issue, transmit or store an e-invoice or e-credit note,
  per invoice and per day, with the caps, the cabinet decision that
  sets them and its date; what the agency must do on a system
  outage.
- Central Bank rules for licensed financial institutions as clients:
  the steps an institution must take before a material change to a
  critical operation or an outsourcing arrangement (testing,
  recovery plan, parallel run, independent review, notice to the
  Central Bank, no-objection), with the regulation and article
  numbers; the board review interval for outsourcing policy, with
  the clause.
- Files: `skills/compliance/**`.

## G3: platform and listening facts (platform-specs, social-listening;
S37200+)

- Paid creator partnerships on Instagram and TikTok: one published
  post per creator, each with its own branded-content or partnership
  toggle, and what the brand can do with each post (boost, allow
  ads, codes).
- Story captions and alt text on Instagram: what is valid today.
- Frame rate: keep the native frame rate of the source unless the
  platform requires a change; each platform's accepted rates.
- AI-generated content labels on Meta, TikTok, YouTube, LinkedIn,
  Snapchat and X: when a label is required, when it is not, with
  yes and no examples for each (colour grade, AI voice, AI face,
  text added in post).
- LinkedIn Page admin roles: the current role list and what each
  can do.
- Meta Marketing API insights: which breakdowns can be combined,
  async report jobs (quota, polling, expiry), rate-limit headers.
- X API for listening: trends by place (place IDs, what counts as a
  trend, counts and age), keyword length and operators for alerts,
  whether reposts match search in the current index, current
  pricing, credits and free allowance; a method to replay a draft
  query against recent search before it goes live.
- Files: `skills/platform-specs/**`, `skills/social-listening/**`.
