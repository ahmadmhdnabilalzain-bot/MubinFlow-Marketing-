---
name: higgsfield
description: >-
  Shared mastery pack for the Higgsfield platform: its REST API (auth,
  queue lifecycle, polling, webhooks, idempotency, uploads, retention,
  errors, limits, estimates), every documented video and picture model
  and workflow (Seedance 2.5 and 2.0, Kling, Wan, Happy Horse, Cinema
  Studio, Genjutsu, LTX, MiniMax, PixVerse, Grok, Soul, Marketing and
  Ads Studio, Recraft, Qwen, Ideogram, Z-Image) with parameters,
  ranges, prices and failure modes; prompting and reference craft,
  recipes per kind of piece, how to judge output and spot cheap tells;
  terms on training, ownership and marks; how the product's adapter
  calls it and what it lacks. Load before choosing, briefing, pricing,
  running or reviewing any Higgsfield generation.
---

# Higgsfield

Used by the generation specialist (runs and briefs generation), the graphic
designer (stills, keyframes, references) and the quality reviewer (an agent
role; judges what came back). Facts were read on the live pages on 2026-12-10;
each carries a source tag, and a fact without one is judgment or unverified,
marked so.

## What this pack is

Higgsfield is a hosted front for many third-party and house models.
One REST interface submits to an endpoint id (for example
`bytedance/seedance-2.5/text-to-video`), the request queues, then
completes with output URLs that expire. The product reaches it by
API (key and secret, server side), and the same models can be reached
by console or by the MCP connector; the three differ in what
they can do (mcp-and-console.md). No key, relay address or client
fact is written in this pack, and none may be put in a prompt.

## Operating principles

1. Read the model's own page schema before building a body; fields
   differ by model and a wrong one is a 422, not a guess.
2. Quote before you spend: `POST /estimate/<id>` with the exact body
   (pricing-and-estimates.md). Treat catalogue "from" rates as floors.
3. Every submit carries a fresh `Idempotency-Key`; a retry reuses it.
4. Store `request_id` the moment it arrives; poll with backoff, keep
   webhooks for scale (api-lifecycle.md, webhooks-and-sdk.md).
5. Outputs are deleted after seven days by default: copy them to
   client storage at once (files-and-retention.md).
6. No drafts or cheaper tiers on client work (ledger 4db): the best
   model, rendered once at the tier that ships, never above the
   delivery size (4dc) (choosing-a-model.md).
7. Text, logos, Arabic lettering and prices are never left to a model
   (uae-use.md); lay them on afterwards.
8. The client releases (release level, LEDGER 4a) anything public, paid or sent
   to real people; reading, drafting, quoting and internal hand-offs need no
   release.
9. Say "not found" where the pages are silent and name what to
   measure; never fill a gap from memory.
10. One piece for every platform (ledger 4df): generate once at the
   master ratio; other sizes are crops or extensions of that piece,
   not new generations.

## Router

Platform and API
- [How the API works](api-lifecycle.md): read when submitting,
  polling, cancelling or deleting a request, or reading its output.
- [Errors and recovery](errors-and-recovery.md): read when a call
  returns a status code or a request ends failed, nsfw or canceled.
- [Limits and queueing](limits-and-queueing.md): read when planning
  concurrency, batches, retries or a 429.
- [Files and retention](files-and-retention.md): read when a
  reference must be uploaded or an output must be kept or erased.
- [Webhooks and SDKs](webhooks-and-sdk.md): read when wiring
  completion callbacks or using the Python or TypeScript client.
- [Pricing and estimates](pricing-and-estimates.md): read when
  quoting, budgeting or comparing the cost of two routes.
- [Terms and ownership](terms-and-ownership.md): read when a client
  asks about training, ownership, commercial use or content marks.
- [Console, MCP and API](mcp-and-console.md): read when deciding
  which door to use or when the connector's tools are offered.
- [Operations and changes](operations-and-changes.md): read when
  monitoring usage, escalating a fault, setting up an organisation or
  checking what changed lately.
- [The product's adapter](adapter.md): read when a request sheet is
  refused, a field is missing or a price looks stale.

Models
- [Video catalogue](catalogue-video.md): read when picking a video
  family or checking whether an endpoint id exists.
- [Picture catalogue](catalogue-picture.md): read when picking a
  picture model or checking whether an endpoint id exists.
- [Seedance 2.5](seedance-2-5.md): read when using any of its five
  workflows, the house default for film.
- [Seedance 2.0](seedance-2-0.md): read when 4K, 21:9 or an older
  Seedance behaviour is needed.
- [Kling](kling.md): read when using Kling 2.5, 2.6, 3.0, O3, Omni or
  Kling motion control.
- [Wan and Happy Horse](wan-and-happy-horse.md): read when using
  Alibaba's film models.
- [Other film models](other-video-models.md): read when using LTX,
  MiniMax, Hailuo, PixVerse or Grok Imagine Video.
- [Cinema Studio 4.0](cinema-studio.md): read when a shot needs
  camera and style controls with mixed media references.
- [Genjutsu](genjutsu.md): read when transferring motion, swapping
  an object or restyling an existing film.
- [Soul models](soul-models.md): read when making portrait, fashion or
  editorial stills, or training a Soul ID.
- [Marketing Studio and Ads Studio](marketing-and-ads-studio.md): read
  when making campaign, product or ad-concept pictures.
- [Other picture models](other-picture-models.md): read when using
  Recraft, Qwen Image, Ideogram, Z-Image or Grok Image.
- [Print size](print-size.md): read when a picture must reach a print
  size and the pixels need checking.

Apps, presets and studios
- [Viral presets](apps-viral-presets.md): read when picking or
  refusing a Viral Hub preset for a subject photo.
- [Marketing Studio presets](apps-marketing-studio-presets.md): read
  when making product stills or hooks from one packshot.
- [Match Cut and Tracelab app](apps-match-cut-tracelab.md): read when
  a short kinetic-word or styled-image clip is needed.
- [Genjutsu presets and studio tools](apps-genjutsu-and-studios.md):
  read when using Genjutsu presets, Isekai, Soul styles, Reframe,
  Outpaint, Upscale or the studios.

Craft
- [Choosing a model](choosing-a-model.md): read when a brief must be
  mapped to a model, a tier and a length.
- [Prompting film](prompting-video.md): read when writing or fixing a
  film prompt.
- [Prompting pictures](prompting-picture.md): read when writing or
  fixing a picture prompt.
- [References and consistency](references-and-consistency.md): read
  when a product, face or place must stay the same across outputs.
- [Film recipes](recipes-video.md): read when making a known kind of
  film piece.
- [Picture recipes](recipes-picture.md): read when making a known
  kind of picture.
- [Judging output](judging-output.md): read when reviewing results,
  naming faults or deciding to re-run.
- [Higgsfield in the UAE](uae-use.md): read when the piece carries
  Arabic, Gulf people, dress, places or regulated claims.

Evidence
- [Sources](sources.md): read when a claim must be traced or re-read.
