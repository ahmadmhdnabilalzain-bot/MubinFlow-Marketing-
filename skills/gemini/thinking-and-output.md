# Thinking levels and output limits

Verified: 2026-12-10. Pages: [S26][S42][S3][S29][S17][S13][S36]. How much
a Gemini model thinks, how long an answer may be, what both cost, and
the settings the product's adapters should send. Reading films is in
`watch-and-hear.md`; this file is the cost and limit side.

## The two controls

- `generation_config.thinking_level` sets how hard the model thinks.
  Thinking tokens are real tokens, billed at the output price [S26][S3].
- `generation_config.max_output_tokens` is a hard cut-off on thinking
  and answer together. It does not make the model think less [S26][S42].
- If the model reaches the cap while thinking, the interaction ends
  `incomplete` with a cut or empty answer, and the thinking is still
  billed [S26].
- To cut cost, lower `thinking_level`. A small `max_output_tokens`
  only truncates [S26][S42].
- `thinking_summaries` (`auto` or `none`) controls whether a summary
  comes back. You pay for the full thought either way, so hiding the
  summary saves nothing [S26].

## Levels by model [S26]

- Carbon: default `medium`; low, medium, high.
- Neon and Hydrogen: default `high`; low, medium, high, xhigh.
- `minimal` is not supported on any Gemini 4 model.
- Nano Banana 3: default `medium`; minimal, medium, high. A lite image
  model: minimal or high.
- `gemini-4-live`: its own scale (`minimal`, low, medium, high)
  (`live-api.md`) [S36].
- `xhigh` costs the most tokens and can overthink a simple extraction
  until it exhausts the cap [S26]. Never use it for viewing or
  extraction [judgment].

## Output limits [S26][S42]

- All four Gemini 4 models share one 1,048,576-token window across
  input, thinking and output.
- Default cap on a normal call: 65,536 tokens. A non-streaming call to
  Carbon stops at 32,768 per hop.
- Above 65,536 you need `background: true` or client-side continuation;
  the SDK continues for you. A background run may last 24 hours, and
  the answer's `usage` sums every hop [S42].
- Each hop re-reads everything before it as input; the page says
  implicit caching discounts the repeated part 95 percent. Total input
  tokens therefore overstate the real context [S42].
- Long decode is for hard proofs and code, not for marketing copy or
  film reading. The model ignores a length target such as "700,000
  words" [S42].
- An image model must not get `max_output_tokens`: it does not cap
  image tokens and can fail the call [S26].

## What it costs

Output USD per million: Hydrogen 7.50, Neon 15.00, Carbon 20.00 [S3].

- Worst case at the default cap: 65,536 tokens on Hydrogen is USD 0.49
  (AED 1.80); on Carbon USD 1.31 (AED 4.81). That is the price of one
  call that thinks to the limit [S3][judgment, arithmetic].
- A cap of 16,384 limits output cost to USD 0.123 on Hydrogen, 0.328 on
  Carbon [S3][judgment, arithmetic].
- The platform gives no table of tokens used per level. Measure on
  the product's own questions: run the same 20 films at `low`, `medium`
  and `high`, record `total_thought_tokens`, and pick the cheapest level
  whose recall holds (`viewer-method.md`) [judgment].
- Flex tier halves the price for work that can wait (`prices-and-quotas.md`).

## Settings the adapters should send [judgment]

The viewer (`packages/viewer-av`) sends neither today
(`adapters-today.md`). The code change belongs to a separate unit; these
are the values to build to.

1. `thinking_level`: `medium` as the default for a whole-film review on
   Hydrogen. Use `low` for a single-fact check (a price, a phone number,
   a disclaimer present or not). Use `high` for the second, stricter
   viewer and for disputed answers. Never `xhigh`, never leave it
   unset: Hydrogen defaults to `high`, the dearest sensible setting.
2. `max_output_tokens`: 16,384 for a review of up to 20 questions.
   The platform advises testing at 65,536 so a cap never cuts answers,
   then lowering [S26]. Test once at 65,536, record the largest
   `total_output_tokens` plus `total_thought_tokens`, and set the cap at
   twice that, not below 8,192.
3. Estimate with the same number: the cost ceiling must assume the cap
   the call sends. Today's estimate assumes 8,192 while no cap is sent.
4. `thinking_summaries`: `none`, because the viewer never shows them.
5. On `status: incomplete`, record the billed usage and return the
   fault. Do not repeat the call inside the adapter (one call, one
   charge); the planner may re-run once with a higher cap as a
   counted attempt.
6. Read `usage` (`total_input_tokens`, `total_output_tokens`,
   `total_thought_tokens`) and record cost "by usage", with the table
   estimate beside it. Flag a gap above 20 percent [S17].
7. Pictures (`google-image.ts`): keep `thinking_level: minimal` only
   where the model lists it; send no `max_output_tokens`.
8. Film (Omni): send neither; no thinking control is listed for
   Omni on the pages read (`omni-generate.md`).
9. Long transcripts: split by 30 minutes. If one answer must exceed
   65,536 tokens, use `background: true` with a higher cap; this is
   not for ordinary viewing.

## Failure modes

- Empty answer, status `incomplete`, bill present: cap too low for the
  level. Lower the level first, raise the cap second.
- Cost far above table: thinking tokens not in the estimate.
- Same prompt costs more after a model update: the default level of
  the model changed; pin the level in the call.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

Re-read 2026-12-14 [S17411]: Neon and Hydrogen default to `high`;
Carbon defaults to `medium`; `xhigh` is for hard multi-step work and
can exhaust `max_output_tokens` on simple tasks.

- A caption or short copy task: `minimal` or `low`.
- Checking a script against a brief: `medium`.
- A hard multi-step analysis where `high` fell short: `xhigh`, with
  a generous output cap.
- To cut cost: lower the level, not `max_output_tokens`; a small cap
  truncates and still bills.
