# W-REACH-WEB-ASSEMBLE live run (R2)

`run/` is the run described in `docs/verification/w-reach-web-assemble.txt`:
a stand-in order (fictional business) taken through the flow's port at
its build step with a real Sonnet draft; the assembled page is in
`run/order/build/`, six unjudged screenshots in `run/shots/`, the usage
line in `run/jobs/`. `output.txt` is the run's own output.
Rerun: `node --import tsx tools/web-assemble-live.mjs lab/reach/web-assemble/run`
(`--stub` uses a hand-made draft to try the gates without a model call).
