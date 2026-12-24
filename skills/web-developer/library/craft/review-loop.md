# The review loop: films, references, critique, fix

Verified: 2026-12-15

A premium page is not finished when it builds. It is finished when a
reviewer who did not make it has watched it scroll beside films of
studied sites, said what is weaker, and the weaker thing was fixed,
three times over. Read this before any page marked `premium`, and
whenever the build record asks for a `reviewLoop`.

## When it applies

- `grade.premium` is true: a brand or agency site that sells on feel,
  a 3D or "wow" ask ([premium brand sites](
  ../../frameworks/premium-brand-sites.md)). The loop is forced.
- `grade.premium` is false (form-heavy, catalogue, restrained): the `reviewLoop`
  field says "Not applicable:" and why. The usual every width of the list (320,
  390, 768, 1024, 1440, 1920 px and a phone held sideways) and the quality
  reviewer's pass still run.

## The tools

- `site_check` with `film: { references: [...] }`: after its checks it
  films your page at 1440x900 and 390x844 and each reference at
  1440x900, on the GPU studio. References are 0 to 3 public https
  addresses.
- Its answer holds `films`: one entry per film with `target` (page or
  reference), `address`, `width`, `gpu`, `renderer`, `ref` (the stored
  webm) and `frames` (jpeg stills). It also holds the check item
  `film-gpu`.
- `film-gpu` is PASS only when every film says gpu true. A FAIL names
  the renderer (SwiftShader, llvmpipe or none): the film was made by
  software drawing and shows jank that is not real, or hides what is.
  **A round whose `film-gpu` is FAIL does not count.** Fix the cause
  or report "no studio" and stop; never record that round.
- No studio configured: the answer has no films, a note saying so, and
  `film-gpu` FAIL. A premium page cannot be signed off without them.
  Say so in the report; do not write a critique of films that do not
  exist.

## Pick the references

Choose one to three sites from the [study set](study-set.md), by what
your page promises, not by fame:

- Same kind: an art-led page beside an art-led reference; a shader
  page beside the shader one; a 3D page beside a 3D one.
- Same grade: a "weekend" page is compared with weekend entries. An
  agency-scale reference is a direction to learn from, not a bar the
  page is failed against, unless the page claims agency-scale.
- Never the client's rival unless a signed dossier names it; a
  reference is a site we study for technique, and never copied.

Keep the same references for all rounds, so each round measures
progress against one yardstick.

## One round

1. **Build.** Fix what the last critique named, or make the first
   build, with the art ordered ([art ordering](art-ordering.md)).
2. **Film.** Run `site_check` with `film` and the references. Read
   `film-gpu`. If it is FAIL, repair or stop; the round is void.
3. **Hand over.** Give the quality reviewer the page's two films, the
   reference films and the stills, each by file reference, with the
   page's one-sentence idea and the grade you claim. Nothing else:
   not your opinion of the result.
4. **Receive the critique.** It arrives as the quality reviewer's
   review on the build record. The reviewer sets the page's films
   beside the references and writes: pace, density, art quality,
   motion smoothness, type, what to fix first, verdict `fix` or
   `accept`.
5. **Fix** the first item named, then the next, as far as the round
   allows; the round names at most the five highest-impact defects. A
   fix you disagree with is answered in writing in `fixes`, not
   skipped.
6. **Re-run the checks.** Build, type check, lint, tests, console and
   network, then film again. Compare the new stills with the previous
   round's own stills as well as the references: a fix that made
   another part worse shows here.
7. **Record** the round (below) and add one line to the lessons
   register (below), then start the next.

## How many rounds

- At least three, numbered 1 to n.
- Every round but the last has verdict `fix`; the last has `accept`.
  A reviewer's verdict is the reviewer's: never ask for `fix` to
  fill a round, and never change one. If a reviewer would accept
  before round three, the page is filmed and judged once more,
  and the earlier rounds keep the verdict they were given; tell the
  lead, because the record then cannot meet the premium rule.
- Stop the loop and report if two rounds in a row name the same first
  fix: the cause is upstream (idea, art or engine), not polish.
- A fix that touches art goes through [art ordering](
  art-ordering.md) again; a new picture is a new attempt.

## The record: `reviewLoop`

In the `landing-page-build` record, one entry per counted round:

```
round: 2
films: [<ref page 1440>, <ref page 390>]        at least 2
referenceFilms: [<ref reference 1440>, ...]     at least 1
critique: <the reviewer's prose, as received>
critiqueBy: quality-reviewer
verdict: fix | accept
fixes: <what you changed, in prose, mapped to the critique>
date: 2026-12-15
```

- `critiqueBy` is always `quality-reviewer`. A critique you wrote
  yourself is not a round.
- `films` are the stored refs from `site_check`, never a screenshot you
  took another way. `referenceFilms` are the reference refs.
- Rounds are numbered in order with no gaps. A voided round (film-gpu
  FAIL) is not numbered and not recorded.
- With `grade.premium` true: at least three rounds, every round but
  the last `fix`, the last `accept`. The record is checked by the
  host; a premium page without them cannot be signed off.

## Lessons register

One line per round in the build notes, kept with the client's build
file and read at the start of the next build for the same client:
what failed, its cause, and the pack rule or check it led to (or
"no rule yet" and who is told). A lesson names a cause, not a person.
Two rounds with the same cause means the pack needs a fix: tell the
lead. Paid waste has its own lesson line in the
[pre-handoff](../../checklists/pre-handoff.md) "Right first time".

## Failure it prevents

- A "premium" page nobody compared with anything.
- A critique of a film drawn by software that stuttered for reasons
  unrelated to the page.
- A loop of one round, or of rounds the maker wrote for themselves.
- A grade claim ("agency-scale") with no authored 3D behind it
  ([grading](study-set.md)).

## Phone version

Both page films are part of every round: the 390x844 film is judged as
hard as the desktop one. Reference films are desktop only, so the
phone critique is against the page's own idea and the
[phone recipes](layout-phone.md), not against a reference.
