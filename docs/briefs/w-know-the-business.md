ROLE: WORKER

# Brief: every agent knows the business before any work

Branch `claude/w-know-the-business`, from the integration branch
`claude/keen-hawking-l3f8cw`. Report to the lead session
`session_013JoX2eddMELLGbc2YcgGe7` with `send_message`, and repeat
the report as your final message. Timebox: 150 minutes.

## Goal and done-when

`LEDGER.md` 4jz: before any client work, every agent writes a business
read; with none, it does no work. Today only six role packs link the
sector playbooks, and there is no technology or software sector file.
Done when:

1. `skills/industry-playbooks/know-the-business.md`: the business read.
   Fields: category (base and overlay, by
   `choosing-a-playbook.md`), what is sold, to whom (buyer and user),
   the revenue event and decision time, how the category's leaders
   present themselves (what a visitor expects to see), what the work
   must make true for this business, and what would look wrong for
   the category. Where each answer comes from (intake, client site,
   rival scan); a field not known is asked through the account
   manager, never guessed. The read is short (one screen) and is
   written once per client, then reused and updated. A worked example
   for two fixture clients from `docs/standards/fixture-clients.md`.
2. `skills/industry-playbooks/technology-and-software.md`: the missing
   sector file (B2B software, AI products and platforms sold to UAE
   businesses), with the same sections as the other sector files (read
   two first), sourced as the pack standard asks; router line in
   `skills/industry-playbooks/SKILL.md`.
3. Every role pack's `SKILL.md` (the role packs are those listed as
   roles in `org/packs.json` and `org/org.json`; shared packs are out)
   gains one operating principle near the top: no work for a client
   before its business read
   (`../industry-playbooks/know-the-business.md`); keep each file under
   its line cap by tightening, never by cutting a rule.
4. `skills/creative-director/frameworks/concept-routes.md`: routes start
   from the business read; a set fails if two routes differ only in
   finish (it says so already: link it); at least one route sits in the
   category's own world.
5. `tools/validate-pack.mjs` fails a role pack whose `SKILL.md` does not
   link `know-the-business.md`, with a test in its test file.
6. One eval file per pack is not needed: add one new file
   `evals/industry-playbooks/know-the-business.md` with five questions
   (a website redesign, an ad set, a logo, a film, a social month) whose
   expected answer starts from the business read.

## Scope

In: the files named above, every role pack `SKILL.md` (one principle
each), `tools/validate-pack.mjs` and its test. Out: every other file,
`site-v3/`, `packages/`.

## Decisions made

- UAE only (4fq). No compliance or certification claims. British
  spelling. No client names or figures beyond the fixture clients.
- Lines at most 80 characters, files under about 300 lines.
- `pnpm install --frozen-lockfile`, never `npm install`.

## Checks to run

`node tools/validate-pack.mjs skills/<id>` for every pack you touch
(loop over them), `node --test tools/*.test.mjs`,
`node tools/check-lines.mjs`, `npm run -s gen:check`.

## Report

Files changed (count of role packs edited), check results, anything a
line cap forced you to reword. Push to your branch only; open no pull
request.
