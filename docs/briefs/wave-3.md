ROLE: WORKER

# Brief: mastery build, wave 3

These units waited on packs that are now merged. Each section below
is one worker on its own branch. Shared rules first.

## Shared rules

- Knowledge units follow `docs/standards/knowledge-pack.md` and the
  decisions in `docs/briefs/mastery-build.md` (rules cited from
  compliance, no paid generation or calls, nobody contacted, fictional
  clients only, pointers for other packs go in the report).
- **Reading the web is part of these tasks, and the owner has approved
  it.** The network is open to the public web. Use `curl -sL` or a
  script through Bash, because WebFetch may not use the proxy.
  Firecrawl has no credits. If a site refuses (403 or a bot wall),
  try its other official page once, then tag the fact `[unverified]`
  and name the URL.
- **Code units:** test with scripted HTTP, not paid calls. A free,
  read-only call, such as a model list, is allowed. No key or relay
  address goes into the repository; keys come from the environment
  as the existing adapters do.
- **Every file is linked from `SKILL.md`.** The validator checks that
  each `.md` file in a pack is linked directly from `SKILL.md`, and
  allows one folder level below the pack root. A sub-router does not
  satisfy it. Near 250 lines, tighten router wording or let several
  links share one compact entry; drop no target.
- Every line is at most 80 characters, and a file stays under about
  300 lines. Use British spelling. Make no compliance, certification
  or regulator claims.
- Checks:

  ```
  pnpm install --frozen-lockfile
  node tools/validate-pack.mjs skills/<pack>
  node tools/check-lines.mjs
  node tools/check-org.mjs
  npm test
  npm run gen:check
  ```

  Code units also run `pnpm --filter <package> test` and
  `pnpm --filter <package> typecheck`.
- Report to the lead session `session_013JoX2f6CmJZ8tHqNeYqcwr`, and
  repeat it as your final message. Use the standard's section 10,
  plus pointer lines, compliance findings and what is left to
  measure.

## W3a: performance-lead, allocation across every channel

Branch `claude/mb-performance-lead`. About 150 minutes.

1. **Channel roles.** Add `frameworks/channel-roles.md`: what each
   channel is for (capture, creation or closing). Cover search, social,
   marketplaces and retail media, quick commerce, out-of-home and
   screens, connected TV, audio and creators.
2. **Allocation.** Update the budget-allocation and marginal-returns
   frameworks with these channels' response curves and the evidence
   each gives.
3. **MMM readiness.** Add a test (data length, spend variation) that
   points at measurement's incrementality file, where Meridian and
   Robyn are.
4. **Read these packs first:** ecommerce (amazon-ads, noon-ads,
   retail-media-measurement), uae-media-buying, out-of-home and
   app-marketing.
5. **Automation governance.** Extend `automation-governance.md` with
   spend caps, change logs and a rollback rule for fully automated
   campaign types on any platform. Verify Meta's stated goal of fully
   automated campaign creation by the end of 2026 against a primary
   page.
6. **Platform reps.** Add to `platform-rep-advice.md` a dated note per
   platform on the programmes agencies are offered (beta access,
   credits) and how to weigh them. Refresh it each quarter.

## W3b: platform-specs, every surface the agents buy or post to

Branch `claude/mb-platform-specs`. About 150 minutes.

1. Add `ads/` files for:
   - Amazon and noon ads, talabat and Careem;
   - Microsoft Advertising and Apple Ads;
   - YouTube and connected TV;
   - audio (Spotify, Anghami), including the true-peak and loudness
     rows the sound-designer pack lists as unverified;
   - ChatGPT ads and Google AI Mode ads, where formats are published;
   - Meta Advantage+ creative output specs;
   - DOOH (common sizes, loop, file rules), consistent with the
     out-of-home pack.
2. Read the merged packs first: ecommerce, ai-search, app-marketing,
   uae-media-buying, out-of-home and sound-designer.
3. Revise `refresh-procedure.md` to name each new file. Schedule the
   90-day paid refresh due in early March 2027.

## W3c: blender, part 2 (3D and motion)

Branch `claude/kb-blender-2`. About 300 minutes (2 units).

The pack covers the video sequence editor, compositing, rendering and
delivery. Add the 3D and motion side, each topic tested on `bpy`
(`pip install bpy` on the version the pack names):

- modelling (product shapes, bevels, modifiers);
- materials and shader nodes (PBR, glass, metal, labels);
- lighting and camera (product, interior, studio);
- animation (keyframes, curves, constraints) and rigging basics;
- geometry nodes (scatter, arrays, procedural motion graphics);
- simulations (cloth, fluid, particles) with cost on a rented card;
- grease pencil;
- Arabic and right-to-left text in 3D (shaping, fonts, the
  limits);
- the compositor's hand-offs: render passes, camera match, product
  renders into live scenes.

Every script you show must run headless. Record the exact `bpy`
version and every abort you meet, as part 1 did.

## W3d: gemini, part 2

Branch `claude/kb-gemini-2`. About 150 minutes.

Read and add:

- the Live API;
- speech generation and the music guide;
- long video and audio decoding (token cost per second, limits);
- SynthID and watermarking (what can and cannot be detected);
- thinking levels and output-token limits, with their cost.

The viewer sends neither of the last two: give the settings the
adapter should send, and leave the code to W3e2.

## W3e1: connect-google adapter gaps (code)

Branch `claude/w-google-gaps`. About 120 minutes. Package
`packages/connect-google` only.

Read `skills/google-data/adapter-today.md` and fix each gap it lists.
These include:

- `EXPERIMENTAL_TIME_TO_FIRST_BYTE` missing from the field names;
- 401 and 403 mapped to not-connected;
- YouTube `search.list` on its own 100-a-day bucket;
- `videos` batch statistics;
- YouTube public statistics stored for 30 days at most.

## W3e2: media adapters (code)

Branch `claude/w-media-gaps`. About 180 minutes. Packages
`packages/media-gen` and `packages/viewer-av` only.

Read and fix the gaps listed in:

- `skills/higgsfield/adapter.md` (`images[0]`, `Hf-Expires-After`,
  edit and extend);
- `skills/elevenlabs/adapter-and-gaps.md`;
- `skills/gemini/adapters-today.md` (`thinking_level`,
  `max_output_tokens`, Files API limits).

Where a gap needs a product choice, such as a default thinking level,
take the cheaper setting that meets the pack's quality rule, and say
so in the report.

## W3f: ScrapeCreators adapter, replacing Apify (code)

Branch `claude/w-scrapecreators`. About 180 minutes. Package
`packages/public-provider` only.

The owner cancelled Apify. Build the ScrapeCreators route from
`skills/scrapecreators/adapter.md` and `routes.md`:

- the same port and refusal codes as today;
- the key from Secrets as today, sent in a header and never in an
  address;
- scripted-HTTP tests.

Remove the Apify actor calls, keeping one deprecation note in the
README. The direct key is not released yet, so no live call is made.
Say in the report what the first live test should be.
