ROLE: WORKER

# No piece without the strategy, scenario and script it comes from

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
Branch: `claude/w-strategy-first`, from the integration branch
`claude/adoring-rubin-ijyjx6`. Push only there. Open no pull request.
Report after step 1 (within 40 minutes), then after each service.

## Why

The owner, 24 December (`LEDGER.md` 5cm): "we don't just generate content
for the sake of generating. Every piece of content or any picture
generated anytime should have a reason why it was selected, how it was
selected, based on what the scenario was written, based on what the script
was written. So it cannot be just, all right, furniture decoration
company, just generate a random picture of a table and labor trying to fix
it up. That's definitely not how marketing is."

What was found in the code of a social order today:

- The brief's `positioning` is the only input that resembles a strategy.
- No strategy, pillars or month plan is filed or read on an order. The
  calendar is made by code and sets days and forms only.
- The writer offers four ideas, a buyer seat picks one, the copywriter
  writes the caption and one line of scene; the picture step gets that
  line alone. Buyer, difference, caption and next step are lost there.
- `org/lifecycle/strategy.json` and `packages/contract` already define
  `marketing-strategy`, `content-pillars` and more, and the pool teaches
  them. The order flow never makes them.

## Goal

1. **Trace** (no code): for each of the six services, the steps an order
   really runs from brief to finished piece; which step decides what is
   made and why; what it had in hand; which strategy documents the pool
   and the contract expect there; where the reason is lost. File it as
   `docs/verification/strategy-first/trace.md` and send the lead ten lines.
2. **Strategy step.** Each paid order files, before any piece is written,
   a strategy by the marketing strategist's seat with its own pack and
   action (`org/action-steps.json`, role row `marketing-strategist`): who
   buys, what they think and do today, what must change, the one claim,
   its proof, the pillars and why these, what we will not make. Reuse the
   contract's own shapes. Where a full `marketing-strategy` is too much
   for one small order, use the part that fits and say which; make no
   second shape. A field the client never gave is marked not known, never
   made up (5ca, 5bx).
3. **Plan.** The month plan is made from the pillars by an agent: each
   piece carries its pillar, its buyer, the change it wants, the form and
   why that form. Code still sets the days.
4. **Scenario, then script.** Each piece has a short scenario (who, where,
   what happens, the turn, what the viewer feels and does next), then its
   words or script, then what is shown. Every step is handed the whole
   chain above it, not one line of it.
5. **Judge.** A seat that did not write it reads the chain by meaning: does
   each link follow from the one above; would this piece fit any business
   of the trade. If it would, it goes back with the reason.
6. **Block.** A piece whose chain is missing a link is refused before
   words, picture or film are paid for. `claude/w-picture-direction`
   builds the refusal at the picture and film gateway and reads your
   filed chain: agree the one file shape with that session
   (session_013JoX2gsfX1rT8jXLYNxqnp) before you code.

Order: social content first, whole; then social campaigns, photo and
video, website, logo, search.

## Rules you need

- Nothing is generated and no paid call is made until the audit is done
  (5cm): stand-ins only. The lead starts the paid proof later.
- After the client's pick or payment the agents finish alone: no new
  question and no new approval of the client's is added (5bu). The client
  sees the strategy in plain words with the first preview.
- Checks go by meaning, by an agent reading, not by single words (5br).
- Claude is Sonnet 5.6 and Opus 5.6 only (5bm). Seats: `org/runtime.json`.
- Every added call has its cost estimated in the report, as tokens in and
  out for the seat it runs on. No spending stop (4ui, 4ys).
- UAE only; British spelling; no VAT line; no client names or figures.
- Lines at most 80 characters; files under about 300 lines.

## Checks

A planted case per block, failing before the change and refused after:
no strategy; a plan row with no pillar; a scenario that does not follow
from the plan; the owner's own case, a furniture firm with "a table and a
worker". One good chain that passes. The narrow tests, the social order's
end to end test with stand-ins, types of the packages touched,
`npm run -s pool:chk`, `node tools/check-lines.mjs`.

## Report

To the lead (the session that made you), by message: commit, checks with
their output, one chain printed whole for one piece, cost per order added,
and what is not covered.
