# The install allowlist

Verified: 2026-12-15 against `packages/site-workspace/src/allowlist.json`.

`site_workspace` act `install` takes packages from this list only, at
an exact version. Nothing else is installed: no range, no tag, no git
address, no tarball.

## The rule

- Each package is `{ name, version }`; the version is three numbers
  such as `0.187.0`. `^1.2.3`, `latest` and `1.2` are refused.
- The name must be on the list and the version must be one listed for
  it. `three@0.186.0` is refused although `three` is listed.
- At most 15 packages in one call; at most 8 install calls a task.
- GSAP and every `@gsap/` package are never installed, whatever a
  starter or a file says. Use Motion, Lenis, CSS scroll-driven
  animation or Theatre.js.
- `package.json` may hold only `name`, `version`, `private`, `type`,
  `description`, `scripts`, `dependencies`, `devDependencies`, and
  every package in it is checked the same way.
- A lockfile must be `package-lock.json` (version 2 or 3) naming only
  tarballs of the npm registry with a checksum. `npm-shrinkwrap.json`
  is refused. With a lockfile and no packages named, the install
  runs from the lockfile.
- `vite`, `@vitejs/plugin-react` and `typescript` go to
  `devDependencies`; the rest to `dependencies`.

## The names and versions

The first version of each is the newest.

| Package | Versions |
| --- | --- |
| `three` | 0.187.0 |
| `@react-three/fiber` | 9.8.2, 9.1.2 |
| `@react-three/drei` | 10.7.9, 10.0.7 |
| `@react-three/postprocessing` | 3.2.2, 3.0.4 |
| `postprocessing` | 6.39.6 |
| `@dimforge/rapier3d-compat` | 0.19.3 |
| `opentype.js` | 2.0.2, 1.3.4 |
| `lenis` | 1.3.30 |
| `motion` | 15.0.2, 12.23.24, 12.43.0 |
| `@theatre/core` | 0.7.2 |
| `@theatre/studio` | 0.7.2 |
| `vite` | 8.4.3, 7.2.2, 5.4.11 |
| `@vitejs/plugin-react` | 6.3.1, 5.1.0, 4.3.4 |
| `react` | 19.3.1, 19.2.0, 19.1.0 |
| `react-dom` | 19.3.1, 19.2.0, 19.1.0 |
| `typescript` | 7.0.2, 5.9.3 |
| `@fontsource-variable/bricolage-grotesque` | 5.2.5 |
| `@fontsource-variable/noto-kufi-arabic` | 5.2.5 |

A starter's own `package.json` names versions from this list. Read it
before you add a package, and keep the versions it already holds.

## When a package is not here

Refused as `action-refused`: `<name> is not on the allowlist` or
`<name> is allowed at exactly <versions>, not <version>`. Do the
work without the package, or write in your report "not built: needs
<name>" so the lead can decide. Never write the code of a package
into the workspace as if it were installed.

See the [workspace page](site-workspace.md) for the other acts.
