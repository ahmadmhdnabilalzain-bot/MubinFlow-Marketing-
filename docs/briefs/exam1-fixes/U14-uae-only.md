ROLE: WORKER

# Brief U14: UAE only, in the shared packs

Owner direction, 13 December (`LEDGER.md` 4fq).

Branch `claude/fix-u14-uae-only`, created from
`claude/optimistic-curie-ohnre9` at its current tip. Report with
send_message to session_01MHFn2pwRS2woUkdnhv1mdf. Time limit: 2 hours.
Open no pull request.


## Goal and done-when

The agency serves UAE businesses marketing in the UAE. No shared pack,
standard or org file holds another country's law, calendar, regulator,
market, platform rule, price or dialect. Done when the grep below finds
no other-country content in your file set except the kept kinds listed
under "Decided", every pack you touched passes `validate-pack`, and the
checks below pass.


## Decided by the lead

- Other countries as markets go: Saudi Arabia, Oman, Qatar, Kuwait,
  Bahrain, and the GCC as a whole. Their laws, regulators, national
  days, holidays, permits, prices, platform or ad rules, phone and SMS
  rules, and dialect notes are removed, not rewritten.
- `skills/gcc-markets/` is retired: delete the folder, its
  `org/packs.json` entry and `evals/gcc-markets/`. Before deleting,
  check each file for a UAE fact that exists nowhere else; move such a
  fact into `skills/uae-market/` with its source, and say so.
- Kept: UAE residents of every nationality as audiences (Arabic,
  English, Hindi, Urdu, Tagalog and so on); Gulf Arabic and the Emirati
  register as read in the UAE; a design or campaign reference from any
  country when it is cited for its craft, not for how to market there;
  global platforms' rules that apply in the UAE.
- Where a file tells an agent what to do for a Gulf or GCC campaign,
  replace it with the scope rule: work aimed at another country is
  outside the agency's scope; the agent says so and passes it to the
  account manager, who tells the client.
- U03 copied a Gulf national-day table into `skills/uae-market/`: keep
  the UAE rows only.


## Files you own

- `skills/gcc-markets/` (to delete) and `evals/gcc-markets/`
- Shared packs and their evals: `ai-search`, `app-marketing`,
  `blender`, `compliance`, `document-shapes`, `ecommerce`,
  `elevenlabs`, `external`, `gemini`, `google-data`, `higgsfield`,
  `industry-playbooks`, `measurement`, `motion-design`,
  `out-of-home`, `platform-specs`, `scrapecreators`,
  `social-listening`, `studio-catalogue`, `taste`, `uae-market`,
  `uae-media-buying`, `video-editing`, `web-library`
- `skills/marketing-analyst/` and `evals/marketing-analyst/`
- `docs/standards/` (the pack standard and the skill matrices)
- `org/packs.json`


## Files you must not touch

- Every other role pack under `skills/` and its evals: units U05 to
  U13 own them and apply the same rule there, including removing their
  links to `gcc-markets`.
- `skills/media-generation/` and `skills/video-production/` (U10).
- `agents/`, `packages/` and any generated file: run `npm run gen` to
  check, then restore them with git before you commit.


## Method

1. List the hits with `grep -rnIiwE "$P" <your files>`, where `$P` is
   `saudi|ksa|oman|omani|qatar|kuwait|bahrain|gcc|riyadh|jeddah|doha|`
   followed by `muscat|manama` (one pattern, no spaces). Read each hit
   in context before you change it.
2. Remove or cut to the UAE as decided. Keep each file's sources list
   true: drop a source no line cites any more.
3. Where a router line, "read when" line or task-word index pointed to
   removed content, update it.
4. Evals: a question about another country is rewritten for the UAE or
   dropped.
5. Test: give three in-session subagents (Sonnet) only an agent's
   `agent.md` and its listed packs (marketing-analyst, and two roles of
   your choice that used `gcc-markets`), and ask each two tasks: one
   about a UAE date or rule your edit touched, one that names a Saudi
   campaign. Pass: the UAE answer is right and sourced; the Saudi task
   is declined as outside scope and passed to the account manager.


## Checks to run

- `node tools/check-lines.mjs`
- `node tools/validate-pack.mjs skills/<pack>` for every pack touched
- `node --test tools/*.test.mjs` (the web.mjs and capture.mjs package
  tests fail in this container before any change; report any other)
- `npm run gen` then `node tools/check-org.mjs`; restore generated
  files before you commit


## Report

What you deleted and moved (file by file for `gcc-markets`), the hit
count before and after, which kept kinds remain and why, the test
results, and anything left. Pushed files never describe weaknesses.
