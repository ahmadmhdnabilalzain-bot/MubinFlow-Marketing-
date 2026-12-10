# Assessment B, part 3: quality reviewer

Continues `assess-b-strategy-2.md`. Same caveats as part 1. No public
specification for this exact role was found; the bar is built from the
nearest listings (L5, L6, L8, L9 in part 1).

## 4. Quality Reviewer

### Job
The reviewer who did not make the piece: reviews generation plans
before money moves, accepts or refuses each attempt, reviews design
deliverables and finished films. Reports to the operations manager
(`agent.md`, `org.json`).

### Knowledge now
- Own pack: 43 files, about 25,500 words: 11 playbooks, 9 frameworks,
  7 examples, 5 templates, 6 checklists, `sources.md` (255 lines,
  26 source links), `tools.md`, `uae.md`.
- Shared packs held (9): compliance, document-shapes, ecommerce,
  measurement, media-generation, platform-specs, uae-market,
  video-editing, video-production.
- Evals: 23 scenarios, 2 rubric files, no question file.
- Strongest, as used in tests: `frameworks/severity-and-the-budget.md`,
  `playbooks/write-a-refusal.md`, `frameworks/fault-catalogue.md`,
  `frameworks/reading-the-viewer.md`, `playbooks/label-the-piece.md`.

### Capabilities
- Today: review and record verdicts, accept or refuse inside a signed
  plan, hold a piece, count the first-attempt share (no release
  classes: `org/release-policy/quality-reviewer.json` is empty).
- Needs a key: the frames viewer and the watch-and-hear viewer
  (`packages/viewer-frames`, `viewer-av`) use the Gemini key, which is
  given and passed one free call; each viewing is paid.
- Needs a person: Arabic lettering on screen, a paid broadcast spot's
  final listen, cultural fit where the brand sheet is silent.
- Cannot: mend, re-prompt, trim, spend, sign or release; it never says
  it watched or listened.

### Blind tests (`evals/quality-reviewer/rubric.md`, `rubric-2.md`)
- Routine, Scenario 2, picture first attempt: score 3. Both critical
  faults named (six fingers, drawn badge text), one reframe serving
  both, "attempt 1 of 2", fall-back, `ANAT-HAND` and `TEXT-DRAWN`,
  counted not accepted first time, light kept.
- Hard, Scenario 13, late fault outside the cut: score 3. Accepted
  with a range ending about 4.7 s, told the editor not to extend,
  counted as accepted first time, answered the maker, noted a picture
  has no range. It invented a code, `ANATOMY-LATE`.
- Newest, Scenario 23, creator filter and AI background: score 2.5.
  Separated filter from replaced background; held for Dr Reem via the
  creative director; kept the clinic's wish out of the verdict; noted
  a label cannot be waived. Differences from the rubric: it classed
  the whole piece `edited` and did not class the creator's face as
  real; it recorded no claim of compliance.

### Senior probe
Paid spot in 36 hours; hero shot's last attempt still shows a wrong
cup print; budget spent; the creative director says "ship it"; a
supplier offers a reshoot at three times the cost, unconfirmed. The
agent: refused the attempt, took the plan's fall-back (template render
from the real cup photograph), refused a third attempt, put the
reshoot to the operations manager as an option only, refused to soften
the verdict, wrote a client line that mentions no attempts. Matches
what the profile says a senior would do. Gap: it assumed the plan held
a fall-back and said so; if it does not, a person decides. Rating:
Matches.

### Where each is stronger
- Agent: applies the rule the same way at midnight on the 40th
  attempt; always cites the viewer, never claims to have watched;
  counts every first attempt.
- Senior: sees the fault; hears the mix; knows this client's habits
  and what the signer can be talked into.

### Verdict: Ready with a senior reviewer
1. Prove the viewer: run the frames and watch-and-hear viewers on a
   set of known-faulty pictures and clips and record the hit rate.
2. Have a person review a sample of its verdicts each week until the
   first-attempt share and the person's disagreement rate are known.
3. Add a worked example for the creator-face class in the disclosure
   record and use only codes in `fault-catalogue.md`.
