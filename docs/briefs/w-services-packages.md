ROLE: WORKER

# w-services-packages: 12 and 24 pieces; letterhead and presentation

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
Branch: `claude/w-services-packages`, from `claude/w-org-23`.
Push only there, open no pull request, `[skip ci]` in each commit. No paid
call, no model run, no order run.

## The owner, 25 December 2026

- "Letterhead, presentation need to be added to service 2."
- "Social media packages will become 12 and 24 a month." (LEDGER 5dj)

## Do

1. Package 1: 12 a month (3 static, 3 carousel, 3 motion, 3 cinematic).
   Package 2: 24 (6 of each); its 12 videos split as the client chooses,
   6 and 6 by default. `org/packages.json` is the source; every place that
   says 16 or 30 pieces follows it: code, questions, gated Arabic and
   English lines, settled rulings, guides, costing, tests. A test fails
   when 16 or 30 returns as a package size. "The 30 most recent posts" of
   a study is another thing: leave it.
2. Prices stay 0, not set. Rebuild no price.
3. Letterhead and presentation become steps of the logo service: rows in
   `org/logo-package.json`, the order's kit, its hand-over checks, the
   client's words, the service name wherever its parts are listed
   (`org/service-chats.json`). `packages/business-kit` already makes both;
   use it, build nothing beside it. Letterhead: Word, print-ready PDF, in
   the client's languages. Presentation: PowerPoint, in the client's
   languages. Say what the client must give for each.
4. The maker of every new row is `logo-designer`. The business kit designer
   is no agent any more: that name comes back nowhere.
5. The company profile is not part of the service: the kit stops making
   and delivering it. Delete its code only where nothing else uses it; the
   presentation may use shared parts.
6. What is replaced is deleted, never kept beside the new.

## Done when

Tests written first and seen red; package 1 and 2 counted by a test from
the order form to the month plan; a built kit (sample data, no model)
holds the letterhead and the presentation and no profile, opened and
looked at by you as pictures; line check and typecheck pass; every red on
the base is named. Report: head, what changed, tests, what is not done.
Time limit: two hours.
