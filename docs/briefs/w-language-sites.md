# Websites in the languages the client chose

ROLE: WORKER

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

Branch: `claude/w-language-asked` (yours already); push there only.

## Goal

A website order is made in the languages the client answered, one or
several, whichever they are (his words, 5bf: "language is always a
question asked to the client. whatever he decides will apply"). Nothing
adds a language he did not choose, and nothing drops one he did.

## Decided by the lead (your proposal of 02:40Z, accepted)

- Website text is held per language code. Old records with `english` and
  `arabic` still read.
- The copy seat writes the small fixed words of the page (menu, buttons,
  form errors, 404) for each chosen language, in the same call as the copy.
  Arabic keeps its gate and its rules (4wa: ungated Arabic is not shown as
  finished). Other languages are read by a second language call that did
  not write them; its faults go back to the writer.
- One language: no language switch on the page, no hidden second version.
  Several: a switch with exactly those, each with its own address,
  `lang`, `dir` and `hreflang`.
- Right to left follows the language, never a flag set by hand.
- Fonts: each chosen language must have a licensed font in our set that
  holds every letter used, checked in the built page. None: the order is
  refused at intake with a clear line, before payment.
- No answer: the order stops and asks (as for ads and social).
- mubinflow.ae keeps English and Arabic: its signed intake says so.

## Slices, each pushed alone with its own proof

1. An unanswered order stops; brief and scope follow the answer for en, ar
   or both.
2. The copy contract.
3. Build, render, right to left, and the ~55 site tools that read one or
   both. List them in the report, each changed or why not.
4. Any other language.

## Proof

One stored order rehearsal per case, no paid call: English only, Arabic
only, both, and one with a third language (Urdu, right to left). Built
pages opened in Chromium at 390 and 1440 wide; screenshots looked at by
you; no word of a language not chosen anywhere in the build.

## Report

What was done, what was not, the four proofs' paths. Only the tests that
name your files; the lead runs the rest.
