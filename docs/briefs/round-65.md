ROLE: WORKER

# Round 65: build each pack to the stretch bar (LEDGER 4ex, 4ey)

Round 61 gave every agent five stretch scenarios held to the top
tier of its trade (`evals/<agent>/scenarios-stretch.md` and
`rubric-stretch.md`). A desk check found what each pack lacks. Your
prompt names your agent and lists its gaps with the file each belongs
in. This round writes that knowledge, so the pack can earn a 3.

## What to do

1. Read CLAUDE.md, the pack's SKILL.md and the files your gaps name,
   then the stretch scenarios and rubric. Read the rubric's level 3
   and "Held to:" lines: they are the target.
2. For each gap, write the method, numbers, wording and worked
   arithmetic a senior at the top of the trade would use. Study
   current primary sources (the platform's or standard body's own
   pages, the regulator's own text, the maker's documentation); list
   each in the pack's sources file with its address and the date
   read (LEDGER 4et, 4dd). Never copy a source's text; teach it.
3. Prefer adding to the file the gap names. A new file is linked
   from the SKILL.md router in the same commit. Each new playbook
   gets one worked example in `examples/` with an invented client.
4. Re-read the five scenarios against the pack as it now stands and
   score each on the rubric, strictly. Report the scores. Do not
   push the answers.

## Limits

- Write only under `skills/<your agent>/`. You may also fix, in your
  own `evals/<agent>/rubric-stretch.md`, a level-3 list longer than
  14 items or an item over 300 characters, without changing its
  meaning. Nothing else in `evals/`.
- Resolution: every piece is made at the best upload size of the
  network it goes to; 4K only on a written client request for a
  network that keeps it, in practice YouTube (LEDGER 4dc). Cinema
  numbers are taught for the cinema job only.
- No people in the loop: write "checked by automated readers", never
  that a person checked (LEDGER 4er). The client's authorised user
  releases (LEDGER 4a). No claim of compliance, certification or
  regulator acceptance. Arabic lettering is "drawn letterforms in the
  manner of", never a named calligrapher's hand.
- Weaknesses and gap lists stay out of pushed files: write the
  knowledge, not a note that it was missing.
- Lines at most 80, files about 300 (split a long file and link the
  parts), British spelling. Invented clients only.
- No paid call. Read web pages at 1 request a second, obey robots,
  no forms or logins, and never read Behance, Envato, DesignRush,
  Magnific, Dribbble search or Instagram.

## Checks, branch, report

- `pnpm install --frozen-lockfile`, then
  `node tools/validate-pack.mjs skills/<agent>`,
  `node tools/check-lines.mjs`, `node --test tools/*.test.mjs`.
- Base `claude/r65-base`; push only to `claude/r65-<agent>`; no pull
  request. Time limit 3 hours.
- Report with send_message to session_013JoX2f6CmJZ8tHqNeYqcwr: files
  added and changed, sources read, the new strict score for S1 to S5,
  and any gap you could not close with the reason.
