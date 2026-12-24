# Build tools, packages and environment variables

Verified: 2026-12-13 (Vite, npm documentation read; builds run here).

Use when: setting up or reviewing a project's build, dependencies and secrets; a
bundle is large; a secret may have reached the browser; an install behaves
differently on two machines. Not for: delivery policy (see
[delivery pipeline policy](../../frameworks/delivery-pipeline-policy.md)), image
and font weight (see [media and fonts](../../frameworks/media-and-fonts.md)).

Map: bundler from "Vite"; secrets from "Environment variables"; packages
from "Dependencies"; size from "Bundle size"; the choice from "Choosing".

## Vite

- Rule: the production bundle targets the browsers that are Baseline
  Widely Available as of a date fixed for each major release; change it
  with `build.target`, whose lowest value is `es2015`. Vite still needs
  native ES module dynamic import and `import.meta`. [S5418]
- Starting point: keep the default target, add `browserslist` only if
  analytics show visitors on older browsers, and test the lowest browser
  the client names.
- Trap: a lower `build.target` does not add polyfills; it only changes
  syntax. A missing API still fails. Add the polyfill or drop the
  feature. [judgment]
- Trap: dev and production differ (dev serves modules unbundled). Always
  test the built output (`site_workspace`, `act` = build, then
  preview) before saying a page works.
- Ran here (Vite 8.4.2): a two-file app built in about 50 ms, and a
  dynamic `import("./big.js")` became its own chunk
  (`big-*.js`, loaded only on demand).

## Environment variables

- Rule: in Vite, only variables with the `VITE_` prefix are exposed to
  client code, and they are written into the bundle. Never give the
  prefix to a secret. [S5419]
- Ran here: with `.env` holding `VITE_PUBLIC_KEY`, `VITE_SECRET_TOKEN`
  and `DB_PASSWORD`, the built `index-*.js` contained the
  `VITE_SECRET_TOKEN` value and not `DB_PASSWORD`. The prefix, not the
  word "secret", decides. Search a build with
  `grep -r "<value>" dist/` before every launch.
- Starting point: public values (a map key restricted by domain, a
  public analytics id) take the prefix; everything else lives on the
  server (a function, a form proxy) and is read at run time.
- Trap: a `.env` committed to a public repository. Commit `.env.example`
  with names only; add `.env*` to `.gitignore`; rotate any value that
  was ever committed. [judgment]
- Trap: the same name differs by host. Next.js uses `NEXT_PUBLIC_`,
  Astro `PUBLIC_`; read the framework's page and put the rule in the
  hand-over.

## Dependencies

- Rule: install in CI from the lock file with the clean-install
  command (see the reference block below). It requires a lock file,
  errors if `package.json` and the lock disagree, never writes
  either, and removes any existing `node_modules` first. [S5420]
- Commit the lock file. Use one package manager per project and state
  it in the README and the `packageManager` field. [judgment]
- Put the dependency audit in the pipeline and fail the build at
  level `high` for production dependencies; the audit's fix option
  changes the tree, so review the diff. [S5421]
- Starting point: pin the Node version (`.nvmrc` or `engines`),
  update dependencies on a schedule (monthly) in one pull request, not
  with every feature (our own site; a client's is theirs, 4rz).
- Trap: a plain install in CI quietly updates the lock and builds
  something nobody reviewed. Use the clean install.
- Rule: every added package gets one line in the build note: why it
  is needed, its installed size, its licence, the date of its last
  release, and what it replaces. No reason, no package. Check the
  licence is permissive for paid client work (see
  [licence traps](../craft/licence-traps.md)). [judgment]
- Trap: a "left-pad" style tiny dependency for a one-line job. Each
  dependency is code you ship and patch. Prefer the platform feature
  (`fetch`, `structuredClone`, `Intl`) first. [judgment]
- Trap: install scripts run code. Review a new package's maintainers, downloads
  and last release before adding it; see
  [vet an app or plugin](../../playbooks/vet-app-or-plugin.md).

## Bundle size

- Rule: measure before cutting. Build, read the size table the
  bundler prints, then open the bundle analyser for the chunk that is
  too big. [judgment]
- Starting point: route-level code splitting with dynamic `import()`;
  load heavy libraries (3D, charts, rich text editors) only on the
  route or interaction that needs them; import the function, not the
  library (`import debounce from "lodash-es/debounce"`).
- Budget: compare against the script budget in the
  [performance budget](../../frameworks/performance-budget.md); a marketing page
  that ships more script than that has a design problem, not a bundler problem.
- Trap: a barrel file (`index.ts` re-exporting everything) can pull
  the whole package into a chunk. Import from the module path when the
  analyser shows it.

## Choosing

- Vite: fits a single-page app, a widget, a library, an Astro or
  SvelteKit base. Misfit: a WordPress theme with three scripts (a build
  step the next editor cannot run).
- The framework's own build (Next.js, Astro): fits when the framework
  is already chosen. Do not add a second bundler beside it.
- No bundler (native modules, one file): fits a landing page. Misfit:
  anything needing TypeScript or npm packages.
- Esbuild or a task runner script: fits a theme that must compile one
  CSS and one JS file. Misfit: a team that needs hot reload and a
  plugin ecosystem.

## Pipeline commands (reference)

The client's pipeline runs these; the agent writes them into the
workflow file with `site_workspace` and never runs them.

```sh reference
npm ci
npm audit --omit=dev --audit-level=high
npm run build
```

## Quality gate

Done when `site_workspace` (`act` = install, then build) builds a clean
copy; the Node version is pinned; the dependency audit for production
dependencies passes at `high`; a grep of `dist/` finds no secret value; and the
largest chunk
is named in the hand-over with its size.
