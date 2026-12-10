ROLE: WORKER

# Brief: the links units (L1 to L4)

The mastery build left cross-pack lines to add: holder links for the
shared packs, holder sentences, and pointer lines. They are collected
in `docs/briefs/links-unit.md` and `docs/briefs/links-unit-2.md`. Four
units add them, each to its own set of packs, so no two units touch
the same file.

## Rules

- Read both collecting briefs in full, including the "Rules for every
  line" at the top of `links-unit.md`. Apply every line whose
  **receiving pack is in your set**, wherever in the two files it
  appears. A holder link or holder sentence belongs to the holder
  pack (the role that loads the shared pack).
- Role packs name other packs and files in plain text. A link that
  leaves a pack goes only to another pack's `SKILL.md`, as
  `../<pack>/SKILL.md`; that is how a role becomes a holder.
- The validator wants every `.md` file linked from its own
  `SKILL.md`, and `SKILL.md` at 150 lines or fewer. Near the limit,
  put the pointer inside the topic file it concerns, or tighten
  router wording; drop no target and no rule.
- Before you write a pointer, open the file it points to and check
  that the file and the fact are there. If not, leave the line out
  and list it in your report.
- Change only packs in your set, their `evals/` only if a line asks,
  and the regenerated `agents/` files of those packs. Do not edit
  `org/`, `packages/` or any brief.
- British spelling; 80-character lines; no compliance or
  certification claims.

## Sets

- **L1, performance and data:** performance-lead, ppc-specialist,
  seo-specialist, cro-specialist, marketing-analyst, web-developer,
  measurement, ai-search, ecommerce, platform-specs, google-data,
  app-marketing, uae-media-buying. Branch `claude/w-links-1`.
- **L2, strategy, customer and leadership:** marketing-strategist,
  trend-analyst, social-media-manager, community-manager,
  crm-email-specialist, account-manager, managing-director,
  client-onboarding, operations-manager, project-manager,
  quality-reviewer, uae-market, gcc-markets, social-listening,
  industry-playbooks. Branch `claude/w-links-2`.
- **L3, production and media:** film-editor, colourist, compositor,
  sound-designer, generation-specialist, arabic-editor,
  video-production, video-editing, motion-design, media-generation,
  out-of-home, higgsfield, elevenlabs, gemini, scrapecreators,
  studio-catalogue, document-shapes, external. Branch
  `claude/w-links-3`.
- **L4, after today's last merges:** creative-director, copywriter,
  graphic-designer, compliance, blender. Branch `claude/w-links-4`.
  The lead starts it once those packs' own units have merged.

## Checks

```
pnpm install --frozen-lockfile
node tools/validate-pack.mjs --all
node tools/check-lines.mjs
node tools/check-org.mjs
npm test
npm run gen
npm run gen:check
```

All must pass. Commit the regenerated agent files. Push only to your
branch; open no pull request. Time limit 60 minutes.

## Report

To the lead session `session_013JoX2f6CmJZ8tHqNeYqcwr` with
send_message, and repeat it as your final message: head commit, each
check's result, the number of lines applied per pack, and every line
left out with the reason.
