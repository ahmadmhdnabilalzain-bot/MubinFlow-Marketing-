# Third-party notices

Nothing here is a claim of compliance or certification.

## Dependencies

- `@anthropic-ai/claude-agent-sdk` 0.3.337: the model vendor's own
  client, pinned. Its licence is not an open-source one: it is
  "© Anthropic PBC. All rights reserved. Use is subject to the Legal
  Agreements" published at
  `https://code.claude.com/docs/en/legal-and-compliance`. It is used
  in this adapter only (`src/sdk-session.ts`); the core packages do
  not depend on it, and the seam in `src/types.ts` lets any other
  client replace it. The program it drives, headless Claude Code, is
  signed in on the machine; no key is held or asked for.
- `@modelcontextprotocol/sdk` 1.32.2, MIT: the in-process tool server
  the client talks to (`src/sdk-session.ts`).
- `yaml` 2.9.1, ISC: reads the front matter of an agent file.
- `zod` 4.6.7, MIT: schemas, and the tool input schemas the model
  is shown.
- `tsx` 4.23.15, MIT (development): runs the proof.
- `vitest` 5.1.2, MIT, and `@types/node` 22.20.7, MIT (development,
  from the workspace root).
