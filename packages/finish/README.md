# @payroll/marketing-finish: the runner of `film_finish`

The marketing package's `film_finish` tool knows no editing program: it
asks a `FinishRunner` (`finish-types.ts`) to finish a film and keeps the
job, the record of the act and the viewer's look. This package is the
runner on the edit suite: it reads the timeline and its sources from
the client's files, finishes on the engine the host chose (Blender by
default; Resolve only where the host passes `resolve`; the draft engine
only for a draft), and for an export runs the delivery profile's file
checker, refusing a file that fails it with the checker's reasons.

`finishRunner({ files, work?, python?, resolve? })` never throws; a
failure is an answer. Its output names the device (`cpu` or the GPU's
name) and the machine milliseconds, which the host records for each act
and the piece's cost reads.

The proof (`tests/proof.test.ts`) walks a generated film of three
shots from a signed generation plan through `media_make` (scripted
adapters, real small files) and `film_finish` on Blender to a file that
passes the Instagram Reel profile and the viewer. It is skipped where
Blender's Python is not installed
(`packages/studio/three-d/scripts/install-blender.sh`).
