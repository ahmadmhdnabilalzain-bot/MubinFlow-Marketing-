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
