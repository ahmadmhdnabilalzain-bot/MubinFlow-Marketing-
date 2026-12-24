# Build items from the media repositories

Unit HS2, 2026-12-10. Items for our own code, from the twelve repositories
in [media-repos.md](media-repos.md). We copy no code: each item is written
from documented behaviour, and none depends on a repository whose licence
is missing or copyleft. Nothing here is built yet; `packages/` was out of
scope for this unit.

Read first what `packages/media-gen` already has, so no item repeats it:
a Higgsfield adapter over 84 documented workflows as data rows, polling
to completed, failed, nsfw or cancelled, an estimate read before every
paid call and refused above the plan, one submit with an idempotency key
and never a retry, an hour's retention header on uploads, sheet-based
routing, a continuity sheet, a prompt lint for screen text, planning
labels, boosters and classifier cues, storyboard batching, speech timing
and fit, and lip-sync checks. The items below are the gaps.

Size: S is under 150 lines and a day; M is 150 to 500 lines and two to
four days; L is over 500 lines or touches several packages. Each item
carries its own tests, as the packages do.

## Top ten, in order

### B1. Signed webhook receiver for finished jobs
- Showed: genmedia-mcp (webhook rules), higgsfield-client (webhook
  argument), vendor docs it cites.
- Why it beats today's: we poll. A signed post removes polling load and
  the wait for a 30-second film, and lets the queue wake a worker.
- Rules to implement: verify the signature over the raw body with the
  account's signing secret (the Standard Webhooks scheme: message id,
  timestamp, signature); reject stale timestamps; dedupe by message id
  (or request id plus status when unsigned); answer 2xx fast; treat 4xx
  as permanent; deliveries retry for up to two hours; nothing arrives
  once the request's data is deleted, so keep polling as the fallback.
- Package: `packages/media-gen` (`higgsfield-webhook.ts`) with a hook into
  `packages/queue`. Size: M.

### B2. Typed error taxonomy for the adapter
- Showed: genmedia-mcp (errors), higgsfield-client (retry set, typed
  agent errors), skills repo (troubleshooting).
- Why: today a 401 is handled and the rest are a generic failure. Real
  causes need different actions: 402 or a 403 mentioning balance means
  out of credit (tell the owner, stop the batch); 409 means still running
  (wait, never resubmit); 423 or 503 means the model is paused (switch
  model for that shot); 429 means wait for `Retry-After`; an HTML
  challenge body means wait and retry once; a network error after submit
  means outcome unknown (check the job; never resubmit).
- Rule: backoff with jitter only for reads (status, estimate, download);
  a submit that can spend is never retried, the rule already in
  `http.ts`. A circuit breaker opens after repeated read failures.
- Package: `packages/media-gen` (`hf-errors.ts`). Size: S.

### B3. Asset lock gate (passport, registry, stress test)
- Showed: film-studio-skills (idea only; no licence, so code is ours).
- Why: the continuity sheet holds identity but nothing stops a shot being
  generated from an unproven character. Add `status: draft | locked` per
  asset version, a stress-test record (angles, shot sizes, scene light,
  two-shots; ten of ten static passes for a character, a judge's pass for
  a place or prop), and refuse any film request while an asset in its
  frame is draft. A state change (wet, injured, new dress) is a new asset
  row, never an edit.
- Package: `packages/media-gen` (`continuity.ts`, `asset-gate.ts`) and the
  plan checker that reads accept rows. Size: M.

### B4. Rule table for mode, media and field limits (validate before spend)
- Showed: OSide prompt skill (rules per model), skills repo (media roles),
  genmedia-mcp (validate before submit).
- Why: our rows list fields and sizes but not the cross-field rules that
  cause paid or refused jobs: text-to-video takes no media; start and end
  frames only in the reference mode; the extension mode field only for
  extension; an edit ignores duration and ratio and bills the source
  length; first and last frames must share a ratio; one start frame only
  for some models; frames and references never together for others; audio
  references and image references never together; 3D texturing off by
  default. Encode them as data and check a request locally, free.
- Package: `packages/media-gen` (`hf-rules.ts`, rows in `hf-rows-*`).
  Size: M.

### B5. Take log and stop-rule ladder
- Showed: OSide troubleshooting (retry ladder, stop rules), film-studio
  (generation log, one-line changes).
- Why: "never a third try" is prose today. A ledger per shot (prompt
  version, the one thing changed, result, verdict: keep, fix in post,
  edit lane, re-roll, rewrite) lets the code refuse a second identical
  prompt, offer the next rung (shorten or split; switch model for this
  shot; named options to the Director), and give the Quality Reviewer
  the history. It also stops a loop from spending on a shot that failed
  twice the same way.
