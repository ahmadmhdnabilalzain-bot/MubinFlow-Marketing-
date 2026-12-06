# Brief: `measurement` (shared pack)

Used by the analyst, performance lead, PPC, SEO, CRO, CRM and social
agents, the strategist and the web developer.
Branch: `claude/kb-measurement`.
Build to `docs/standards/knowledge-pack.md` (section 4 for a shared
pack). Minimums are in `org/packs.json`.

## Why it exists

Seventeen agents must mean the same thing by every number. This pack
is the single definition of each KPI, of how conversions are tracked
and named, and of how a test is judged. Role packs link here and keep
only their own procedures.

## Topic files (a floor, not a ceiling)

1. The KPI dictionary: every metric with its formula, what it does and
   does not tell you, and the usual way it is misread. Cover reach and
   attention, engagement (each variant of engagement rate), traffic,
   conversion, cost, revenue and retention metrics.
2. Metrics by funnel stage, and which are leading or lagging.
3. Unit economics: acquisition cost, lifetime value, payback,
   contribution margin, break-even return on ad spend and cost per
   acquisition, blended efficiency. Worked with numbers.
4. The UTM convention: allowed values, casing, examples for every
   channel, and what breaks reports.
5. Naming conventions for campaigns, ad sets, ads, creative files and
   emails.
6. The event taxonomy: recommended events and parameters for lead
   generation and for e-commerce; what counts as a conversion.
7. The tracking stack: tag manager, analytics, each ad pixel with its
   server-side counterpart and event de-duplication, enhanced
   conversions, consent mode, server-side tagging, offline conversion
   import, call and chat tracking.
8. Attribution: models, windows, what each platform claims against
   what analytics shows, and the limits of all of them.
9. Incrementality: holdouts, geography tests, platform lift studies;
   when a small advertiser can and cannot use them.
10. Test statistics: sample size, minimum detectable effect, power,
    significance, peeking, multiple comparisons, sample-ratio mismatch.
    Worked examples with the arithmetic shown.
11. Using outside benchmarks safely: what a benchmark is good for, how
    to cite one, why a client's own baseline wins.
12. A data-quality checklist to run before trusting any report.
13. Measurement under consent and privacy limits.
14. Reporting cadence: what is looked at daily, weekly, monthly,
    quarterly, and by whom.

## Sourcing notes

- Platform definitions (what counts as an impression, a view, an
  engagement) come from each platform's own documentation and differ
  between platforms: state each.
- Statistics come from a standard text or a recognised reference, not a
  testing-tool vendor's blog.
- Formulas are stated once here. Other packs link to this pack's entry
  file.

## Reference material (coverage ideas only)

Installed skills: `marketing:performance-report`,
`social-media-skills:goals-and-kpis`, `evermuse:north-star-metric`,
`data:statistical-analysis`.
Repository (clone outside this repo, read only, run nothing):
`https://github.com/coreyhaines31/marketingskills` (MIT), skills
`analytics`, `attribution`, `conversion-tracking`.

## Traps

- "Engagement rate" has several incompatible definitions: name each
  and say which the agency reports by default.
- Server-side and browser events de-duplicate on the event name plus
  the event id: verify the current rule on the platform's page and
  describe the test.
- The questions file includes calculations with the expected numbers.
