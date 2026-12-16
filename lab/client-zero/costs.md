# Costs of job C-0001-J001 (client zero)

No picture-model call was made. No Gemini call was made. No paid text
call went through the usage gateway (the agents ran as in-session
Sonnet subagents of this worker session; their tokens are part of the
session and are not metered per step).

| Step | What | Paid | Amount |
|------|------|------|--------|
| research-dossier maker | keyword-volume data (Alexandria, dataforseo), 3 calls, 65 UAE terms | Firecrawl credits | 3 x 38 credits as reported by the tool |
| research-dossier review | 2 calls, 17 terms re-pulled | Firecrawl credits | 2 calls, credits as reported |
| research-dossier return | 1 call, 5 terms | Firecrawl credits | 0 credits shown (38 free credits reported) |
| research-dossier maker | 24 page reads with tools/web.mjs | none | 0 |
| firecrawl_search | finding page addresses only | Firecrawl credits | small, not itemised by the tool |
| all other steps | reading the repo, writing JSON | none | 0 |

The credits are Firecrawl credits, not US dollars; the credit price
is not shown by the tool. Total US dollars charged by the Gemini or
picture relays: 0.00.
