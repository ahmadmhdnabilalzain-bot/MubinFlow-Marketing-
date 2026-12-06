# S3 HK: no piece without a reason to watch it

ROLE: WORKER

Branch `claude/s3-hk`. Time limit 150 minutes. First push within 30
minutes, then after each item, with one progress line to the lead.
Open no pull request. Report to the lead (the session named in your
kickoff message).

Read first: `CLAUDE.md` (Worker, Everyone); `LEDGER.md` 4ab, 4ag,
4al, 4an, 4ao and `docs/direction/2026-12-06-owner-direction-36.md`;
`docs/standards/` (the pack standard); `org/artifacts.json`,
`org/product.json`; the packs `creative-director`,
`social-media-manager`, `copywriter`, `graphic-designer`,
`marketing-strategist` (SKILL, templates, checklists, examples;
closely `social-media-manager/frameworks/hooks.md`,
`ranking-signals.md`, `creative-director/frameworks/
idea-evaluation.md`, `checklists/signoff-review.md`);
`skills/document-shapes/`; the schemas of those documents in
`packages/contract`; `packages/viewer-frames` (its question list).

## The fault

The owner's rule: the agency does not make content that is merely
about the client's trade. Every piece gives its audience a reason
to stop, watch, share and comment, in the brand's identity; where
a client has no identity the agency makes one first and every
later piece follows it.

Today the knowledge of hooks is in the packs, but the sign-off
list makes safety and correctness "must pass" and the hook "should
pass". Nothing requires a piece to say why anyone would watch it,
and nothing requires a judge to test that.

## Decisions already made

1. **The case for attention is a required part** of the content
   calendar's slot, the creative brief, the video brief, the copy
   and the design or video deliverable, in schema, template, shape
   and example alike. In plain fields:
   - the hook, in full, as the viewer meets it (first line, first
     frame or first two seconds);
   - who stops for it and why: the tension, question, surprise,
     stake or use it opens, named, not described in general;
   - why they stay to the end, and what they take away;
   - the reason to share, save or comment, each stated or marked
     "none" with the reason (a piece need not chase all three);
   - where the idea came from: the finding in the signed research
     or competitor study it rests on, by reference, and what the
     named competitors already post that this is not;
   - which pattern from the packs it uses, and the brand asset
     that makes it this client's and no one else's.
   A field filled with a generality ("engaging content about our
   services") is a failure the reviewer names.
2. **Honest, never bait that lies.** The hook's promise is kept by
   the piece. No invented fact, figure, scarcity or testimonial;
   regulated wording stays as the rules have it. No promise of
   reach: nobody can promise a piece will trend, and no document
   may say so.
3. **Who judges.** The social media manager reviews the case as
   the platform expert; the creative director signs it and files
   the review decision with a verdict on each field. Both lists
   move these items to "must pass". A piece whose case fails goes
   back with the field that failed. The viewer is asked, of the
   finished file and without being told the intent: what is this
   about after two seconds, would the first frame stop a scroll and
   why, what is the one thing remembered; its answers are laid
   beside the stated case in the review.
4. **Several routes before one.** The creative brief carries at
   least three different ideas for a piece with their cases, and
   says why one was chosen. The pack already teaches concept
   routes; make it required.
5. **Identity first.** Check, and report, that for a client with
   no identity the brand guidelines (and the Arabic brand sheet)
   are made and signed before the first creative brief, and that
   every brief and piece is built from them. Where the order of
   work or the data does not ensure it, say exactly what must
   change (file and line) and change it if it lies in your files.
6. **Evals.** Add cases to the evals of the four packs: a piece
   that is correct, on brand and gives no reason to watch must be
   sent back.

## Scope

In: `skills/{creative-director,social-media-manager,copywriter,
graphic-designer,marketing-strategist}/**`, `skills/
document-shapes/**` for the documents named, their schemas in
`packages/contract` and the tests those break, `evals/**` for the
four packs, `packages/viewer-frames/**` (questions only),
`org/product.json` only for item 5, generated files of `npm run
gen`.

Out: `packages/engine`, `packages/marketing`, `packages/studio`,
`packages/pilot`, the proposal's schema, the strategist's and the
onboarding agent's templates where another unit adds fields (say
what you needed), `HANDOVER.md`, `LEDGER.md`.

## Checks

`pnpm install --frozen-lockfile`; `npm run gen`; each changed pack
with `node tools/validate-pack.mjs`; `npm run check` exits 0 before
every push (read the exit code, `echo "EXIT=$?"`, never through a
pipe). Before the final push merge
`origin/claude/zen-fermi-i987q2` and check again.

## Rules

Lines at most 80 characters; files under about 300 lines; British
spelling; made-up clients only. Public repository: no client
names, figures or secrets; notes on weaknesses go in your report.
No claim that output meets a bar or will perform.

## Report

Send to the lead with `send_message`, and repeat as your final
message: branch and commits; each document's new fields; each
list's new must-pass items; the viewer's questions; what you found
on identity first; the eval cases; every check with its exit code;
what you needed changed elsewhere; departures; risks.
