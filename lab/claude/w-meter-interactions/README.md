# Live run, 2026-12-17: the Interactions route and the alias

The removed `live.mjs` made one nano-banana-3 still life (1K, no people, no text)
through `gatedFetch` in job INT-meter-ix (cap USD 2), first on
`/v1beta/interactions`, then on `:generateContent`. `usage.jsonl` is the
job's whole log, nothing removed.

- Interactions: model `gemini-nano-banana-3`, kind pictures, rows
  `google/nano-banana-3:*`, cost 0.036273 (32 in, 1120 image, 350
  thought tokens), held at 0.0374 before it was sent.
- generateContent: same rows, cost 0.038124 (31 in, 1120 image, 597
  thought tokens).
- The extra pending lines and the one `ok ... unknown` line are three
  retries of the generateContent call: node's own fetch crashed on this
  sandbox's proxy (undici assert) and my first curl wrapper misread the
  answer. They stay in the log: each is held at 0.0374 and may have
  been billed. Total spend about 0.19 USD at worst.
