# library-mcp

Our own MCP server over our own library: live effects
(`packages/site-shaders`), web techniques and sound notes (`skills`),
and DESIGN.md (`packages/brand-kit`). Stdio, official
`@modelcontextprotocol/sdk` 1.32.3. No paid model call anywhere.

Run: `pnpm --filter @payroll/marketing-library-mcp serve`.

| Tool | Job |
| --- | --- |
| `marketing_library_status` | counts, export formats, quota (none) |
| `marketing_browse` | kinds and counts, or a page of one kind |
| `marketing_search` | rank by a brief: brand, stack, mood, quality, text |
| `marketing_inspect` | one item by id; for an effect, its controls and ranges |
| `marketing_export_effect` | html, and react or svelte when offered |
| `marketing_read_entry` | full text of a technique, sound note or guide |
| `marketing_design_md` | DESIGN.md from a signed identity |
| `marketing_copy_prompt` | an item's setup in plain words, ready to paste |
| `marketing_setup_guide` | connect from eight clients: where, text, steps |

Search is the additive score in `src/score.ts`: words in title, tags
and summary; moods; stack; a weight fit (light, standard, rich). Same
brief in, same order out. React and svelte export are detected at
run time from `packages/site-shaders`, never assumed.

## Two ways to run it

- stdio: `pnpm --filter @payroll/marketing-library-mcp serve`
- HTTP: `pnpm --filter @payroll/marketing-library-mcp serve:http`.
  `MARKETING_MCP_PORT` (3917), `MARKETING_MCP_HOST` (127.0.0.1),
  `MARKETING_MCP_BASE_URL` (the address agents are told),
  `MARKETING_MCP_TOKEN` (16 or more characters; set means `/mcp` needs
  `Authorization: Bearer`, unset means open). Deploying it on a public
  address is the owner's call; nothing here does that.

The HTTP face also serves, all written from the live tool table and
catalogue (`src/discovery.ts`, `src/registry.ts`): `/.well-known/mcp.json`,
`/.well-known/api-catalog`, `/.well-known/oauth-protected-resource`,
`/llms.txt`, `/llms-full.txt`, `/llms-catalog.txt`, `/robots.txt`,
`/sitemap.xml`, `/r/registry.json` and `/r/<name>.json` (a
shadcn-compatible registry: `npx shadcn@latest add <base>/r/<name>.json`),
`/open-source`, `/mcp` (a page for a browser) and `/mcp/<client>` for
chatgpt, claude, claude-code, codex, cursor, gemini-cli, vs-code and
windsurf. It is not an OAuth server: sign-in is a bearer token or none.
`plugin/` holds the Claude Code plugin entry, a skill and a checklist.

Live run: `pnpm --filter @payroll/marketing-library-mcp live`. Judged
beside the rival's pieces by `node --import tsx tools/interface-beat.mjs`.
