# Questions, part two

More factual questions an agent must answer from the pack.

### Q39
What happens if a thinking model reaches `max_output_tokens` while thinking?

Expected answer: It stops with status `incomplete` and returns truncated or
empty output, still billed for the thinking tokens.
File: `watch-and-hear.md`


### Q40
What are the implicit caching floor and discount on Gemini 4?

Expected answer: At least 4,096 input tokens; cached input costs 95 percent
less; no storage fee; best-effort retention up to 24 hours; explicit caching
is unsupported.
File: `prices-and-quotas.md`


### Q41
What are the Files API limits per file and per project, and which page
disagrees?

Expected answer: 2 GB per file and 20 GB per project (Files and caching
pages). The video page alone lists 20 GB paid per file; plan on 2 GB.
File: `files-api.md`


### Q42
Which query settings does background execution require and which models
support it?

Expected answer: `store=true` (else 400); supported on Gemini 4, 3.8 Flash and
managed agents; Omni is not listed.
File: `interactions-api.md`


### Q43
Where can quota errors hide on a background call?

Expected answer: `create` can return 200 `in_progress` and the interaction
later ends `failed` with RESOURCE_EXHAUSTED in `errors`; read status and
errors.
File: `interactions-api.md`


### Q44
What does the Batch API cost and which interface does it use?

Expected answer: 50 percent of standard, 24-hour target, expires after 48
hours, input file up to 2 GB, on `generateContent` only, not Interactions.
File: `prices-and-quotas.md`


### Q45
How does Priority differ from Flex?

Expected answer: Priority costs 75 to 100 percent more, answers in seconds,
overflow downgrades to standard (header `x-gemini-service-tier`); Flex costs
50 percent less, takes 1 to 15 minutes, is sheddable with no server fallback.
File: `prices-and-quotas.md`


### Q46
Is the United Arab Emirates in the Gemini API's available regions?

Expected answer: Yes, it is on the list read on 2026-12-10.
File: `terms-and-rights.md`


### Q47
Which Nano Banana 3 options are not supported?

Expected answer: Structured outputs, function calling, code execution, context
caching, URL context, Maps grounding, flex and priority; Batch and Search
grounding are supported.
File: `nano-banana.md`
