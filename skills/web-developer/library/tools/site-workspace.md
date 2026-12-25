# `site_workspace`: write, build and preview a site

Verified: 2026-12-15 against the contract, the tool host and the
workspace package.

Use it to write the site's files, install the allowed packages, build
with Vite and open a preview that the other tools can look at. Only
the web developer calls it. It reaches no client site, publishes
nothing and sends nothing: client-facing staging stays with the
release step.

If no workspace is connected the answer is `not-connected`: write the
site as a document and say that nothing was built.

## One call, one act

The ask is `{ act, ... }`; each act takes only its own fields. Every
answer carries `act`, `call` (the number of this call) and
`callsLeft`.

| act | fields | what it does |
| --- | --- | --- |
| `write` | `path`, `content` | one text file, at most 200,000 chars |
| `read` | `path` | one text file |
| `list` | `dir` (optional) | files and bytes held, 500 names at most |
| `remove` | `path` | delete one file |
| `seed` | `from`, `to` (optional) | copy a starter, `<skill>/<dir>` |
| `install` | `packages` | up to 15 `{ name, version }`, exact |
| `import` | `ref`, `path` | copy a client picture or film in |
| `build` | none | Vite build into `dist/` |
| `preview` | none | copy `dist/` under a new preview id |

A starter: `from` is like `web-developer/templates/micro-starter`.
Every starter passes the build's look check as seeded, except our
stand-in model (`cap-physics-starter`, `spatial-starter`): put a
supplied model in its place or remove it. An object is a generated
picture or film, or a supplied model, never built from shapes.
All of it fits or none is copied (a file up to 8 MB, 20 MB in all).

## What a workspace holds

- 1,000 files and 40 MB, without `node_modules` and `dist`.
- A path of at most 200 characters, 12 levels deep, each name at most
  100 characters of letters, digits and `. _ @ + ( ) [ ] -`. No `..`,
  no empty part, no link; `.git` and `.npmrc` style names are
  refused.
- `write` is for text; one file at most 400,000 bytes. `node_modules`,
  `dist`, `package-lock.json` and `npm-shrinkwrap.json` are made by
  the install and the build, never written by hand.
- An answer longer than 12,000 characters is cut, and says so in
  `cut`. A build log is the last 6,000 characters. Read a long file
  in the part you need, not whole.
- Jobs stop on time: install 300 s, lockfile install 300 s, build
  240 s. The answer says `timedOut`.

## Install and build

1. `seed` a starter, or write `package.json` yourself.
2. `install`. With a lockfile and no packages named it installs from
   the lockfile; otherwise it adds the packages you name. Names and
   versions: the [allowlist](install-allowlist.md).
3. `build` needs Vite installed, else `not-ready: vite is not
   installed`. The answer `status` is `built` or `failed`; a build
   that makes no `dist/index.html` is `failed` with `why`. Read the
   `log`, fix the file, build again. 20 builds a task.
4. `preview` copies `dist/` (at most 1,500 files, 60 MB) and answers
   `preview`: the id. See the [id flow](index.md).

## `import`: only for the page's own art

- `ref` must be a file of this client made for pages: its second
  part is `media` (a render or a made picture) or `preview`. A
  customer list, a licence or a brief is never copied in.
- The file type is one of `png jpg jpeg webp avif svg mp4 webm glb
  gltf bin ktx2 hdr exr ogg mp3 wav json`, and `path` ends in the
  same type as `ref`.
- At most 25,000,000 bytes a file and 60 imports a task.
- A scroll sequence is one import: `ref` is a frame set (`.tar`) and
  `path` the folder, `public/seq`. The set's shape is in the README of
  `cap-scrollseq-starter`; a set that is wrong anywhere writes
  nothing.
- Never import the client's own refs of another client, or a file
  you did not get from a tool of this task.

## Films: the 8 MB cap

`site_check` with `film` packs your preview as one gzip tar. Over
8,000,000 bytes packed it is not filmed: the answer notes `too-big`
and the check `film-gpu` fails. Keep a page to be filmed light:
compress pictures, use `webp` or `avif`, trim film loops, drop
unused files, build again, preview again.

## Refusals

- `bad-input`: a path, a field or a file type is wrong. Next: fix it and call
  again.
- `no-such-document`: no such file, or no such client file. Next: `list`, or
  name the file as its tool gave it.
- `over-size`: file, workspace, preview or import too big. Next: cut the
  content; remove files.
- `action-refused`: a write to a build-owned name, a package off the list, a
  client file not for pages. Next: do something else; do not retry.
- `not-ready`: no `package.json`, no Vite, nothing built. Next: seed, install
  or build first.
- `over-quota`: a count of the task is used. Next: stop; report what was not
  done.
- `other-client`: the file is another client's. Next: stop and report.
- `not-your-document`: you are not the web developer. Next: stop.
- `not-connected`: no workspace. Next: write a document; say "not built".
- `internal`: the workspace failed. Next: try once more; else report.
- `store-failed`: the call could not be recorded. Next: try once more; else
  report.

Failed calls count against the 400. Read each answer before the next.
