# A job's prompts as one set (5bq, 4ty, 4tz)

One write and one reading for up to twenty pictures, a record each; a
record whose quoted lines are refused is asked for again alone.

    node tools/prompt-set.mjs <set.json> --estimate
    node tools/prompt-set.mjs <set.json> [--model id]

Then, in the process that pays, `fileSet(records.prompts)` from
`tools/lib/prompt-set.mjs` before the pictures are asked for, under the
same job number.

The writer's cached text holds the picked model's guide pages, the
realism guide and the lines that bind every film and picture (about
41,000 characters for Nano Banana 3); the brand and brief follow. The
agency's other rules no longer ride on a maker write (`media_make` and
this command). The card and concept preview roads are unchanged.

## Estimate, `prompt-set/furniture.json` (five pictures, no call made)

- claude-opus-5-6: 0.28 US dollars, 0.056 a prompt
- claude-sonnet-5-6: 0.14 US dollars, 0.028 a prompt

## Not yet run

The live set on both models has not been run: no actual cost or output is
filed, so the seat's model is unchanged. Tests are with stand-ins:
`tools/prompt-set.test.mjs`.
