ROLE: WORKER

# GQ: confirm the Gulf Arabic Reader against its bar

Agent 27 (`gulf-reader`) joined after the confirmation round. Confirm
it the same way as the other 26: read `docs/briefs/confirmation.md`
in full; this brief only names the steps for this agent. Three units,
run one after another, each in its own session (blind):

- **GQ-T task file**: write `docs/assessment/confirmation/tasks/
  gulf-reader.md` from `evals/gulf-reader/` (all scenarios and
  questions with their full inputs; no rubric, no expected answers),
  in the same form as `tasks/arabic-editor.md`.
- **GQ-A answer**: Phase A of `confirmation.md` for `gulf-reader`.
  Write `answers/gulf-reader.md`.
- **GQ-G grade**: Phase B of `confirmation.md` for `gulf-reader`.
  Write `docs/assessment/confirmation/gulf-reader.md`.

Checks: `node tools/check-lines.mjs`. Branch in your kickoff
message; push only there; no pull request. 45 minutes. Report to
session `session_013JoX2f6CmJZ8tHqNeYqcwr` with send_message.
