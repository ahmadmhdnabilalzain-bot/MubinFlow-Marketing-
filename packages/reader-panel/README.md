# Reader panel

The reader half of the automated Arabic check (`LEDGER.md` 4er). No
person reads the piece: three blind model readers do, apart from each
other. Wording for clients is "checked by automated readers", never a
person or a native speaker.

```ts
import { readPanel } from "@payroll/marketing-reader-panel";
const result = await readPanel(piece, { session, model, rewrite });
```

`session` is a `ModelSession` from `@payroll/marketing-runner`. The
package makes no live call and holds no key; tests use recorded answers.

## The readers

- **Editor**: loads the `arabic-editor` pack. Spelling, grammar, the
  brand sheet (only this reader sees the sheet).
- **Gulf**: loads the `gulf-reader` pack. Register, dialect, address,
  sensitivity. A model, and says so.
- **Back-translation**: sees only the Arabic and writes the English
  meaning, one entry per line. A fourth call sees the source brief's
  English intent and that English, never the Arabic, and marks drift.

A reader sees the piece, its audience and its channel. It never sees
another reader's answer or who wrote the piece. Each answers in a
fixed zod shape: `verdict` (`passed`, `failed`, `unsure`) and findings
by line, each with a span quoted from that line, the problem, a
suggested fix and a risk class.

## Rules

- The piece passes only when all three pass and there is no drift.
- Any `failed` or `unsure` goes back to the writer (`rewrite`) with
  the findings. At most 2 rewrite rounds (3 readings), then the piece
  is `refused` with the findings. Without a `rewrite` the first
  failure is the refusal.
- **Risk classes are avoided, not escalated.** Legal, religious,
  royal, national and health wording is never passed. The word list
  (`src/risk.ts`, matched after stripping marks and folding letter
  forms) is checked before any model call; a reader that flags a
  class also stops the piece. The result is `refused-risky` with the
  span; the system then rewrites to avoid the claim, or leaves it out
  and tells the client.
- An answer that does not parse, or quotes a span not in its line, is
  a failed reading, retried once. A second failure stands as failed.
- Every reading is kept in `records` with reader, round, attempt,
  model name, time, seconds, cost and its findings, failed ones too.

## Limits

Models read text. They cannot hear a voice or see how letters join on
a page: the machine Arabic check (`arabic-check`) covers rendering and
shaping. The word list is a floor, not a full list of risky wording.

## Run

`pnpm --filter ./packages/reader-panel typecheck` and `test`.
