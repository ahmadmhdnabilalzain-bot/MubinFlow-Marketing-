# Questions, part two

More factual questions an agent must answer from the pack.

### Q39
What happens if a thinking model reaches `max_output_tokens` while thinking?

Expected answer: It stops with status `incomplete` and returns truncated or
empty output, still billed for the thinking tokens.
File: `watch-and-hear.md`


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
managed agents.
File: `interactions-api.md`


### Q43
Where can quota errors hide on a background call?

Expected answer: `create` can return 200 `in_progress` and the interaction
later ends `failed` with RESOURCE_EXHAUSTED in `errors`; read status and
errors.
File: `interactions-api.md`


### Q46
Is the United Arab Emirates in the Gemini API's available regions?

Expected answer: Yes, it is on the list read on 2026-12-10.
File: `terms-and-rights.md`
