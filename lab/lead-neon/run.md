# Neon switch: live run (17 Dec 2026, LEDGER 4mk)

Command (job INT-lead-neon, cap USD 0.20 in `jobs/.../order-file`):

    MF_JOBS_ROOT=lab/lead-neon/jobs NODE_USE_ENV_PROXY=1 \
    node --import tsx tools/gemini-review.mjs --role creative-director \
      --job INT-lead-neon --step website-concept \
      --task lab/lead-neon/task.md --kit route \
      --business lab/lead-neon/business-read.md \
      --media packages/vector-kit/.cache/out/mubinflow-latin/\
    mubinflow-latin-80.png --out lab/lead-neon/review.md

Result: `review.md` ends with `Model: gemini-4-neon`, 27900 in, 111 out,
9863 thinking tokens, `Cost: USD 0.2333` (metered into
`jobs/.../usage.jsonl` through tools/lib/usage.mjs). The cost is above
the earlier carbon run (USD 0.0213) because the route kit sends 17
files and neon thought for about 9,900 tokens.

`review.md` is now the judgement file the flow tests use.
