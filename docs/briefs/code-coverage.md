ROLE: WORKER

# Brief: what the agents say they do, against the code (CC1 to CC4)

Owner (`LEDGER.md` 4dg): every capability the agents rely on must
exist in our code, not only as pack text. This unit finds every
capability that is text only.

## Method

For each pack in your set, read `SKILL.md` and every playbook. List
each thing the agent does that a machine must do: generate, edit,
render, resize, caption, check, measure, publish, schedule, pull data,
send, track, score, price. For each, find the code that does it in
`packages/` (search exports, tests and the studio and media-gen
ports) and mark it:

- **in code**: name the file and the test that proves it;
- **part in code**: say what is missing;
- **text only**: no code does it.

Ignore work that is human judgment by nature (choosing an idea,
writing a brief) unless the pack says a tool does it. Note where two
packs describe the same capability, so it is built once.

Write `docs/assessment/code-coverage/<unit>.md`: one table per pack
(capability, status, file or gap), then a ranked build list of the
text-only and partial items: what to build, which package, how big
(small, medium, large), and which media type or client deliverable
fails first without it. Lines at most 80 characters; split files at
about 300 lines. Do not change any pack or code.

## Units and packs

- **CC1 Production**: generation-specialist, media-generation,
  video-production, video-editing, film-editor, motion-design,
  graphic-designer, compositor, colourist, sound-designer, blender,
  higgsfield, elevenlabs, gemini, studio-catalogue.
- **CC2 Social and publishing**: social-media-manager,
  community-manager, platform-specs, copywriter, arabic-editor,
  creative-director, document-shapes, scrapecreators,
  social-listening, taste.
- **CC3 Paid, measurement and web**: ppc-specialist, performance-lead,
  measurement, marketing-analyst, cro-specialist, seo-specialist,
  ai-search, web-developer, crm-email-specialist, google-data,
  ecommerce, app-marketing, out-of-home, uae-media-buying.
- **CC4 Agency running**: managing-director, account-manager,
  project-manager, operations-manager, client-onboarding,
  quality-reviewer, compliance, marketing-strategist, trend-analyst,
  costing-analyst (once merged), gulf-reader, external,
  uae-market, gcc-markets, industry-playbooks.

Check: `node tools/check-lines.mjs`. Push only to
`claude/cc<N>-coverage`; no pull request. 60 minutes. Report to the
lead with `send_message`: counts (in code, part, text only) per pack
and the top ten build items.
