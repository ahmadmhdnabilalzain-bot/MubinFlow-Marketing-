# D55 questions: gemini

Files raised 2026-12-14. (select) marks selection questions.

### Q1
When must the Files API be used, and for a PDF?

Expected answer: When the whole request passes 100 MB; PDF 50 MB.
File: `files-api.md`

### Q2
(select) A 2 MB logo reference: inline or Files API?

Expected answer: Inline; the Files API adds a poll for nothing.
File: `files-api.md`

### Q3
Can you download a file you uploaded?

Expected answer: No; only files the model generated, and uploads are deleted
  after 48 hours.
File: `files-api.md`

### Q4
What does `store=false` cost you?

Expected answer: Server-side state: previous_interaction_id and background mode
  need the store.
File: `interactions-api.md`

### Q5
(select) Confidential client footage: stateful or stateless?

Expected answer: Stateless with store=false, resending context.
File: `interactions-api.md`

### Q6
Why check output types before chaining models?

Expected answer: A later model must accept the earlier model's output
  modalities.
File: `interactions-api.md`

### Q10
How many tokens does a Gemini 4 foreground call return at most?

Expected answer: 65,536; more needs background or client hops, to 1,048,576
  minus input.
File: `long-media.md`

### Q11
(select) A 2-hour transcript: one answer or split?

Expected answer: Split by time ranges, then merge.
File: `long-media.md`

### Q12
Why is long decode wrong for latency-bound work?

Expected answer: It can run for several minutes.
File: `long-media.md`

### Q19
Is Carbon on the Free tier?

Expected answer: No; and every thinking token is billed.
File: `platform-map.md`

### Q20
(select) Cut cost on a long task: lower thinking or max_output_tokens?

Expected answer: Lower the thinking level; a small cap truncates and still
  bills.
File: `platform-map.md`

### Q25
What is the default level on Neon and Hydrogen?

Expected answer: high; Carbon defaults to medium.
File: `thinking-and-output.md`

### Q26
(select) A caption task: which level?

Expected answer: minimal or low.
File: `thinking-and-output.md`

### Q27
What does a too-small max_output_tokens do?

Expected answer: Truncates with status incomplete and still bills thinking.
File: `thinking-and-output.md`

### Q28
Per what are Gemini rate limits applied?

Expected answer: Per project, not per key.
File: `errors-and-recovery.md`

### Q29
(select) A 429 at 23:00 UAE time on the daily limit: wait until?

Expected answer: Midnight Pacific time, when RPD resets.
File: `errors-and-recovery.md`

### Q30
Which error can mean billing is off?

Expected answer: 400 failed_precondition.
File: `errors-and-recovery.md`
