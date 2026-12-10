ROLE: WORKER

# Brief: one mastery pack per platform the product calls

The owner's rule (`LEDGER.md` 4bx): for every interface the product
uses, the agent responsible for that step masters its platform
fully. Each pack below is a shared pack built to
`docs/standards/knowledge-pack.md` (version 6) and wired as
`motion-design` is (its entry in `org/packs.json`, its holders;
run `npm run gen`). Your kickoff message names your one pack.

Every pack covers, for its platform, checked on the live web today
and cited: every model or endpoint the product may use, its inputs,
limits, prices, quotas and failure modes; the craft of getting the
best result from it (prompts, references, settings), with worked
examples that pass the template rules; what it does badly and the
cheap tells; its terms on training, ownership and commercial use;
how the product's adapter calls it today (read the package named)
and what that adapter does not yet support. No key, address of a
relay or client fact is written anywhere.

The packs, each with its platform, holders and the code to read:

- `higgsfield`: the Higgsfield API, Seedance 2.5 and every
  documented video and picture workflow. Holders:
  generation-specialist, graphic-designer, quality-reviewer.
  Read: `packages/media-gen` (higgsfield files).
- `elevenlabs`: ElevenLabs voice v4 and Turbo, music, sound
  effects, voice isolation; Arabic and Gulf delivery. Holders:
  sound-designer, generation-specialist, copywriter. Read:
  `packages/media-gen` (eleven files).
- `gemini`: the Gemini API, Omni video generation and the Gemini 4
  models that watch and hear film. Holders: generation-specialist,
  quality-reviewer, film-editor. Read: `packages/viewer-av`,
  `packages/media-gen` (google files).
- `google-data`: Places API (New), YouTube Data API v3, PageSpeed
  Insights. Holders: marketing-analyst, seo-specialist,
  trend-analyst, client-onboarding. Read: `packages/connect-google`.
- `scrapecreators`: ScrapeCreators through Firecrawl (public posts,
  reels, comments on Instagram, TikTok, Facebook, X, YouTube,
  LinkedIn) and the ad-library providers beside it. Holders:
  marketing-analyst, trend-analyst, community-manager. Read:
  `packages/public-provider` (Apify today, being replaced).

## Mastery means every aspect (owner)

Not an overview. The pack covers the whole platform as its best
practitioner knows it: every endpoint, model, parameter and
setting, each with its effect, range, default and interactions;
every error and how to recover; quotas, rate limits, queueing and
cost of each choice; the full craft, with tested recipes for each
kind of piece the product makes and the reasons they work; edge
cases, known bugs and what changed in recent versions; and how to
judge the output. Where the documentation is silent, say so and
name what must be measured. The exam has questions on the obscure
parts too, and an independent reviewer examines it before merge.

Branch `claude/kb-<pack-id>`, from `main`. In scope:
`skills/<pack-id>/`, `evals/<pack-id>/`,
`docs/verification/<pack-id>.md`, the pack's entry in
`org/packs.json` and the generated files. Out: everything else.
If two packs' entries in `org/packs.json` conflict at merge, the
lead resolves it.

Checks: `node tools/validate-pack.mjs skills/<pack-id>`,
`node tools/check-org.mjs`, `node tools/check-lines.mjs`,
`npm run check`. Timebox 150 minutes, progress line at 90. Report
(section 10 of the standard) to the lead with `send_message`, and
repeat it as your final message.
