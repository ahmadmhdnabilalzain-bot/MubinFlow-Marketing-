# Memory and processor of the production host

Measured on 2026-12-22 on a 4-core, 16 GB Linux machine (not the image,
not the production platform), as plain processes over a local PostgreSQL,
with a stand-in for the model command. Memory is the largest resident
size seen; processor is the average use of one core (100 = one core
busy). One run each: read them as sizes, not as guarantees.

| Process | Idle MB | Idle CPU | Step MB | Step CPU |
|---|---|---|---|---|
| app (runner and worker in one) | 600-625 | 0 | 670-690 | 3-11 |
| runner alone | 595-600 | 0 | 690 | 11 |
| worker alone | 595-730 | 0-2 | (1) | (1) |
| LanguageTool (heap limit 768 MB) | 265-535 | 0 | 600-1,050 | 175 (2) |
| CAMeL (one process per check) | none | none | 1,135 | 30-95 (3) |

1. The worker alone runs the queue, the passes and the service tick; the
   paid website step is the runner's, so it has no figure for that step.
2. While answering forty checks of a long Arabic text one after another;
   peaks of 260 were seen. The 1,050 MB is the largest seen in the whole
   smoke run.
3. 30 lines of text took 9 s with the data in the disk cache and 27 s
   without. It starts, loads its data, answers and ends.

## Not measured

- The real `claude` command (the stand-in is a small node script). Each
  model call starts one; add its memory per concurrent call.
- Chromium and Lighthouse (site build and QA steps), ffmpeg, captions and
  video tools, the reranker and embedding models (no network here).
- The web app child (`MARKETING_APP_COMMAND`, not set in the image).

## What follows from it

- What was measured adds up to about 2.3 to 2.9 GB at once (app,
  LanguageTool, one CAMeL check). With the items not measured, do not
  plan under 4 GB; that figure is an estimate, to be checked on the image.
- A CAMeL check runs beside the process, one at a time unless
  `ARABIC_CAMEL_AT_ONCE` says more; each running one adds its memory.
  `/health` answers meanwhile
  (`docs/verification/health-while-checking.txt`).
- The image runs as the user `node` (uid 1000): a disk mounted for the
  run folders must be writable by it.
- On the stop signal the host finishes the running step first: between a
  second and 48 s here with a slow stand-in; real steps take minutes. The
  platform's stop grace period (Docker's default is 10 s) must cover the
  longest step, or the step is cut off and taken up again after restart.
