# site-workspace

The web developer agent makes a real site on its own: it writes source
files, starts from a starter in its packs, installs allowed npm
packages, runs a Vite build and gets a preview id the other tools look
at. The tool is `site_workspace` (handler:
`packages/marketing/.../toolhost-workspace.ts`; contract:
`packages/contract/src/marketing-tools-workspace.ts`).

## Parts

| File | What it does |
| --- | --- |
| `src/confine.ts` | path rules: no `..`, no absolute path, no link out |
| `src/tree.ts` | the files of one workspace: text only, count and size limits |
| `src/allowlist.json` | npm packages at exact versions; GSAP never (4dx) |
| `src/allowlist.ts` | checks a request and a `package.json` against it |
| `src/runner.ts` | the `BuildRunner` port and the fixed commands |
| `src/docker-runner.ts` | production runner: a throwaway container |
| `src/fake-runner.ts` | runner for tests |
| `src/service.ts` | the acts, the per-task counts, one act at a time |
| `src/seed.ts` | copy a starter from a pack, read-only through `PackAccess` |
| `src/previews.ts` | a built `dist/` copied under `pv_<24 hex>` |
| `src/preview-server.ts` | static server for the previews, tools only |

## Layout on the host

```text
<root>/<client>/<task>/files/    the workspace (what the agent sees)
<root>/<client>/<task>/state.json  per-task counts (not in the workspace)
<previewRoot>/<id>/site/         one preview, a copy of dist/
<previewRoot>/<id>/meta.json     its client and task
```

## The build sandbox

Each install and build is one `docker run --rm` of `node:22-slim`:
non-root user, `--read-only` root with a `/tmp` tmpfs, all capabilities
dropped, `no-new-privileges`, limits on CPU, memory, processes and
time, and only the workspace folder mounted at `/work`.

- install: `npm install --ignore-scripts` on a docker network whose
  only way out is the npm registry (made by the operator);
- build: `vite build --base ./` with `--network none`;
- the container's environment is the six variables written in
  `dockerArgs` and nothing else: no platform secret reaches it.

`vite.config.*` and the app's own code run in the build container
only, never on the host.

## Checks

```sh
pnpm --filter @payroll/marketing-site-workspace test
SITE_WORKSPACE_IT=1 pnpm --filter @payroll/marketing-site-workspace test
```

The second runs a real install and build on this machine, without the
container.
