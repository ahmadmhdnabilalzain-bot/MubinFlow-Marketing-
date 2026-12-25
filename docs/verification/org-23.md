# Organisation of 23: the walk of the five taking agents

Run on 25 December 2026, unpaid: the real tool host and store in memory,
the scripted runner stand-in in place of a model, and frozen test prices.
No model was called, so this proves the roads, not the quality of work.

Command, from `packages/marketing`:
`ORG23_WALK=<file> npx vitest run org-23-walk` (5 passed)

A grade pass has no reviewer or signer on its row: it stays a draft handed
on, and its maker is refused a review of it.

```text
## film-editor: grade-pass
  packs held: colour-grading, sound-design, compositing
  start by film-editor: artifact_submit -> ok
  its own review -> move-refused: A draft document cannot be reviewed.
  end: draft, reviews by none, signed by none
## social-media-manager: community-rules
  packs held: community, trends
  start by social-media-manager: artifact_submit -> ok
  its own review -> move-refused: social-media-manager does not review this
      document.
  review by arabic-editor: review_record -> ok
  sign-off by account-manager: signoff_decide -> ok
  end: signed-off, reviews by arabic-editor, signed by account-manager
## project-manager: cost-model
  packs held: costing
  start by project-manager: artifact_submit -> ok
  its own review -> move-refused: project-manager does not review this
      document.
  review by operations-manager: review_record -> ok
  sign-off by managing-director: signoff_decide -> ok
  end: signed-off, reviews by operations-manager, signed by managing-director
## cro-specialist: lifecycle-map
  packs held: crm-email
  start by cro-specialist: artifact_submit -> ok
  its own review -> move-refused: cro-specialist does not review this
      document.
  sign-off by performance-lead: signoff_decide -> ok
  end: signed-off, reviews by none, signed by performance-lead
## logo-designer: business-kit
  packs held: business-kit
  start by logo-designer: artifact_submit -> ok
  its own review -> move-refused: logo-designer does not review this document.
  review by arabic-editor: review_record -> ok
  review by gulf-reader: review_record -> ok
  review by quality-reviewer: review_record -> ok
  sign-off by creative-director: signoff_decide -> ok
  end: signed-off, reviews by arabic-editor, gulf-reader, quality-reviewer,
      signed by creative-director
```

## One model per agent in the chats (5dh)

Walk of 25 December: the real seat constructors of the runner, with a
session that records the request and stops before any model. No model was
called, so this shows what is asked for, not what answers.

```
speaker            claude-opus-5-6    expected USD 1.18
reviewer           claude-sonnet-5-6  expected USD 0.59
intake watcher     claude-sonnet-5-6  expected USD 0.59

org/runtime.json: client-onboarding claude-opus-5-6,
  account-manager claude-sonnet-5-6
```

Settings `MARKETING_CHAT_MODEL` and `MARKETING_SOCIAL_MODEL` are gone;
`MARKETING_CHAT=on` and `MARKETING_SOCIAL=on` only switch on.
`tools/one-model.test.mjs` fails on a model chosen any other way; the
named exceptions are in `tools/lib/model-places.mjs`.

Cost of a chat, from `spend/`: Opus 5.6 rows are twice Sonnet 5.6. The
one whole live chat on file (`INT-intake-live-chat`, 3 speaker calls)
cost USD 1.45 on Sonnet, so about USD 2.91 on Opus at the same tokens.
The one Opus intake call on file cost USD 1.38. This is thin data.

## Seats with no agent, still on a fixed model

Left as they are (lead, 25 December): the start of the work that gives
every task an owner.

- `packages/runner/src/intake-watch.ts`: watcher and mail reader.
- `packages/runner/src/sorter.ts`: intake sorter and reader.
- `packages/intake-reader/src/sdk-see.ts`: reads uploads.
- `packages/host-prod/src/config.ts`: the host gate's model.
- `packages/host-prod/src/model-ask.ts`: readers with no agent role;
  billed as role.
- `apps/web/src/server/chat-presence.ts`: "are you there?" judge;
  billed as client-onboarding.
- `apps/web/src/server/earlier-lines.ts`: recalls earlier talk;
  billed as client-onboarding.
- `tools/lib/people-read.mjs`: reads ages in a picture ask;
  billed as generation-specialist.
- `packages/rival-find/src/live-search.ts`: rival search.
- `tools/lib/action-gaps.mjs`: gap filling tool.
- `packages/eval-run/src/run.ts`: exam grader.
- `tools/lib/no-gemini-arabic.mjs`: second Arabic read.

## Old setting names at start (live, 25 December)

The web app (`next dev`) and the host (`marketing-host app`), each
started with only the two old names set, both printed:

```
MARKETING_CHAT_MODEL is set but no longer read: the chats are OFF. Set 
MARKETING_CHAT=on in its place.
MARKETING_SOCIAL_MODEL is set but no longer read: the social content order is 
OFF. Set MARKETING_SOCIAL=on in its place.
```

## Not done: line-audit rows (lean rule 9)

670 of the 1150 files under `skills/`, `evals/` and `docs/standards/`
that this part's commits touched have no current row in
`docs/verification/line-audit/`. They were not read whole, so no row was
stamped. The lead made this a later unit.

## Jobs without an agent or road

- Signed posts on a website order's file: no step files `copy-deliverable`
  there, so what needs it cannot be made or approved from that file.
- Approving `publishing-log`: no seat has this job. The matrix lists it
  under `noApproval` (`org/approvals.json`), so this is by design; the
  command's refusal says only that it is no matrix artefact.
- Approving `video-brief`: the command asks for signed posts, though the
  lifecycle needs only their draft.
