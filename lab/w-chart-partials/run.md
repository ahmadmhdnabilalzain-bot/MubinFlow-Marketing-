# Live run: the hosting next step and the chart's ten partial steps

Run 2026-12-17, branch claude/w-chart-partials. Cost 0 USD (no paid
call). Files: live-run.ts, live-run.txt (its output), faults.sh and
faults.txt (planted faults).

## Hosting next step, real tools (live-run.txt)

`marketingHostingNext` with the real HTTPS and DNS-over-HTTPS reads, a
made-up job in a memory store. Read-only: no DNS change was made to any
domain and no provider apply address was called.

- A GoDaddy domain (name servers at domaincontrol.com): the account
  manager receives the answer; the web developer prepares the route and
  serves the 7-step GoDaddy guide; the route is manual steps (GoDaddy
  gives no per-domain access); the connect path asks for the GoDaddy
  DNS key through the secure form.
- A Cloudflare domain (name servers at *.ns.cloudflare.com): the route
  is the scoped token link, the 6-step Cloudflare guide, one zone token.

Finding: for a GoDaddy answer `connectPath` also asks for a cPanel
token (its file-host table maps godaddy to cPanel, marked unverified in
site-deploy). Left as it was; not in this unit's scope.

## The chart

49 of 49 nodes proven (was 39). Each of the ten reads its agents from
code (tools/lib/flow-agent-code.mjs): the step-agent table, the guide
builder's roles, the floor seat. A name the code does not call is
refused and the node goes red. faults.txt: five planted faults, each
seen to fail, then removed and seen to pass.
