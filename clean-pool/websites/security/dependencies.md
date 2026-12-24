# Packages the site depends on

A plain HTML, CSS and script site with `three` has almost none. Keep it so.
- New package: only by the kit page's rule (`../kit/`). Exact version, lock
  file committed, licence read at its source.
- Look before adding: who keeps it, last release, known holes. Check the name
  letter by letter; a near-name is a known trick.
- Before delivery, in the project: `pnpm audit --prod`. High or critical in
  anything that ships or runs on the client's host is fixed or the package is
  replaced; each other one is written down with why it cannot reach the site.
- `pnpm install --frozen-lockfile` in every build.
- Ship built files only: no `node_modules`, `package.json` or source maps
  (`checking.md`).
- Tell the client, in the hand-over, that a server part needs its packages
  updated, and who will do it.

`pnpm audit` needs the lock file and the registry; it was run here on this
repository. It knows only what has been reported.
