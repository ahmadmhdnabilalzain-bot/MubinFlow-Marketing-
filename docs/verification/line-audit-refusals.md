# Line-audit refusals open on 2026-12-24

From `node tools/line-audit.mjs check`: 21 refusals. None names a page
changed by the client, money and access unit. Three kinds of reason:

- COUNT: the row's line count differs from the version its hash names.
  Whoever owns the row reads the page again and records the count.
- HASH: the row's hash is in no version this shallow clone holds. Run
  the check in a full clone, or read the page again.
- UNNAMED: the row counts a fault that the unit's faults file does not
  name. Add the line there, or set the count right.

- unit 11, COUNT:
  `docs/standards/judge-standards.md`
- unit 24, COUNT:
  `skills/design-foundations/experience/senior-page-review.md`
- unit 26, HASH:
  `skills/film-editor/playbooks/ai-assisted-post.md`
- unit 26, HASH:
  `skills/film-editor/templates/rough-cut.md`
- unit 26, HASH:
  `skills/film-editor/templates/video-deliverable.md`
- unit 29, COUNT:
  `skills/judge-standards/guidelines.md`
- unit 42, UNNAMED:
  `skills/taste/great-visual.md`
- unit 42, COUNT:
  `skills/taste/library/cards/index.md`
- unit 42, COUNT:
  `skills/taste/library/logos/index.md`
- unit 42, UNNAMED:
  `skills/taste/library/logos/index.md`
- unit 42, COUNT:
  `skills/taste/slop-picture-film.md`
- unit 42, UNNAMED:
  `skills/taste/slop-picture-film.md`
- unit 46, COUNT:
  `skills/web-developer/library/floor/guidelines-consumer.md`
- unit 46, UNNAMED:
  `skills/web-developer/library/floor/guidelines-consumer.md`
- unit 46, UNNAMED:
  `skills/web-developer/library/floor/guidelines-finance.md`
- unit 46, UNNAMED:
  `skills/web-developer/library/floor/guidelines-interiors-architecture.md`
- unit 46, COUNT:
  `skills/web-developer/library/floor/guidelines-software.md`
- unit 46, UNNAMED:
  `skills/web-developer/library/floor/guidelines-software.md`
- unit 60, COUNT:
  `skills/taste/library/sector-bars/gaming-sports-entertainment.md`
- unit 60, UNNAMED:
  `skills/taste/library/sector-bars/gaming-sports-entertainment.md`
- unit 60, COUNT:
  `skills/taste/library/sector-bars/healthcare-biotech-wellness.md`
