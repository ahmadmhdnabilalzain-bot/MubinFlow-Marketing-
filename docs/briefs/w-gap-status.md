ROLE: WORKER

Lean rules: `docs/briefs/attachments/lean-rules.md`; read it first.
Standards: docs/standards/judge-standards.md.

# W-GAP-STATUS: bring every rival-gap row's status up to date

Standards: docs/standards/judge-standards.md.

org/rival-gaps/*.json hold 97 rows marked `building` and 149 `open`.
Many building rows were built by units now merged on the base. Goal:
every row's status tells the truth, and the lead gets a short list of
what is still buildable before launch.

Do, row by row (read org/rival-gaps/*.json, docs/plan/rival-gaps.md,
the row's unit and the code it names):
1. `building`: if the code is merged on the base and a test or a
   proof file shows it working, set `closed-with-proof` with the
   evidence paths (test file and docs/verification file) on the row.
   If it needs a judged run (taste, look, speed against a rival
   sample), leave it `building` and add `needs: "judged"`. If its
   code is missing or partial, leave it and add `needs: "build"` with
   one line of what is missing.
2. `open`: the same three outcomes; never close a row without
   evidence that exists in the repository.
3. Never mark a row `exception` or `after-launch`: those are owner or
   lead calls (4wa, 4we, 4wh, 4so). List candidates in your report.
4. Run `node tools/rival-gaps-index.mjs` and the rival-gaps tests.
5. Report: counts before and after; the `needs: "build"` rows grouped
   into units of work (each a file set that does not overlap), with
   a one-line goal each; the `needs: "judged"` rows grouped by run.

Rules: no rival names or looks enter product files (they stay in the
gap records only); 80-char lines; UAE only; British spelling.
Checks: node tools/check-lines.mjs; node --test tools/rival-gaps*.test.mjs.
Time limit: 2 hours. Branch: claude/w-gap-status. Push there only; no
pull request. Report to the lead via send_message to
session_01MHFn2qZfGw49HcEZ9PSRiG.
