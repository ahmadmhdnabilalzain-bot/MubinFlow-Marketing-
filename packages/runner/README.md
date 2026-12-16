# Marketing runner (R2)

Runs one agent of the product for real, from its own definition file,
with only the knowledge and tools the product gives it. It implements
the `MarketingRunner` port.

## What the agent is given

- **System prompt**: the body of `agents/<id>/agent.md` (the operating
  protocol and the role), then the list of its skills (name and
  description of each pack). Nothing else: no Claude Code default
  prompt, no `CLAUDE.md`, no settings, memory or plugins.
- **Skills**: the packs the file lists, read on demand through
  `read`, `glob` and `grep`, as `<pack>/<file>`. `PackAccess` resolves
  each path, checks its real path lies inside the pack, and has no
  write.
- **Tools**: those the file enables, narrowed to the step. The three
  read tools above and `knowledge_search`; the web tools where enabled
  (the client's own); of the custom tools only those the task's step
  and artifact need (`src/tool-rules.ts`, chosen in `src/subsets.ts`),
  each by the name and JSON schema in the file (a repeated list is
  written once, `src/schema-compact.ts`), forwarded unchanged to
  `tools.call(name, input)`. Anything else is refused and recorded.
  A step that is no lifecycle step is a maker's step; a product loop
  names itself with the step `loop-intake-chat` or `loop-council`.
  The list is the same on every turn, so the prefix caches; the run's
  end event reports `cacheReadTokens` and `cacheWriteTokens`.
- **Model**: the one the file names. **First message**: the task as
  the protocol's section 2 gives it.
- **Data**: every tool answer is wrapped as `[DATA from <tool> ...]`
  (protocol section 10).

## Seams

- `ModelSession` (`src/types.ts`): the only thing that talks to a
  model. `sdkSession` is the real one over the Claude Agent SDK; tests
  script it.
- `RunSink`: the caller's record; the runner writes no file.
- The client is started with a short environment allowlist and an
  empty home and config folder, so the host's account, session and
  settings never reach the agent (`src/env.ts`).

## Commands

- `pnpm --filter @payroll/marketing-runner test`: unit tests, no model.
- `MARKETING_RUNNER_LIVE=1 MARKETING_RUNNER_OUT=<folder outside the
  repository> pnpm --filter @payroll/marketing-runner proof [runs]`:
  the live proof through the orchestrator. `probe` is one run that
  tries to leave its limits. Neither runs in `npm run check`.
