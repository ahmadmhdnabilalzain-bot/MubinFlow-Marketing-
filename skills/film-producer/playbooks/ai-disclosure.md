# AI-made media disclosure

Read to plan how a generated picture, voice or face carries its label.

A generated shot, voice or face can need a platform label. The label
rules (when one is required, when not, per platform) are held in the
`platform-specs` pack, [SKILL.md](../../platform-specs/SKILL.md),
topic "AI-generated content labels"; the advertiser and UAE position
is in the `compliance` pack,
[ai-generated-content.md](../../compliance/ai-generated-content.md).
Do not write a platform's threshold into a plan: read those two files.

What the plan records for each deliverable row, so the label can be decided:
route (generate, the client's file, composite); what is synthetic (picture,
voice, face of a real or invented person, text); what is only graded or
edited; and the label setting the platform file gives.

Examples (a plan row, then the entry; yes or no is for the label file
to decide, the row only supplies the facts):
1. Colour grade, denoise and background removal on the client's
   product shot: route client file; synthetic: none; edited only. Row says
   "edit only, no AI label inputs".
2. A generated voice reads the Arabic script: synthetic voice, no real
   person named. Row flags "synthetic voice" for the label check.
3. A generated presenter's face that looks like a real person: row
   flags "photoreal synthetic face"; the likeness rule in
   `compliance` applies first (a real person needs written consent).
4. A presenter in the client's clip with text, logo and price added in post:
   edit only; the added text is not synthetic media. Row says so.
5. A generated landscape plate with the client's product photo composited in:
   row flags "synthetic scenery, composite"; no person involved.
Done when every deliverable row has a "synthetic elements" cell and a
"label setting" cell, never blank.
