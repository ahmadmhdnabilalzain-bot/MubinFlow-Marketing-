ROLE: WORKER

# Brief: senior audit, words

Branch `claude/w-senior-audit-words`, from `claude/keen-hawking-l3f8cw`.
Report to the lead session `session_013JoX2eddMELLGbc2YcgGe7` with
`send_message`, and repeat the report as your final message.
Timebox: 3 hours. No paid calls.

Roles: copywriter, arabic-editor, gulf-reader.

Website focus: web copy that converts (headlines, value lines, product
cards, calls to action, microcopy, SEO-aware copy); Modern Standard
Arabic web writing (register for business readers, terms for software
and insurance, numerals, punctuation, typography and line length on a
phone, RTL); the gulf-reader's cultural read of a UAE business page
(separate from its dialect work, which stays for social media).

## Goal (LEDGER 4ke)

The owner wants every agent on a website order to be a senior in its
position, with its knowledge and logic linked so it is used. For each
role below: audit its pack for website work against a senior bar,
fill the gaps from sources you read today, and link it.

## Done when, per role

1. **Audit.** Read `agents/<role>/agent.md`, `skills/<role>/SKILL.md`
   and its router, and the files it routes to for website work. Write
   the senior bar for this role on a website order: the ten to fifteen
   things a senior in this job knows and does (for a UAE business site
   in English and Arabic), and mark each as covered (file and line),
   thin, or missing. Check every router line resolves and every file
   a website task needs is reachable from `SKILL.md`.
2. **Fill.** For each thin or missing item, add or extend a framework
   or playbook in that role's pack, written from sources you read
   today: official docs, standards bodies, well-regarded practitioner
   writing, and GitHub repositories with a clear licence (vet each:
   licence, activity, what it actually holds; use ideas, never copy
   text). Cite each in the role's `sources.md` with new S-numbers that
   clash with none in that file (check the highest first). Add eval
   questions for what you add in `evals/<role>/`, in the format there.
3. **Link.** One router line in each role's `SKILL.md` to
   `../industry-playbooks/website-order.md` (written by another worker
   at the same time; link it anyway) and lines for what you added.
   Keep `SKILL.md` within its limit (reword, do not cut rules).
4. Write `docs/reviews/senior-audit-<group>.md`: per role, the bar,
   covered/thin/missing before, what you added, what is still thin.

## Decisions made

- Website Arabic is Modern Standard Arabic, as written in an Arabic
  newspaper: no dialect, no accent (LEDGER 4ke). Dialect is for each
  client's social media content, decided per client.
- UAE only: no other country's law, calendar, regulator or market. No
  claim of compliance, certification or regulator acceptance. British
  spelling. Repo is public: no client names or figures. Lines at most
  80 characters, files under about 300 lines.

## Checks to run

`node tools/validate-pack.mjs skills/<role>` for each role,
`node tools/check-lines.mjs`, `node --test tools/*.test.mjs`,
`npm run -s gen:check` (run `npm run gen` if it says so).

## Report

Per role: the gaps found and what you added, in three lines; files;
checks with results. Push to your branch only; open no pull request.

## Scope

In: `skills/<role>/` and `evals/<role>/` for the roles above, and
the one audit file. Out: every other pack, `org/`, `site-v3/`,
`packages/`, `skills/creative-director/`.
