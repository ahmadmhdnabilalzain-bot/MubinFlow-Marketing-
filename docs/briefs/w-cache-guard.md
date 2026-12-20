ROLE: WORKER

# W-CACHE-GUARD: prompt caching proven on every call, always (4vb)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

Goal: a check that fails when caching is not working, so it can never
silently stop. The owner: "make sure that the prompt caching is always
running how it's supposed to be, because it will save us a lot of
tokens."

Read first: tools/lib/model-door.mjs (the only door; pool prefix
before a cache boundary, 1-hour TTL), the usage lines it files
(tools/lib/usage.mjs), spend/*.jsonl and tools/spend.mjs.

Build:
1. Static: `node tools/cache-check.mjs static` fails when any model
   call path in tools/ and packages/ builds a request without the door's
   cache boundary (find call paths the way the pool audit's check 5
   does; reuse its finder, do not copy it), or when the TTL is not 1h,
   or when anything varying (dates, ids, the task) sits before the
   boundary.
2. Live: `node tools/cache-check.mjs live [--day d]` reads the day's
   usage lines and fails when a repeat call with the same pool prefix
   hash within the TTL read 0 cache tokens, or when the day's cache read
   share on such calls is under 90 per cent. Prints share, cold/warm
   counts and saved tokens.
3. Wire `static` into npm run check (script `cache:static`) and print
   `live` in the spend report.
4. Tests: node --test tools/cache-check.test.mjs with planted breaks:
   a call path without the boundary, a date before the boundary, a warm
   call with 0 cache read; each fails the check.
- Live proof (4kg): two real calls through the door on one service
  (same prefix, a minute apart, cheapest seat model), then
  `cache-check live` shows the second call read from the cache. File
  at docs/verification/w-cache-guard.txt.

Files: tools/cache-check.mjs, tools/lib/cache-check*.mjs, the test,
package.json scripts, tools/spend.mjs (print only), the proof file.
Out of scope: changing the door itself; if it is wrong, report it.

Checks: node --test tools/cache-check.test.mjs; node tools/cache-check
.mjs static; node tools/check-lines.mjs.

Branch `claude/w-cache-guard`, based on `claude/magical-wright-yhgtbn`;
push there only; no pull request. Time limit 60 minutes. Report by
send_message to the lead: files, outputs, the live share.
