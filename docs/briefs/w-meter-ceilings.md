ROLE: WORKER

# W-METER-CEILINGS: render each piece at the size its platform shows

## Goal (LEDGER 4i)

The owner's rule: "A piece is made at the size its destinations will
really show, never above: a larger render costs more to make and is
squeezed by the platform anyway." Today nothing in production calls
meter.startAttempt, toolhost-render-ledger sets rightSize equal to the
size asked with no destinations, and no connector record carries an
output ceiling (FIX-FOLLOWUPS-7 item 4, not done).

## Where the ceilings come from

Only from a source that states them. In order:
1. the skills/platform-specs pack, starting with delivery-ceilings.md
   and encoding-settings.md (each figure there must already cite
   the platform's own page); then
2. the platform's own help or ads-spec page, read with
   `node tools/web.mjs read <url>` (or render-text for a page that
   renders only in a browser), quoted with its URL and read date.
Never fill a gap. Where a platform states no figure for a format,
record the ceiling as "unstated", with the page you checked. The
right-size step then keeps the asked size and logs "no stated
ceiling": no invented cap, and no silent pass.

## Done when

1. Every connector record (find them: grep for the connector list the
   scheduling bundles and social order use) carries, per output kind
   (image, video, story, reel, cover), a ceiling: { width, height,
   fps?, bitrate?, source: url, read: date } or "unstated" with the
   page checked. Kept in one data file, read by code.
2. rightSize takes the piece's destinations and returns the smallest
   size that meets every destination's stated ceiling, never above
   the asked size. toolhost-render-ledger passes the real destinations.
3. The production render path calls meter.startAttempt: find the call
   the studio render path and media jobs use, and wire it so each
   attempt is counted (LEDGER 4k: two attempts at most).
4. Tests: rightSize with stated, mixed and unstated ceilings; a render
   for one platform is never made above its ceiling; startAttempt is
   called once per attempt and a third attempt is refused.
5. Live: one real social order through the coded flow (stand-in
   plates are fine; no judged look). Its record shows each piece's
   destinations, the ceiling used and the size made. File it under
   docs/verification/meter-ceilings.txt.

## Rules

- Read docs/briefs/attachments/lean-rules.md first (token use).

- Lines at most 80 characters; files under about 300 lines; functions
  under about 30. British spelling. UAE only. No compliance claims.
- Never weaken a test, gate or ban. New knowledge text enters the pool
  only via `node tools/pool.mjs ingest` (LEDGER 4uv).

## Checks

node --test on the tests you touch and on tools/social*.test.mjs; tsc
for the packages you touch; node tools/check-lines.mjs; node
tools/build-pool.mjs --check; node tools/pool.mjs ingest-check.

Branch `claude/w-meter-ceilings`; push there only; no pull request.
Time limit 120 minutes. Report to the lead with send_message: the
ceilings found with sources, the unstated ones, the wiring, the live
record, checks and spend.
