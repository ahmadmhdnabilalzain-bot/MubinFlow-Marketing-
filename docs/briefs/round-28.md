ROLE: WORKER

# Brief: round 28 (the product's name and home)

Owner decision (`LEDGER.md` 4du): the product is "MubinFlow -
Marketing" and runs on www.mubinflow.ae as an extension of the main
MubinFlow app, at the path `/marketing`.

## Rules

- Touch only the files named. Lines at most 80 characters, files
  about 300 lines. British spelling. No claim of compliance.
- Agent and reader user-agent strings (`MubinFlowReader`,
  `MubinFlow-SiteLook`) stay as they are: sites may already know them.
- Time limit 90 minutes. Branch `claude/r28-na1`. Push only there; no
  pull request. Report to session `session_013JoX2f6CmJZ8tHqNeYqcwr`
  with `send_message`: what you built, the checks and results, and
  what is not done.

## NA1. Name and path

Decisions, made:

- Display name: "MubinFlow - Marketing" in English and
  "مبين فلو - التسويق" in Arabic, marked `[AU]` in a comment or
  note where the repository marks Arabic for the attested-usage
  check. The short brand "MubinFlow" / "مبين فلو" stays where it
  names the parent app (for example the title template and sign-in).
- The web app (`apps/web`) is served under a base path read from
  `MARKETING_BASE_PATH`, default `/marketing`; an empty value serves
  it at the root. Every link, redirect, asset, API route, cookie path
  and sign-in return address must work under the base path. Use
  Next.js `basePath`; fix any hard-coded absolute path you find.
- Places to change: `apps/web/next.config.ts`,
  `apps/web/src/app/layout.tsx`, `apps/web/src/messages/en.json` and
  `ar.json` (the `brand` keys for the product), any file in
  `apps/web/src` with a hard-coded root path, the web app's tests,
  `README.md` and `docs/link/mubinflow.md` (a short section: the
  product name, that it is an app extension on www.mubinflow.ae at
  `/marketing`, and that sign-in and accounts are shared with the
  main app when linked), and the first paragraph of `CLAUDE.md` (the
  name only).
- Do not change emails, invoices or other packages in this unit;
  list in your report every other place the old name "MubinFlow
  Marketing" appears.

Checks: in `apps/web`, `npm run -s typecheck` and `npx vitest run`;
root `npm run typecheck`; `node tools/check-lines.mjs`; a build of the
web app with the default base path, and a request to `/marketing`
and one page under it on the built server, if the build runs here.
