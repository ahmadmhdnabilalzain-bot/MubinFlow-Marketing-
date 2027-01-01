# Unused code, half B: the list (30 December 2026, joined version)

Made by one command, in about two minutes, on any version:

    pnpm install --frozen-lockfile
    npm run unused
    node tools/unused/find.mjs --root <another tree> --out <folder>

It reads tracked files, runs nothing and deletes nothing. Nothing on this
list has been deleted. Code means ts, js, py, sh, css and html files
outside `lab`, `jobs`, `docs`, `skills`, `clean-pool` and `internal`
(half A lists those).

One item a line: `path | why | what was searched | size`. `counts.txt` has
the totals. "Used" starts from the app's pages, package scripts, CI,
Docker, CLAUDE.md, agents and runbooks, and follows imports and file names
written as text. A file named only by a test is on the "only tests" list.

## Read before deleting: what the finder cannot see

- A file name built from parts that are nowhere written together.
- A route called from outside (a payment callback, a typed address).
- A command a person types that no script or current guide holds. Such
  files say "has a command line".
- "also named in a paper in force" means a current paper mentions it.
- Settings inside configuration objects, unused methods of an object, and
  ledger-map rows with no file as evidence are not looked for.
- Style, message and dependency finds go by names as text: check each one.
- `chart-rows` covers `tools/lib/flow-map-reqs.mjs` only.
- Kept by the owner's rules but possibly listed: app screens of Insurance
  Brokers and Projects, anything a ledger rule names (marked `KEPT?`), and
  the client SDK and proof sites, whose keep-or-go is still the owner's.

On a half-merged version, files with clash marks are read by their first
side and named in `counts.txt`. Check the list again after the clashes are
settled.

`read-1.txt` to `read-4.txt` are the two file lists cut for four readers.
