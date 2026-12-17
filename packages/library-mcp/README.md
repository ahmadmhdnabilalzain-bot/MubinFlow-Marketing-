# library-mcp

Our own MCP server over our own library: live effects
(`packages/site-shaders`), web techniques and sound notes (`skills`),
and DESIGN.md (`packages/brand-kit`). Stdio, official
`@modelcontextprotocol/sdk` 1.32.3. No paid model call anywhere.

Run: `pnpm --filter @payroll/marketing-library-mcp serve`.

| Tool | Job |
| --- | --- |
| `marketing_library_status` | counts, export formats offered now, billing |
| `marketing_browse` | kinds and counts, or a page of one kind |
| `marketing_search` | rank by a brief: brand, stack, mood, quality, text |
| `marketing_inspect` | one item by id |
| `marketing_export_effect` | html, and react or svelte when offered |
| `marketing_read_entry` | full text of a technique, sound note or guide |
| `marketing_design_md` | DESIGN.md from a signed identity |

Search is the additive score in `src/score.ts`: words in title, tags
and summary; moods; stack; a weight fit (light, standard, rich). Same
brief in, same order out. React and svelte export are detected at
run time from `packages/site-shaders`, never assumed.

Live run: `pnpm --filter @payroll/marketing-library-mcp live`.
