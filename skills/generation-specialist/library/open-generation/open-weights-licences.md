# Open-weights licences: the gate before any model is used for a client

Read before a model is chosen, and again before delivery, because a
licence differs between code and weights and changes by version. This is
a reading aid, not legal advice and not a claim of compliance; the
managing-director agent settles when a licence is unclear (asked through
the Creative Director). Read 2026-12-14. Tags: [S#] source; [judgment]
pack rule; [unverified] not read in full.

## What was run, and what was not

- Read in full from the licence file: the Wan2.1 Apache text [S7411], the
  LTX-2.x Community License (the revenue clause) [S7413], the
  HunyuanVideo-1.5 licence (territory, acceptable use) [S7415], the
  Stability AI Community License [S7418], Hunyuan3D 2.1 [S7424].
- Read from the model card or README only: FLUX.1 [dev] and FLUX.2 [dev]
  [S7416] [S7417] (the licence file itself returned an access error);
  Wan2.2's statement of Apache 2.0 [S7410]; TRELLIS (MIT, code only)
  [S7425]; Real-ESRGAN (BSD-3, code only) [S7426].
- Nothing was run [not run]: no script reads a licence; the gate is a
  person's check, recorded.

## 1. The table

- Wan2.2: Apache 2.0, no rights claimed over output [S7410]. Use:
  allowed; keep the notice.
- LTX-2.5 weights: community licence; entities with annual revenue of
  USD 10,000,000 or more (affiliates counted) need a paid licence
  [S7413]. Use: check the client's and the agency's group revenue; hold
  if near.
- HunyuanVideo-1.5: territory-limited licence, the UAE inside it,
  acceptable-use policy, extra terms above 100 million monthly users
  [S7415]. Use: allowed in the UAE on the date read; deliver only inside
  the territory.
- FLUX.1 [dev] and FLUX.2 [dev]: non-commercial licence for the weights;
  outputs usable commercially "as described in the licence" [S7416]
  [S7417]. Use: hold; the managing-director agent reads the licence
  file, or use the hosted route.
- Stable Diffusion family: community licence, free up to USD 1,000,000
  annual revenue, affiliates counted [S7418]. Use: check revenue and the
  attribution duty.
- Hunyuan3D 2.1: territory-limited licence of the same form [S7424].
  Use: as the Hunyuan video row.
- TRELLIS and Real-ESRGAN: MIT and BSD-3 for the code; the weights'
  terms are [unverified]. Use: hold until the weight terms are read.

Note: code and weights have separate licences. LTX's repository code is
Apache 2.0 but the weights are not [S7412]. Every row is as read on the
date above; re-read at each job.

## 2. The gate, as rules

1. Read the licence file for the exact version, not the banner.
2. Find the revenue, user-count and territory clauses; compare them to the
   client and to the agency's group.
3. Find the acceptable-use list; a brief for a regulated product (clinic,
   finance) may fall inside a prohibition.
4. Find what the licence says about the output, a derivative (a LoRA)
   and a service. A LoRA on a licensed base inherits the base's terms.
5. Log: model, version, file, date read, clause, decision, who decided.
6. When unclear or the row says hold: the Creative Director takes it to
   the managing-director agent, which settles before any paid GPU time
   (money and legal exposure).

Trap: "open" and "free for commercial work" are different claims. Trap:
a community fine-tune carries its base model's licence, and often adds
its own. Trap: a licence can change between versions; the LTX licence was
amended on 11 November 2026 [S7413].

## 3. Choosing

- A permissive licence (Apache 2.0, MIT) fits any client job; confirm the
  weights, not just the code.
- A revenue-gated community licence fits small clients under the cap and
  does not fit a group above it; group revenue counts, not the brand's.
- A non-commercial licence does not fit a paid job without a commercial
  licence or the hosted route; the agency does not buy it unasked.
- Why not "use it and ask later": a client's campaign withdrawn after
  launch costs far more than an hour's reading.

## Decision rule

Read the licence of the exact weights file on the day, not the
code's. If the licence cannot be read, or is non-commercial and the
job is paid, the model is not in the plan: the hosted route or a
shoot is. If it is unclear after reading, the Creative Director
takes it to the managing-director agent, which settles it before the
first run.

## Traps

- A fine-tune inherits the base model's licence terms.
- A hub page that says "open" with a licence that is not.
- A licence read once for a version that has since changed.
