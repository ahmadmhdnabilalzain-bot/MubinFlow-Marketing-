# AtlasCloudAI/awesome-seedance-2.5-prompts-skills

Read: 2026-12-11, by unit RP1. Source: the repository on GitHub (README,
licence, the two skills with their reference files, the generator
script as text, the prompt data). No script was run, no package
installed, no key used.

Note (2026-12-24): we make film only with Muse Video 2 or Happy Wan, and
some pack files named below are gone. Check the pack before acting.

## What it is

A list of about 150 Seedance 2.5 prompts (the data file holds 1,147
records) with preview clips, plus two
installable agent skills. One skill ("Seedance 2.5 Skill") plans,
writes and reviews Seedance prompts and can submit jobs. The other
("Universal Video Prompt Skill") writes one model-neutral spec and
compiles it to whichever video model is callable.

## Who made it

AtlasCloudAI, an organisation account. Atlas Cloud sells model access
by API, and the repository is also its marketing page: the README
links to its prompt hub and its execution skill, and the generator
script defaults to its own API route.

## Numbers

- Stars: 286 (read 2026-12-11). Forks: 28. Created: 2026-06-15.
- Last commit: 2026-12-10 (new prompts from X).
- Licence: CC BY 4.0, stated for the whole repository. GitHub shows it
  as "Other" because the licence file is a short pointer, not the legal
  text. There is no separate code licence.

## Licence: what we may reuse

- The licence section names CC BY 4.0 once, for the whole repository;
  the scripts have no licence of their own. CC BY 4.0 is not a software
  licence: it has no patent grant and is not meant for code.
- Verdict on reuse: **ideas only**. We write our own words and our own
  code. Prompts in the data file belong to their posters (the README
  says they are shared for learning and asks for takedown requests).

## What it does well

- **Honest about announced against callable.** `capabilities.md` keeps
  two questions apart: what the maker announced, and what a provider's
  API accepts today. It lists reference limits by model (2.0: up to 9
  images, 3 videos, 3 audio; 2.5: up to 30 images, 10 videos, 10 audio,
  about 50 materials in all) and says some headline features are
  platform features, not API parameters.
- **Measured model profiles.** Each profile row says how it was
  verified (generation, provider docs, A/B), has a "last verified" date,
  and treats "unknown" as a valid value.
- **Locks that cannot be set.** It lists tasks where the system derives
  a value: editing inherits the source's ratio and length; a first
  frame sets the ratio.
- **Troubleshooting by symptom, cause, fix**, short and specific.

## The method or prompt pattern it teaches

1. Sort every line by what it governs: global, locks, or time. A global
   rule buried in beat 1 stops applying by beat 4.
2. Judge every line for whether it can be checked on the output. Rewrite
   "keep it consistent" as the visible end state of each stage, a mood
   word as two to four observable cues, "make it fast" as a time budget.
3. Stages with one primary change each and a visible end state; a
   "continue from" line at the start of each stage.
4. Time granularity is chosen first: none for a single shot, stages with
   end states by default, per-second only under a hard external
   constraint (music, lip sync, a fixed beat).
5. Bind each reference on its own line (what it controls, what not to
   take); never "images 1 to 4 define four characters".
6. State an output count when several images show one object, so one
   object does not appear twice.
7. Put the two or three costliest locks again at the very end.
8. Review in a fixed order and stop at the first failure: identity,
   locks, stage end states, composition, motion, seam, audio.
9. Compile the spec per model with a profile that records measured
   behaviour (for example: requested beats landed about two seconds
   late over a 15 s piece while the order held).

## New against our pack

Compared with `prompt-method*.md`, `film-prompt-anatomy.md`,
`reference-roles.md`, `makers-video*.md` and `docs/benchmarks/makers/`:

- Our six layers already hold intent, beats, spec, grammar, dialect and
  check, and rule 2.6 already asks for an end state. No gap there.
- **New:** the verifiability test as a line-by-line rule, with the
  rewrite table above. Our rules say "parts, not adjectives" but have no
  check that a line can be seen on the output.
- **New:** scope sorting (global, locks, time) as a placement rule. Our
  rule 4.1 orders clauses; it does not say where a global rule lives.
- **New:** granularity chosen before writing beats, with the three
  levels. `film-prompt-anatomy.md` has the word; the choice rule is new.
- **New:** a measured timing offset (about two seconds late on a 15 s
  Seedance 2.0 run, order kept). Single run, their own; test before use.
- **New:** one binding line per subject, and "belongs only to" for
  props. Close to our reference-role template; the per-subject rule and
  the output-count line are the additions.
- **New:** a list of values the system locks (editing, first frame,
  extension). Check against our Seedance facts file before adopting.
- **New:** unknown as a valid value in a model profile, with a "how
  verified" column and a date. Our maker files carry dates; the "how
  verified" column is the addition.
- Audio marks: it uses brackets for music, angle marks for effects,
  curly braces for dialogue and corner marks for captions. We have no
  source from the maker for this, so **do not adopt**; mark "not found".

## What is wrong or unproven

- Seedance 2.5 is described as "expected to launch in August 2026" in a
  README stamped 2026-12-10, and the skill treats 2.0 as the callable
  default. That is stale against our own notes; treat its launch claims
  as dated.
- The Seedance 2.0 measurements are from the author's own runs; no
  run logs or counts of runs were found in the repository.
- The generator script is a vendor lock: routes, defaults and the
  credential names all point at one provider. Useful only as a
  description of a job loop (submit, poll, fetch).
- The skills depend on a third install from the same vendor; the skill
  says to help the user install it when missing. A skill that tells an
  agent to install more from its own vendor is a risk in an agent
  pipeline; we would never wire that in.
- No Arabic, no Gulf setting, no brand-safety rule anywhere.
- The prompt data (1,147 records, 50 with preview video) keeps author,
  source platform and source link, but the README states a preview is
  one observed output and nothing is re-run, unlike the LearnPrompt
  list.

## Verdict: adapt

- **Adapt** the verifiability test and the scope sort into
  `prompt-method-2.md` (grammar) as two rules, in our words, with our
  rows as evidence once tested.
- **Adapt** the granularity choice into `film-prompt-anatomy.md`.
- **Adapt** the "how verified" column into the maker files' fact tables
  under `docs/benchmarks/makers/`.
- **Adapt** the symptom, cause, fix layout for the Seedance rows in
  `fault-causes-film.md`.
- **Skip** the generator, the vendor route, the audio marks and the
  prompt list.
