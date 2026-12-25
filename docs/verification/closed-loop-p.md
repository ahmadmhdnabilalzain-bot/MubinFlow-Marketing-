# Closed loop, share P: live walk

25 December 2026. Unpaid. Real: the host, its database and queue, the
read-back step, the search order machine and its doors, and the site
audit over HTTP to a small local site. Stood in: the seats' words only,
scripted; no model was called. The read-back ran a paid logo order. The
search order's payment record was filed directly, as the machine tests
do.

Not walked live (covered by `talk-share-p.test.ts`): three rounds and
the ruling, lost runs, the old returned record.

```text
## read-back page
order started before the page: false
CALL client-onboarding: {"en":"A logo, ready Sunday.","ar":"شعار، جاهز 
الأحد."}
CALL account-manager: The client gave no day.
CALL client-onboarding: {"en":"A logo.","ar":"شعار."}
CALL account-manager: OK
talk demo-bakery/read-back/demo-bakery-2026-12-20-45d/1: confirmed
  account-manager ask: The client gave no day.
  client-onboarding answer: A logo. / شعار.
  account-manager confirm: OK
record: awaiting-client, page "A logo."
client messages with the page: 1
## search change set
CALL performance-lead: {"verdict":"returned","notes":["The title change is not 
grounded."]}
CALL seo-specialist: {"words":"Seen on the home page; kept.","drop":[]}
CALL performance-lead: {"verdict":"approved","notes":["Settled."]}
talk 00000000-0000-4000-8000-0000000000a1/change-set/1: confirmed
  performance-lead ask: The title change is not grounded.
  seo-specialist answer: Seen on the home page; kept.
  performance-lead confirm: Settled.
approval: approved by performance-lead
steps done: brief, readback, payment, audit-technical, audit-onpage, 
audit-local, audit-geo, themes, change-set, approval, preview
stuck: no; attempts {}
log: (nothing)
```
