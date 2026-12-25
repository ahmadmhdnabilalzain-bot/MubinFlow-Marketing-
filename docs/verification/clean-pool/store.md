# The clean cases' picture sheets in the app's private storage

Branch `claude/w-clean-pool-store`. Staging has NOT been filled: nothing
was deployed and no staging or production database was touched.

## The command that fills staging

From the repository root, after `pnpm install`, in a container that can
reach both the staging database and the RunPod volume:

    DATABASE_URL='<staging address>' \
      node --import tsx tools/clean-pool-sheets.mjs fill

- Run it again after any stop: it puts only what is not there with the
  right sha256. With nothing missing it rents no machine.
- It prints `{"present":n,"put":n,"missing":[...]}`. Exit 1 means some
  sheet is missing, each with its reason.
- `check` instead of `fill` lists what is missing and changes nothing.
- A sheet already in `clean-pool/websites/pictures/` is read from disk.
- No migration: it uses the `file_pieces` table (schema 004), which the
  host creates when it opens. Owner id `shared-library`, which no
  sign-up can produce; no file row and no public address.
- Not checked: that a worker's container can reach the staging database.

## Time and space

- All sheets: 54 cases, 161 sheets, 56.0 MB (from `pictures.json`).
- Database space: about 59 MB (estimate, from the measured 2,704 kB
  table for 2.59 MB of sheets).
- Time: 9 sheets took 41 s with the machine's start. All 161 should take
  about 5 to 15 minutes (estimate, not measured). A machine that is not
  ready in 8 minutes fails the run; run it again.

## Reading

`loadSheets(site)` in `tools/lib/clean-pool-sheets.mjs` gives
`[{file, sha256, bytes, stills}]` in `pictures.json` order, or throws.
It works under plain `node`. The store is `MF_SHEETS_DIR` (a folder, the
file host) if set, else `DATABASE_URL`.

A worker's container has no database address. There, fill a folder once
(`MF_SHEETS_DIR=<dir> ... fill`), which rents one machine for that
container, or give the container access to a filled database.

Staging keeps files in the database. A host set to an S3 object store is
not handled: its sheets would read as missing.

## Live run, 24 December

Real sheets of `igloo-inc`, `polestar` and `bennos-light`; local
PostgreSQL 16; the machine rented through lane `sheets`.

    fill (first try)  0 put, 9 missing: "the store machine was not ready
                      in 8 minutes"; the machine was ended
    fill (second)     present 0, put 9, missing 0; 41 s
    fill (again)      present 9, put 0; 2.2 s, no machine
    load, PostgreSQL  igloo-inc 1945 ms, polestar 1232 ms,
                      bennos-light 1360 ms (first read, fresh process)
    second read       0.02 to 0.04 ms
    folder store      put 9; first reads 1856, 1314, 1224 ms
    one byte altered  "igloo-inc: ... in the sheet store is altered";
                      check named it; fill put it back
    table             2704 kB, 9 rows, 2,590,296 bytes of pieces

Machine cost, both rentals: USD 0.0087 (the tool's own estimate, in
`spend/2026-12-25.jsonl`). After the run no `keep-sheets` machine was
listed; keepers of lanes `b` and `main` were running and are not ours.

## Tests

`node --import tsx --test tools/clean-pool-sheets.test.mjs
tools/clean-pool-pictures.test.mjs`: 27 pass, 0 fail. Found, missing,
altered byte, no credentials, another client sees no rows, an unknown
database user, second read without a fetch, resumed and repeated fill,
plain `node`.
