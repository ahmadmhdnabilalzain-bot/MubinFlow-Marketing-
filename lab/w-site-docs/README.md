# The documents a website build needs (W-SITE-DOCS)

Proof: `node --import tsx lab/w-site-docs/proof.mjs`, output in
`proof-output.txt`. It runs on a copy of the order with free stand-ins;
each step is its own process, so state carries on from disk only. The
signed website-concept is stood in from the picked card (signing it is
other work), and the lift entries live only in the proof's memory.

`samples/` holds the four documents it made, the brief as version 2,
rebuilt from the returned version 1. English and Arabic page text and the
answers to the review points are stand-in filler, not site copy.

One source rule: the latest signed client brief with its amendments,
then the picked concept, then the intake for what neither says. Before
any review, `site-guard.mjs` refuses a document that leaves out a page,
section, footer line, ban or live product the signed brief names.
