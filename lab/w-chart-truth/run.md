# Live run: chart from probes (4ln)

Run on 2026-12-16, branch claude/w-chart-truth, cost 0 USD (no paid call).

Commands: `node tools/flow-map.mjs`, `node tools/flow-map-html.mjs`,
`node tools/flow-map.mjs --check`. Screenshots: `desktop.png`,
`phone.png` (Playwright on the file; `tools/capture.mjs` refuses file://
and local addresses, so it could not be used). No horizontal scroll at 390px.
Fault proofs: `faults.sh`, output in `faults.txt`.

## Steps

- 1 sign-up: partial (2/3 requirements proven)
- 2 intake: partial (7/8 requirements proven)
- 3 strategy-chain: proven (1/1 requirements proven)
- 4 council: partial (1/3 requirements proven)
- 5 concepts: proven (2/2 requirements proven)
- 6 pictures: proven (2/2 requirements proven)
- 7 client-pick: proven (1/1 requirements proven)
- 8 motion-choice: proven (1/1 requirements proven)
- 9 payment: partial (1/3 requirements proven)
- 10 details: proven (1/1 requirements proven)
- 11 motion: proven (1/1 requirements proven)
- 12 build: proven (1/1 requirements proven)
- 13 hosting: proven (2/2 requirements proven)
- 14 adjustments: partial (1/2 requirements proven)
- 15 live-deploy: proven (3/3 requirements proven)

## Gaps the code reports

- sign-up [4lm 1]: 4lm 1: the service pick is a list of one ("website") in the contract; no test proves a pick
- intake [4lu]: 4lu: no gate holds the website job until a logo job is delivered
- intake: tools/visual-flow.mjs does not run this step through the step loop; only static checks apply
- strategy-chain: tools/visual-flow.mjs does not run this step through the step loop; only static checks apply
- council [4lm 3]: 4lm 3: no code runs the council; the record is checked after the fact (councilProblems) but nothing makes the calls
- council [4lp]: every member carries the shared website pack: pack skills/website-guide: not built
- payment [4lo]: 4lo: the build gate reads a paid flag that `visual-flow paid` sets by hand; no code connects a paid service order (marketingOrderPay) to it
- payment [4lt]: 4lt: metered calls carry a job number, not an order id, and the margin report is per piece and per client; no margin per order yet
- details: tools/visual-flow.mjs does not run this step through the step loop; only static checks apply
- build: tools/visual-flow.mjs does not run this step through the step loop; only static checks apply
- adjustments [4lo]: 4lo: no chat code takes a client's adjustment request and has an agent fix it; rounds are recorded by hand
- live-deploy: tools/visual-flow.mjs does not run this step through the step loop; only static checks apply
- document-shapes: a role loads skills/document-shapes, which org/packs.json does not list: not validated
- studio-catalogue: a role loads skills/studio-catalogue, which org/packs.json does not list: not validated
- external/_bridge: a role loads skills/external/_bridge, which org/packs.json does not list: not validated
- external/explainer-default: a role loads skills/external/explainer-default, which org/packs.json does not list: not validated
- external/explainer-engaging: a role loads skills/external/explainer-engaging, which org/packs.json does not list: not validated
- external/explainer-high-energy: a role loads skills/external/explainer-high-energy, which org/packs.json does not list: not validated
- external/lottiefiles-motion-design: a role loads skills/external/lottiefiles-motion-design, which org/packs.json does not list: not validated
- external/product-launch-motion: a role loads skills/external/product-launch-motion, which org/packs.json does not list: not validated
- external/sound-effects: a role loads skills/external/sound-effects, which org/packs.json does not list: not validated
- account-manager: account-manager does not carry the shared website-guide pack (4lp): it is not listed or not built
- arabic-editor: arabic-editor does not carry the shared website-guide pack (4lp): it is not listed or not built
- client-onboarding: client-onboarding does not carry the shared website-guide pack (4lp): it is not listed or not built
- copywriter: copywriter does not carry the shared website-guide pack (4lp): it is not listed or not built
- creative-director: creative-director does not carry the shared website-guide pack (4lp): it is not listed or not built
- cro-specialist: cro-specialist does not carry the shared website-guide pack (4lp): it is not listed or not built
- generation-specialist: generation-specialist does not carry the shared website-guide pack (4lp): it is not listed or not built
- graphic-designer: graphic-designer does not carry the shared website-guide pack (4lp): it is not listed or not built
- gulf-reader: gulf-reader does not carry the shared website-guide pack (4lp): it is not listed or not built
- marketing-strategist: marketing-strategist does not carry the shared website-guide pack (4lp): it is not listed or not built
- operations-manager: operations-manager does not carry the shared website-guide pack (4lp): it is not listed or not built
- project-manager: project-manager does not carry the shared website-guide pack (4lp): it is not listed or not built
- quality-reviewer: quality-reviewer does not carry the shared website-guide pack (4lp): it is not listed or not built
- seo-specialist: seo-specialist does not carry the shared website-guide pack (4lp): it is not listed or not built
- web-developer: web-developer does not carry the shared website-guide pack (4lp): it is not listed or not built
