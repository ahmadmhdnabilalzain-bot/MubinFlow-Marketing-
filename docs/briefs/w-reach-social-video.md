ROLE: WORKER

# W-REACH-SOCIAL-VIDEO (R3): reels and stories come out as video

Read `docs/briefs/attachments/lean-rules.md` and
`docs/briefs/attachments/cap-reach.md` first. The owner's bar (4vy):
no video type the biggest content agencies make that we cannot. The
studio has many families now (write-on, path-morph, bar race, text
warp, stylise, geo, particles, joins, puppet, physics2d, diagram, 3D
type and camera paths, Lottie in, alpha out), but the coded social
order makes one still picture a piece, a reel included
(tools/lib/social-order-seams.mjs, tools/lib/social-pictures.mjs).

Do:
1. Piece shape (packages/runner/src/social-agents.ts and the
   copywriter's schema): a "reel" or "story" piece carries `motion`:
   { family, component, props } naming a component of the generated
   studio catalogue (skills/studio-catalogue, built from
   packages/studio/src/families). `picture` stays: it is the plate the
   component may use. Post and carousel pieces are unchanged.
2. The seam: for a reel or story, render the motion through the
   studio's composition route, the same path the film-editor's
   media_render reaches (packages/media-studio route-composition,
   createStudioMedia renderPiece), at 1080x1920, after the plate
   picture is made. A props error or an unknown component is refused
   in words before any render and the piece goes back to the writer
   with the reason, the way a picture refusal does today. A render
   failure is recorded on the piece; the order goes on.
3. The writer is told what it may use: the catalogue summary reaches
   it the way the rest of its knowledge does today. If that needs the
   pool (org/knowledge-*.json), do NOT edit those files: name what is
   needed in your report (unit R4 does it). For this unit a test may
   pass the summary in directly.
4. The creative director's verdict sees the rendered film (a contact
   sheet of frames and the file path), not only the plate.
5. Tests: piece schema; seam routes reel and story to the render and
   post to the picture; refusals in words; a failed render does not
   stop the order; deterministic stand-in model steps (4sm).
6. Live proof (4kg): a real social order through the coded flow
   (tools/lib/social-order-wiring.mjs) with the model steps on the
   session (no API key, 4us) for one UAE stand-in business, asking for
   two posts and two reels. Pictures: if the order's picture step
   would spend (fal), use the stand-in plates the code already allows
   and say so. File: the order's record, the two mp4 files (ffprobe:
   1080x1920, frames, duration), contact sheets, and the verdicts, in
   lab/reach/social-video/ and docs/verification/
   w-reach-social-video.txt. Judge no look yourself (4tr).

Out of scope: packages/studio family code (unless a test proves a
bug: fix at the cause, name it), org/knowledge-*.json, org/rival-gaps,
LEDGER.md, HANDOVER.md.

Checks: runner, media-studio and studio tests and tsc, `node --test
tools/social*.test.mjs`, `node tools/check-lines.mjs`, `node
tools/pool.mjs ingest-check`. No fal spend.

Branch: claude/w-reach-social-video, from
origin/claude/magical-wright-yhgtbn. Push there only; no pull
request. Time limit 150 minutes. Report: files, tests before and
after, the live order's outputs, what R4 must add to the pool, spend.
