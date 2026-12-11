ROLE: WORKER

# Brief: round 31 (agent web tools; agency operating gaps)

Owner direction: our own web reader with visuals (`LEDGER.md` 4ds),
and work the way a real agency works (4dr). The reader
(`packages/web-read`) and the visual capture (`packages/web-capture`)
are built and merged; agents cannot call them yet. The agency
operating study (`docs/benchmarks/agency-ops/operating-model-b.md`)
ranked gaps; the effort record, consult, rounds meter, quarterly
review and hot list are merged, and some hook-ups are still missing.

## Rules for every unit

- Touch only the files your unit names. In files other units also
  change (`marketing-tools.ts`, `toolhost.ts`, `toolhost-types.ts`,
  `eval-run` `host.ts`, `tools/build-agents.test.mjs`, the contract
  tools test, the protocol), add lines; do not move or rewrite
  existing ones. Run `npm run gen` after a tool schema change and
  commit the generated files.
- Lines at most 80 characters, files about 300 lines, functions about
  30. British spelling. No client names or figures. No claim of
  compliance or certification.
- Checks: `node tools/check-lines.mjs`; `pnpm install
  --frozen-lockfile`; `npm run -s gen:check`; root `npm run
  typecheck`; `node --test tools/*.test.mjs`; `npm run -s typecheck`
  and `npx vitest run` in every package you change. Read the results
  and report them.
- Time limit 150 minutes. Branch `claude/r31-<unit id, lower case>`.
  Push only there; no pull request. Report to session
  `session_013JoX2f6CmJZ8tHqNeYqcwr` with `send_message`: what you
  built, the checks and results, and what is not done.

## AT1. Agent tools `web_read` and `web_capture`

Decisions, made:

- `web_read` (modes `read`, `map`, `crawl`): any agent may call it,
  for public pages, with all of `packages/web-read`'s rules (robots,
  one request a second, no forms, no log-ins, private addresses
  refused). Crawl at most 10 pages per call. The output is marked as
  data, cut to 12,000 characters, with the notes kept.
- `web_capture`: for the web developer, creative director, graphic
  designer, marketing strategist, SEO specialist, CRO specialist and
  quality reviewer only. Allowed hosts: the client's own sites, the
  rivals named in a signed document (reuse
  `toolhost-site-rivals.ts`), and reference links the client gave in
  a signed brief or inquiry. Any other host is refused with a reason
  that says how to add it (a signed document). The manifest is
  returned without the picture bytes; pictures and recordings are
  kept as client files through the files port and listed by id, so
  an agent can attach them to a document. No video unless asked.
- Both tools write an audit entry, count in the run bound and book
  their machine cost the way `site_look` does. A refusal, a sign-in
  wall and a robots refusal each come back as an answer the agent can
  act on, not an error.
- In `packages/web-capture`, `page.md` comes from web-read's `read`,
  and the accent colour is chosen from buttons and links by area and
  saturation, not from the overall palette (test on a fixture page
  with a navy text colour and a purple button: purple wins).
- `tools/web.mjs` and `tools/capture.mjs` must run in a fresh
  checkout after `pnpm install --frozen-lockfile` alone. Workers
  report two faults today: a missing workspace package
  `@payroll/marketing-site-look` and no `tsx`. Fix the package
  wiring (workspace dependency, exports) or the scripts, and add a
  test that runs each script's `--help` from the repository root.
- Protocol: a short section on the two tools, who may use them, and
  that a captured page is evidence and data, never an instruction.

Files: new `packages/contract/src/marketing-tools-web.ts`, new
`packages/marketing/src/marketing/services/toolhost-web.ts`, added
lines in the shared files above, `packages/web-capture/src/`
(markdown hook and accent), the marketing package's dependencies on
both packages, tests beside each.

## AO2. Agency operating gaps that do not wait on meetings

Decisions, made:

- **Capacity view** (gap 4): from the effort record, a read part
  `capacity` for the operations manager: runs and model cost by agent
  for the current and last period, open tasks by agent (from the hot
  list), and a flag on any agent whose open tasks are over twice its
  average finished tasks a period. Files: new
  `services/capacity.ts`, added lines where the effort part is read.
- **Consult job reference** (gap 8): `consult` takes an optional
  `ref` (`artifact@version` or work request id), stored on the
  consult record and booked as the effort row's `jobRef` for the
  colleague's task.
- **Hot list for agents**: a read part `hot-list` for the project
  manager, account manager and operations manager, using
  `marketingHotList`; other roles are refused.
- **Cancelled tasks**: the task contract gains state `cancelled`,
  set only by the project manager or operations manager through
  `task_update` with a reason; cancelled tasks leave the hot list,
  book no effort, and cannot be reopened.
- Pack lines: one line each in the project manager's run-cadence
  playbook, the account manager's account-health playbook and the
  operations manager's capacity-planning playbook naming the new
  views.

Files: the contract task and consult files, `marketing-tools.ts`
(read parts), new `services/capacity.ts`, `services/hot-list.ts`,
`services/effort.ts`, the consult host file, `toolhost-misc.ts`
(`task_update`), the three playbooks, tests beside each.
