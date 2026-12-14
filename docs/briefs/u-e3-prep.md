# Unit U-e3-prep: small follow-ups before exam 3

ROLE: WORKER

Lead: session `session_01VEtrwkfRYFBAjnz7SUR8Mg`; report there with
`send_message`. Base: `main`. Push only to the branch named in your
session prompt. Open no pull request. Start no sub-sessions. Time
limit 120 minutes. Sonnet.

## Goal and done-when

Close the four small follow-ups left from exam 2 (HANDOVER "START
HERE", section 6). Done when each item below is closed or reported
as not closable with the reason, and every check passes.

## Files in scope

- `skills/*/SKILL.md` (trims only, item 1).
- `skills/business-kit-designer/**` and its `evals/` folder (item 3).
- The pack file holding the media-wedge claim (item 2), found by
  `grep -rn -i "wedge" skills | grep -i unverified`.
- The operations packs: `skills/operations-manager/**`,
  `skills/project-manager/**` (item 4).
- Regenerated `agents/` files from `npm run -s gen:agents`.

Out of scope: `org/`, `protocol/`, every other pack, product code.

## Items

1. **Trim.** Every `SKILL.md` at 250 lines by `wc -l` goes to at
   most 249 (the tests count `split('\n')`). Cut a blank line or
   merge a line; never drop a rule or a route. `studio-catalogue`
   (356 lines) is out of this item: report whether a test exempts
   it.
2. **Media wedge.** One print-standard claim (the latest version of
   a media wedge) is marked unverified. Read the issuer's own page,
   state the current version with the date read, put the verbatim
   line in the pack's `sources.md`, and drop the unverified mark; if
   the issuer's page cannot be read, leave the mark and report why.
3. **Business kit.** The business-kit designer's pack lacks five
   email-client feature rows and the Gmail send-as API names. Find
   the pack's email-client support table; add the rows the pack's
   own source data (the support-data site it already cites) gives
   for the five features most used in an email signature that the
   table lacks, each with the date read. Add the Gmail API names
   for managing send-as addresses and signatures from Google's own
   reference (`users.settings.sendAs` and its methods), verbatim.
   Add one eval case that turns on each addition.
4. **Operations re-read.** Two dates and one governance rule in the
   operations packs need a primary-source re-read. Find them: lines
   marked unverified, "[check]", "re-read" or similar in
   `operations-manager` and `project-manager`. Re-read each at its
   primary source; correct the line or confirm it, with the
   verbatim line and date in `sources.md`.

Tools for reading pages: `node tools/web.mjs read <url>`; pages
that render only in a browser: `node tools/render-text.mjs <url>
--wait 4000`.

## Rules

- Every line at most 80 characters. British spelling. UAE only. No
  claim of compliance, certification or regulator acceptance.
- No client names, no exam content.
- Facts read at the source, dated; rules of thumb tagged
  `[judgment]`.

## Checks before every push

In a fresh container first `npm install --no-package-lock`. Then
`bash tools/lead-checks.sh`: line length ok, org ok, "ALL: 57
validated, 0 absent, 0 failed", "# fail 0" twice, "sources ok",
agent files up to date. Commit regenerated `agents/` files.

## Report

Branch and head commit; per item: closed or not, the files and
lines changed, each fact with its source URL, verbatim line and
date; the `lead-checks.sh` output.
