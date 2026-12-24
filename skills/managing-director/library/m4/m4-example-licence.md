# Example: Noor Digital reads six licences

Verified: 2026-12-14

Advice only: we sell no hosting. Invented agency: Noor Digital, Dubai, nine
people. It wants to offer
clients a hosted booking-and-reminder service built on a workflow tool,
modify its project tool, and put its own logo on a signature tool. The
managing director fills the plan and runs
`scripts/tool-fit.mjs example.json` on this input:

```json
{"plan":{"forClients":true,"modify":true,"resell":false,
"needEe":false,"removeBranding":true},
"tools":[
{"name":"Plane","kind":"network-copyleft"},
{"name":"OpenProject","kind":"copyleft"},
{"name":"n8n","kind":"source-available","eeParts":true},
{"name":"Activepieces","kind":"permissive","eeParts":true},
{"name":"DocuSeal","kind":"network-copyleft","attribution":true,
"eeParts":true},
{"name":"Uptime Kuma","kind":"permissive"}]}
```

The script prints: Plane check; OpenProject ok; n8n stop; Activepieces
ok; DocuSeal stop; Uptime Kuma ok.

## What the managing director does with it

- Plane: check. Changed code served to users over a network must be
  offered to them as source. Decision: do not modify Plane; use its
  settings and API instead, so nothing needs offering.
- n8n: stop for the client service. Its licence limits use to the
  agency's own internal business [S10372]. The agency may keep n8n for
  its own automations; the client service moves to Activepieces, whose
  community edition is MIT [S10369], after its `ee` folders are checked
  for the features the service needs.
- DocuSeal: stop for the logo. White-label is a paid feature and the
  free build keeps the attribution on screen [S10307]. Decision: keep
  the attribution; a paid plan needs the owner.
- OpenProject, Uptime Kuma: ok.

Not done: nothing was installed or bought; the decision memo to the
owner lists the two paid items (a possible DocuSeal plan, a server for
the client service) with costs read from the vendors' pages on the day.
