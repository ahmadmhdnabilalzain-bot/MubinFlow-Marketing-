ROLE: WORKER

# Brief: depth review, first wave (units D1 to D6; 4gt, 4gw, 4gx)

Your kickoff message names your unit. Lead:
`session_01CnH9wt6XhAcUhHV3HNiWX3`. Branch `claude/u-depth-<d..>`
from `origin/claude/adoring-franklin-htqrwx`. Time limit 180 minutes.

Follow `docs/briefs/u-fill-m3.md` sections "Rules", "Scope",
"Checks" and "Report" word for word, and the notes and lessons in
`docs/briefs/u-fill-5.md` and `docs/briefs/u-fill-6.md` (UAE only,
"## Choosing", the 250-line cap, landed tests that check only your
own work, sources appended in your own range, no
`package-lock.json`, no `npm run gen`).

## Why

The craft maps now mark nearly every topic held. Held means a file
teaches it, not that it meets the bar. The owner's bar (LEDGER 4gt):
no single human does the job better. A file meets it when it holds,
for what the agency uses: every setting from the vendor's own
reference, read today and dated; the advanced methods the best
specialists use, with sources; the failure modes and traps; a
decision rule for each choice; and a "## Choosing" section that
picks by the brief, not by habit (4gx).

## Work

1. List every method file and playbook in your packs (root,
   `frameworks/`, `playbooks/`, every `library/` group). For each,
   score 0 to 3 against the bar above and write the score table to
   `docs/assessment/depth/<pack>.md` (one line per file: path, score,
   what is missing in at most 12 words).
2. Deepen the files that score 0 or 1, weakest and most used first,
   until your time runs short: add the missing settings, methods,
   traps, decision rules and Choosing sections, from sources read
   today. Rewrite in place; do not add a parallel file on the same
   topic. Re-score each file you change.
3. Add evals for what you add: at least 3 questions per deepened
   file, half of them expert, a third of them selection, in
   `evals/<pack>/<unit>-questions.md`.
4. Report each file deepened, its score before and after, and the
   files still at 0 or 1.

## Units

- D1 (S12000+): social-media-manager and community-manager.
- D2 (S12100+): crm-email-specialist, account-manager and
  client-onboarding.
- D3 (S12200+): seo-specialist and ai-search.
- D4 (S12300+): web-developer (creative web at the top, 4gv: 3D,
  configurators, no templates, fast on UAE networks; Motion and
  Lenis, never GSAP, 4dx).
- D5 (S12400+): marketing-analyst and copywriter.
- D6 (S12500+): design-foundations and motion-design, against 4gw:
  motion kinds (50 or more, each with when to use, timing, easing,
  reduced motion and a near alternative), UI and UX, spacing scales,
  widths and dimensions, free commercial fonts (licence read today,
  Arabic and Latin, where each fits), and how each looks on a phone.
  Count the motion kinds already held before adding any.

## Rules special to this wave

- You do not own the craft maps in this wave; leave them alone.
- Never thin a file to make it shorter; files may pass 300 lines only
  by splitting into a linked second file in the same folder.

## Time and reading (added by the lead after the first reports)

- Use the time. Work until 150 minutes from your start or until no
  file in your packs is at 0 or 1, whichever comes first. A report
  after a few files is not done. Push after every 5 files.
- Pages that render only in a browser (Meta, Instagram, TikTok,
  Material and many vendor help centres):
  `node tools/render-text.mjs <url> [--wait ms]` prints their text.
- Score by reading the file, not by a structure count.
