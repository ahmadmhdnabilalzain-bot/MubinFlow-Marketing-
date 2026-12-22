# @payroll/marketing-host-file

The Store, Files and Audit ports over a folder, and a host built from
them with the in-memory forms of the other ports. A run stopped at any
point (even killed) and opened again from the same folder carries on.

```ts
import { openFileHost } from "@payroll/marketing-host-file";
const r = await openFileHost("/var/lib/marketing-host");
if (!r.ok) throw new Error(`${r.code}: ${r.message}`);
const host = r.host; // same shape as the in-memory host, plus close()
await host.close();
```

Refusals (`r.code`): `inside-repository` (the folder is under the
repository root; `allowInsideRepository: true` is for tests only),
`locked` (another process, or this one, holds the folder), `unusable`,
`damaged` (the message names the file and line, or the entry).

## Layout

Everything is plain JSON, one object per line, top-level keys sorted.

```
<folder>/
  format.json          {"format":"marketing-host-file/1"}
  LOCK                 pid of the process holding the folder
  ids.jsonl            {"n":..,"next":..,"sum":..}: the next id number
  store/<client>.jsonl one line per committed write or transaction
  store/<client>.0002.jsonl  the next part, once the first is full
  store/_invoices.jsonl  invoice-number writes, all clients, in order
  audit/<client>.jsonl one line per entry: {"entry":{..},"key":..}
  audit/<client>.head  {"hash":..,"seq":..}: how far the trail got
  files/<client>/<purpose>/<hash>.<ext>   the bytes, by file reference
```

Every journal line carries `n` (1, 2, 3 ...) and `sum` (a SHA-256
prefix of the rest of the line). A line is written and synced
(`fdatasync`) before the call that made it returns.

A `store` line is `{"n":7,"ops":[{"args":[..],"op":"create"},..],
"sum":".."}`: the writes that succeeded, by name and arguments (and,
for run leases and invoice numbers, the capability kind and the instant
the Clock gave). A transaction is one line, so it is kept whole or not
at all. Opening plays the lines of each client again through the
in-memory Store, which therefore decides versions, unique keys, leases
and counters exactly as before. To read the records of a client, open
the host and use the Store port; the journal is the history, not a
table.

## What opening checks

- A last line without its newline is a write cut off by a crash: it is
  cut off (listed in `host.recovered`) and the caller never had an
  answer for it.
- A whole line that fails its checksum, or is out of sequence, refuses
  the folder, naming the file and line.
- The audit chain is checked with the port's own `marketingAuditCheck`;
  a break refuses the folder, naming the entry. The `.head` file makes
  a removed last entry show. The entries are then played through the
  in-memory trail, which must make the same hashes.
- A file whose bytes no longer match the hash in its name reads as not
  found.

## Not kept

Secrets, Notify, Identity, Payments, Connector state and public file
addresses are the in-memory forms and start empty on each open. No
secret is written anywhere. The test clock is not kept; pass `clock`
for a real one.

## Cost

About 0.5 ms a write (synced) and 0.1 ms a line to open, on the test
machine: 2,000 writes opened in 220 ms. A journal only grows; compacting
it is not built.

## Parts

A store or audit journal is kept in parts of at most 4 MB:
`<client>.jsonl`, then `<client>.0002.jsonl` and so on. `n` runs on
from one part to the next, so the parts in order are one journal. Only
the last part may end in a torn line; a missing or damaged part refuses
the folder, naming the file. A single file already over the limit is
split on opening, on whole lines, the later parts written first, so a
crash leaves nothing lost. A single line over the limit has a part of
its own. `ids.jsonl` is not split.

## Tests

`npm test` here. `tests/shared.test.ts` runs the in-memory host's own
Store, Audit and Files contract suites on this form, unchanged.
`tests/restart.test.ts` kills processes and damages folders.
`tests/resume.test.ts` stops the orchestrator's walk part-way and
finishes it in a new process.
