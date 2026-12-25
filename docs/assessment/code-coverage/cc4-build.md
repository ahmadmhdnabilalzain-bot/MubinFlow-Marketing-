# Code coverage, unit CC4: ranked build list

Read with `cc4.md`, `cc4-more.md` and `cc4-shared.md`. Size: small (a
day), medium (a week), large (more). "Fails first" names the deliverable
that is wrong or empty without the item. Packages are existing ones.

## Ranked list

1. **Gulf calendar data and date maths.** Fixed and moving dates (Eid,
   Ramadan, National Day, Saudi days), working week, Ramadan hours, with
   a window for moon dates. One table, one function set, read by project
   plan, content calendar, trend watch and uae-market. Package:
   `engine` (pure), data in `contract`. Large. Fails first: the
   `content-calendar` and `project-plan` dates, then `trend-watch`
   moments. Built once; it serves four packs (uae-market, gcc-markets,
   project-manager, social-media-manager).
2. **Agency metrics engine.** Compute from the audit log, task log and
   cost records: lead time, cycle time, throughput, WIP, utilisation,
   load, first-attempt share, margin and revenue. Replace typed numbers
   in `ops-review` and `agency-scorecard` with computed ones. Package:
   `engine` (functions) and `marketing` services (readers). Large.
   Fails first: `ops-review`, then `agency-scorecard`. Same arithmetic
   serves operations-manager, managing-director and quality-reviewer.
3. **Schedule engine for the project plan.** Schedule back from a date,
   critical path, dependencies, float, load levelling under a cap,
   slip forecast for the status report. Package: `engine`. Medium.
   Fails first: `project-plan`, `status-report`.
4. **Compliance pre-flight beyond the flags.** Topic gates run by code:
   claims and comparative claims, price and dated offers, endorsement
   and disclosure, consent and opt-in, permit chain and expiry,
   licence record per asset, platform ad policy. Package: `engine`
   (rules), `contract` (records for permits and licences). Large.
   Fails first: any paid ad or creator post for a regulated sector.
5. **Rights and permit records.** One record for a creator permit
   (UAE and Saudi), a stock, music or font licence, an AI tool's terms,
   with start, end, and a check before use. Package: `contract`,
   `engine`. Medium. Fails first: paid creator posts, music on video.
   Merge with item 4's permit chain.
6. **Rate card, package and discount calculator, with margin floor.**
   Price from cost sheet, floor at the margin target, discount and
   results-linked fee, margin check on a `proposal`, change order at the
   rate card. Package: `engine`, uses `records-price`. Medium. Fails
   first: `proposal`, `change-order`.
7. **Trend scan and rate.** A public-source scan of tags, sounds and
   news in the Gulf, the rate-of-rise calculation with counts and span,
   the two-source rule, and the sensitivity screen with its red gates.
   Package: `public-provider` (sources), `engine` (rate, screen). Large.
   Fails first: `trend-watch` is wholly typed by the agent today.
8. **Account health and escalation thresholds.** Health score from
   response times, approvals, overdue items and sentiment flags; the
   thresholds of the escalation playbook raise an `escalate` on their
   own. Package: `engine`, `marketing` services. Medium. Fails first:
   `account-plan`, `escalation`.
9. **Gulf Arabic lexicon check.** A list of Gulf and Saudi usage by
   country with attested sources, for the Arabic check and the
   gulf-reader (the six-market test, the attested-usage check, religious
   and royal terms list). Package: `engine` (arabic), data in
   `contract`. Medium. Fails first: Arabic copy for Saudi and wider Gulf.
10. **Intake safeguards.** Scan intake notes for a password or key, as
    cards are screened now; compute cost per result against the stated
    goal and budget at intake. Package: `marketing` services (intake),
    `engine`. Small. Fails first: `client-brief` quality, a password in a
    note.

## Smaller items (not in the top ten)

- Findings shape for the gulf-reader: level, reader, reason, fix with
  gloss. `contract`. Small.
- Reviewer sampling in bulk and the first-attempt share report.
  `marketing` services over the attempts store. Small.
- Strategy: KPI tree to revenue arithmetic check; share-of-search
  source; ad-library reader (needs a provider and a decision on terms).
  `engine`, `public-provider`. Medium each.
- Invoice chase ladder for agency invoices (moot while clients pay by
  card up front; build only if invoiced clients are taken). Small.
- Security-questionnaire answer library from stored facts. Medium.
- Task digest and alert for the project manager, on `watch`. Small.
- Tool and subscription register with owner and second admin. Small.
- Playbook choice from sector at set-up, and a sector benchmark table.
  `field-library`, `contract`. Medium.

## Shared across packs (build once)

- Calendar (item 1): uae-market, gcc-markets, project-manager,
  social-media-manager, account-manager (client dates), content planning (CC2).
- Rights and permits (items 4 and 5): compliance, gcc-markets (Saudi
  creator licence), social-media-manager (sound clearance), and the social
  and production packs in CC1 and CC2.
- Metrics engine (item 2): operations-manager, managing-director,
  quality-reviewer, project-manager.
- Arabic lexicon (item 9): gulf-reader, gcc-markets (Saudi against
  Gulf), and the arabic-editor in CC2.

## What is not worth building

Judgement by nature: positioning, pitching, coaching, hiring decisions,
choosing a concept, the live room, a launch line's final listen. The
product routes these to a person and should keep doing so.
