# w-council-fix

Two faults of the paid council run of order mubinflow-ae-site.

1. Limit. The Opus draft was stopped at 70 s, not 150 s: the run made 17
   tool calls and passed the turn limit of 20, and the runner reported
   any abort as "limit: <maxSeconds> seconds". Now the turn stop says
   "limit: N turns", and the council's seats are held to a per-phase,
   per-model table in `org/council-claude-limits.json` (`timing`).
   A resumed run already reuses filed answers (`resume-proof.mjs`).
2. Metering. The council's seats were never wrapped by the usage gateway
   (the floor seats were); `withUsage` in the runner only sets a caller.
   Each seat is now wrapped (`council-members.ts`): step `council`, role
   the seat's agent, model the seat's. A caller that names no job no
   longer blanks the environment's (`usageContext`).

`output.txt`: the live metered proof (one Sonnet seat call, USD 0.08, on
a copy of the order), the resume proof (free) and the planted faults.
