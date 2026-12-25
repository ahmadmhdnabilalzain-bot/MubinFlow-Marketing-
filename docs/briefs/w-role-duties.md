# The paper on the 23 positions: compare, build nothing

ROLE: WORKER

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

The owner, 25 December 2026 (LEDGER 5du), sent a paper on the 23 positions,
then: "I don't want you to blindly just inject what I shared"; "make sure
you're checking properly and taking proper decisions". So this unit changes
no code, no instructions, no test and no data. Its result is one table.

`docs/briefs/attachments/role-duties.md` holds the lead's shortened lines.
They are candidates, not decisions.

## The table

`docs/verification/role-duties.md`, one row for each line of the attachment:

1. **Has it already**: the file and line where this agent is told or made to
   do this today (its instructions, its step's ask, a check in the code).
2. **Its step**: the step where the agent would do it, or "no step".
3. **Against**: any rule of the owner, approval row of `org/artifacts`,
   permission, talk shape or other agent's duty it conflicts with. Look
   above all at every "Decides" line against who signs that document.
4. **Verdict**: `have` (drop it), `against` (drop it), `no step` (goes on
   the list of task 4, not to the agent), or `gap` (nothing tells the agent,
   a step exists, nothing goes against it).
5. For a `gap`: what goes wrong today without it, shown from the code, and
   what could break if it is added. No example, no gap.

Compare with the version after the old pool's cut (`claude/w-old-pool-cut`)
and with the joined version (`claude/w-join-23-loops`).

## After it

The lead reads every `gap` and decides. Nothing enters before tasks 1 to 3
are on main, and then only for one agent at a time in the small test the
owner directs. Branch: one you may push to; no model run. Report: the count
of each verdict and the hash.