- Package: `packages/media-gen` (`take-log.ts`) and `packages/queue`.
  Size: M.

### B6. Lint rules for named film faults
- Showed: OSide failure-mode catalogue, skills repo (prompt rules).
- Why: `prompt-lint.ts` flags screen text, labels, boosters and cues. Add
  structure checks that predict a known fault: more than one dominant
  camera move; the word "zoom" for a physical move without distance and
  time; negative-prompt phrases on models with no negative field; a
  spoken line much shorter than the clip with no mouth-state sentence; an
  action with no stated end state; "walks" without a cycle clause;
  two walkers without a lock; a camera move with no endpoint; a
  manipulation verb with no cause chain; a group shot with no headcount.
  Warnings, not refusals.
- Package: `packages/media-gen` (`prompt-lint.ts`, `prompt-vocab.ts`).
  Size: S.

### B7. Scroll-scrub kit
- Showed: scroll-cinematic, astra prompts, Higgsfield websites skill.
- Why: nothing in the repo builds a scroll-driven page from a clip. Write
  an ffmpeg frame extractor with a manifest (count, size, naming, source
  hash), a measured transfer budget, a piecewise scroll timeline
  (distance per beat, holds), a bounded frame loader (current frame first,
  memory cap, release, reverse and jump safe), reduced-motion and skip
  fallbacks, and a seam check that compares the last frame of one leg with
  the first of the next. Output a static page that needs no build step.
- Package: new `packages/scroll-kit` (the lead names it; `scene-kit` is
  3D renders, `site-look` reads sites). Size: L.

### B8. Capability catalogue and shot-level model switch
- Showed: symfony ai-platform (capabilities, router, failover), OSide
  (retry ladder rung three).
- Why: routing takes the first served, priced row for a sheet job. Tag
  each row with capabilities (text to video, image to video, video to
  video, first and last frame, native audio, edit, extend, motion
  transfer) and let the router return an ordered list, so a refused or
  paused model can be swapped for one shot only, with the plan's estimate
  re-checked before the second spend and the swap recorded as a plan
  change the Director sees.
- Package: `packages/media-gen` (`hf-routing.ts`). Size: M.

### B9. Request deletion and retention after delivery
- Showed: genmedia-mcp (delete request, expiry header), vendor retention
  notes.
- Why: client material should not sit on a vendor's servers longer than
  the job needs. After outputs are copied into our store and the hash
  matches, send the delete call for that request (billing records stay);
  keep the hour's expiry header on every upload; record deletion in the
  provenance file. Never delete before the copy is verified.
- Package: `packages/media-gen` (`higgsfield-files.ts`,
  `provenance.ts`). Size: S.

### B10. Measured-narration gate for narrated films
- Showed: Higgsfield faceless-video skill (gates), Orkas (timing).
- Why: we estimate and fit speech; add the stricter gates for a block
  film: each take measured against its script; a take in a soft window
  accepted only after one retry and named in the receipt; playback speed
  never changed; three tries per line then stop; a final tail of three
  seconds or less made visual-only with silence; assembly refuses a failed
  gate and writes a receipt.
- Package: `packages/media-gen` (`speech-fit.ts`) with `packages/edit`.
  Size: M.

## Further items, not in the first ten

- B11. 3D asset kind for `multi_image_to_3d` and its family: rules for
  texturing, rigging, animation ids from a lookup (never guessed),
  remesh, retexture; useful for property and product spins. Size: M.
- B12. Picture output formats (GIF, SVG, transparent PNG) as row fields:
  not to build for GPT Image, which is not an allowed picture model;
  only for the three allowed ones. Size: S.
- B13. Hook and attention comparison: the vendor's Virality Predictor is
  video in, text report out. We found no REST page for it in these
  repositories (command line and connector only). Probe the API pages
  before any code. Size: S after the probe.
- B14. Presenter and avatar jobs (Marketing Studio): one avatar per job,
  products from page addresses, ad references that must be complete
  before use. Only if the owner wants UGC-style ads from the vendor's
  studio; each avatar is a real person's likeness, so consent first.
  Size: M.
- B15. Source-to-replacement map as a data file for close recreation of a
  supplied clip (beat, framing, move, transition, replacement). Size: S,
  in the motion-design checks.

## Not to build

- The Agent API route (a session that decides for itself): a plan names
  models, not an agent's choices.
- The consumer-app backend of genmedia-mcp: undocumented and probably
  against the vendor's terms.
- A PHP or Python port of any repository; we write TypeScript from the
  behaviour only.
- Anything that sends client material to a service through a referral or
  a community connector.
