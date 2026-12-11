ROLE: WORKER

# Brief: code build, round 2 (CB4 to CB7)

Owner (`LEDGER.md` 4dg): every capability the agents rely on must
exist in our own code, not only as a skill text. Where a public tool
does the job and its licence does not allow use, we write our own
version from its documented behaviour, never copying its code. The
audits in `docs/assessment/code-coverage/` (`cc2*.md`, `cc3*.md`,
`cc4*.md`) rank what is missing; read the rows for your unit first.

## Rules for every unit

- Read the package you work in first and follow its style exactly:
  how modules are split, how inputs are checked (zod), how refusals
  are worded, how tests are written.
- Facts (limits, rules, dates, prices) come from current primary
  pages, cited in a comment at the top of the file with the date
  read. Where two pages disagree, take the stricter and say so.
- Tests only with stand-ins: no paid call, no live campaign, no post,
  no message to a real person, no key in any file.
- An index file you share with another unit: add export lines only;
  the lead joins the additions at merge.
- Lines at most 80 characters, files about 300 lines, functions about
  30. British spelling. No claim of compliance, certification or
  regulator acceptance: a check says "within the rules we hold", never
  "compliant".
- Checks: `pnpm install --frozen-lockfile`, then `npm run check` in
  full must pass. If you add a dependency, commit the lockfile change
  and say so.
- Out of scope for everyone: `packages/edit`, `packages/studio`,
  `packages/scene-kit`, `packages/media-gen`, and the `captions-*`
  files in `packages/delivery-profiles`; other units work there now.

## Units

- **CB4 Meta paid objectives.** `packages/connect-meta/src/ads-*.ts`
  and their tests. Today a build allows only awareness, traffic and
  engagement (`ads-plan.ts`). Add, from Meta's current Marketing API
  pages (outcome-based objectives): leads (instant forms, with the
  form's questions, privacy link and thank-you screen), sales (with
  the pixel or dataset and the conversion event), click-to-WhatsApp
  and click-to-Messenger, and app promotion (app id and store). Each
  objective gets the right optimisation goal, billing event,
  destination and the fields it needs checked before the call.
  Builds stay paused, as today; nothing goes live without the
  existing approval path. Done when every objective is covered by
  stand-in tests, including the refusals for missing fields.
- **CB5 Ad maths and tracking names.** New files
  `packages/engine/src/marketing/admath-*.ts` and `utm-*.ts` with
  tests, plus one tool entry where the engine's tools are listed.
  - Ad economics: break-even cost per result and ROAS from price,
    margin and close rate; budget to results forecast with a range;
    pacing (spend so far against the plan, by day); sample size and
    significance for a test (two proportions), with the minimum
    detectable effect; a plan checker that redoes a plan's sums and
    names each one that does not add up.
  - Tracking names: a UTM builder from campaign, placement and
    variant, a naming rule checker for campaigns and ads, and an
    event-name checker against a taxonomy we hold.
  - Done when every formula has tests against worked examples you
    compute by hand and show in the test.
- **CB6 Gulf calendar.** New files
  `packages/engine/src/marketing/gulf-calendar-*.ts` with tests, and
  the data they need. Public holidays and key dates for the UAE and
  Saudi Arabia first, then the other GCC countries: Eid al-Fitr, Eid
  al-Adha, Ramadan start and end, Islamic New Year, the Prophet's
  birthday, UAE National Day, Commemoration Day, Saudi Founding Day
  and National Day, and the working week of each country. Lunar dates
  are given as a window (expected date plus or minus a day) until the
  official announcement, with a field to record it. Date maths:
  working days between dates, the next working day, whether a date
  falls in Ramadan, posting hours in Ramadan. Use the Umm al-Qura
  calendar from a published table (cite it) for future years. Done
  when `content-calendar` and `project-plan` dates can be checked in
  code, with tests for each country and a year end.
- **CB7 Pre-send copy checker.** New files
  `packages/delivery-profiles/src/copy-*.ts` with tests, and new files
  `packages/engine/src/marketing/arabic-copy-*.ts` with tests (read
  `arabic-*.ts` there and reuse, never change them).
  - Character limits per platform and placement (primary text,
    headline, description, caption, bio, comment, ad and organic),
    from each platform's current pages, with the truncation point
    where the platform shows "more"; counting that is right for
    Arabic, emoji and combined characters; hashtag and mention counts
    (Instagram organic is now 5 hashtags).
  - Written Arabic checks on copy: numerals consistent in a piece
    (Arabic-Indic or Western, as the brief says), direction marks
    around Latin words and numbers so text reads right, punctuation
    in Arabic form, and the term list we already hold.
  - Done when a stand-in set of English and Arabic ad and post copy
    is checked with each fault named and its place given.

## Time, branch and report

- Time limit: 120 minutes.
- Branches: CB4 `claude/cb4-meta-objectives`, CB5 `claude/cb5-admath`,
  CB6 `claude/cb6-gulf-calendar`, CB7 `claude/cb7-copy-check`. Push
  only there; no pull request.
- Report to the lead with `send_message` to the session named in your
  first message: what you built, every file, test counts, the full
  check result, the sources read, and anything you could not do and
  why.
