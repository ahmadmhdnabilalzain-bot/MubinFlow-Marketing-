ROLE: WORKER

# W-WEB200: grade the owner's 200-point checklist, with evidence

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

The owner (LEDGER 4xn) sent a 200-point website checklist and asked
"do we have these?". There are two checklists:
docs/briefs/attachments/web-200.md (points 1-200) and
docs/briefs/attachments/web-200b.md (build practice, B1-B155).
The owner also asked: "is there any contradiction with our
pool?" This unit is an audit only: read
and measure, change no product code.

## Your side

The message that started you names your side:
- side `service`: the sites the website service builds for clients
  (the build, bake and QA steps: tools/lib/web-*.mjs, site-runtime,
  ui-library, web-blocks, the site QA gate, the delivered zip or
  hosting handover). Measure on a real built site: build the newest
  website order fixture the website-order proof uses, serve it
  locally, and run Lighthouse (Chromium is at /opt/pw-browsers/
  chromium) plus header and HTML checks on it.
- side `platform`: our own app and servers (apps/web, packages/
  host-prod and its Dockerfile, worker-service, the database code,
  .github/workflows, the Render staging service
  mubinflow-marketing-staging.onrender.com: read its response headers
  with curl, change nothing on Render).

- side `pool`: no measuring. Compare every point of both lists with
  our own rules: the website service's knowledge (the website segment
  of the pool, pool/website/** and the skills it is built from, see
  org/knowledge-pool.json), the web standards in docs/standards, and
  LEDGER.md. For each point: agrees, conflicts (quote both sides with
  file:line), or silent (our pool says nothing). Known rules to weigh:
  UAE only (4fq), so GDPR, CCPA and other foreign laws become the UAE
  equivalent or nothing; no compliance or certification claim anywhere
  (WCAG, PCI-DSS wording); no prices (4ro); files under ~300 lines;
  the 4sd design bans; the cinematic, 3D and motion work the pool
  teaches against the performance limits in the lists. For each
  conflict recommend which side should win and why. Write
  docs/verification/web200-pool.md.

## Do (sides service and platform)

For every point of both lists (1-200 and B1-B155) write one row:
id, grade (present,
partial, missing, n/a), evidence (file:line, a command and its
output, or a measured number), and for partial or missing the
smallest fix and its size (S under 1 hour, M under half a day,
L more). n/a needs a reason (for example: no shop, so 180-185 n/a for
the service unless a client site has one). Be strict: present means
you saw it work or saw the code that does it, not a comment.

Write docs/verification/web200-<side>.md (the table, grouped by the
ten sections, then a summary: counts per grade, and the missing and
partial points ranked by risk to a launch on Wednesday 23 December).

## Rules

No price anywhere (4ro). No compliance or certification claims in
what you write. UAE only. No paid calls. Do not deploy or change any
host, DNS or account.

## Checks and branch

check-lines on your file. Branch `claude/w-web200-<side>`, from
`origin/claude/magical-wright-yhgtbn`; push there only; no pull
request. Time limit 90 minutes. Report by send_message to the lead:
the counts and the top 15 gaps with their fix sizes.
