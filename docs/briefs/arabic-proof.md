ROLE: WORKER

# Brief: Arabic without a native reader (AR1 to AR3)

The owner has said there will be no native Arabic speaker
(`LEDGER.md` 4cx). Every route to "a native reader" or "a native
listener" is replaced by the attested-usage check below.

## The check (decided; write it as specified)

File: `skills/gulf-reader/frameworks/attested-usage.md`.

1. Two blind reads. The gulf-reader reads; Gemini (the current Pro
   model, through the Gemini relay; path
   `<relay base>/generativelanguage.googleapis.com/v1beta/...`, no key
   header) reads the same text as an Emirati and a Saudi reader. Neither
   sees the other's answer first.
2. Back-translation by Gemini into English; meaning must match the
   brief line by line.
3. Attestation: every dialect word, idiom, slogan, pun and call to
   action is found in real Gulf use, in two dated public sources
   (Gulf government sites, Gulf newspapers, Gulf brands' own posts,
   the captions in `docs/benchmarks/raw/*/data.json`). Record the
   link and date. A phrase found nowhere is replaced by one that is.
4. Disagreement: when the two reads differ and attestation does not
   settle it, the plainer Modern Standard line wins. Dialect only
   where attested.
5. Voice: Gemini transcribes the generated audio; the transcript must
   match the script word for word; Gemini rates the accent for the
   named country and flags mispronounced names and numbers.
6. Record: a sheet per piece (`templates/attested-usage-sheet.md`).
7. Never tell a client a native speaker checked the work.

## Units

- **AR1 (the check and its first use).** Write the framework, the
  sheet template, a router line in `skills/gulf-reader/SKILL.md`, and
  5 eval items in `evals/gulf-reader/scenarios-ar.md` and
  `rubric-ar.md`. Then run the check on the Arabic added by FX1 and
  GR2 and not yet checked (`git log` on these files shows it):
  `skills/copywriter/checklists/arabic-calques-and-surfaces.md`,
  `skills/arabic-editor/checklists/place-names-gender-numbers.md`,
  `skills/community-manager/playbooks/write-reply-sets-and-holding-line.md`,
  `skills/creative-director/frameworks/ownable-idea-and-hero-story.md`,
  and `skills/gulf-reader/`. Fix what fails in those files. Results in
  `docs/assessment/arabic-proof/first-run.md`. Gemini cap USD 2.
  File set: the files named here and `skills/gulf-reader/**`,
  `evals/gulf-reader/**`, `docs/assessment/arabic-proof/**`.
- **AR2 (packs a to h).** In `skills/` folders whose names start a to
  h, except `skills/gulf-reader/` and the AR1 files, replace every
  route to a native reader, speaker or listener with the check: "the
  gulf-reader's attested-usage check
  (`../gulf-reader/frameworks/attested-usage.md`)" (fix the relative
  path). Keep the step's meaning; delete "wait for a native reader".
- **AR3 (packs i to z, evals, live docs).** The same in `skills/`
  folders i to z, in `evals/` (not `evals/gulf-reader/`), and in
  `docs/benchmarks/standard.md`, `capability-gaps.md`,
  `capability-gaps-2.md` and `docs/assessment/bars/`.

Records are not rewritten: leave `docs/assessment/` (except bars),
`docs/research/`, `docs/briefs/` and old answers as they are.

## Checks and limits

`node tools/check-lines.mjs`, `node tools/check-org.mjs`,
`node tools/validate-pack.mjs --all`, `npm run -s gen:check` (run
`npm run gen` if packs routed by agent files change). British spelling;
lines at most 80 characters; no claim of compliance or certification.
Branch in your kickoff message; push only there; no pull request.
45 minutes. Report to session `session_013JoX2f6CmJZ8tHqNeYqcwr` with
send_message.
