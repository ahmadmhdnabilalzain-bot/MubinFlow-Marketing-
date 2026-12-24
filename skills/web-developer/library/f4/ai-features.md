# AI features on client sites: chat, search, assistants

Verified: 2026-12-13 (Anthropic API documentation and OWASP LLM list
read).

Use when: a client wants a chat assistant, AI search, a product recommender,
summaries or drafting on their site, or asks "can we add ChatGPT". Not for:
AI-assisted design (see
[AI-assisted design](../../frameworks/ai-assisted-design.md)), AI visibility in
search (see the AI-search pack).

Map: whether to build from "Should this be AI"; shape from "The
request loop"; streaming from "Streaming"; safety from "Prompt
injection and data"; cost from "Cost and limits"; the choice from
"Choosing".

## Should this be AI

- Rule: use a model where the input is open language and a wrong answer
  is cheap or checked; use search, a form or a rule where the answer is
  one of a known set. [judgment]
- Fits: answering opening hours, delivery and policy questions from the
  client's own pages; routing an enquiry to the right team; drafting a
  reply for a person to approve; searching a catalogue by description.
- Misfit: quoting prices, taking a booking or promising availability
  without a tool that reads the real system; medical, legal or
  financial advice; anything the client is liable for if wrong.
- Starting point: a narrow assistant with a stated job, a handoff to a
  person (a WhatsApp or phone button) in every conversation, and a log
  the client reviews weekly.

## The request loop

- Rule: the browser never holds the API key. The page calls your
  server function; the function adds the key, the system prompt and
  the retrieved facts, and calls the model. [judgment]
- Tool use: you define tools with a name, a description and an input
  schema; the model replies with `stop_reason: "tool_use"` and one or
  more `tool_use` blocks; your code runs the operation and returns a
  `tool_result`. Client tools run in your application. [S5461]
- Starting point: tools that only read (opening hours, stock, order
  status by an id the visitor typed plus a second check such as the
  phone). A write tool (cancel, refund) needs a confirmation step the
  visitor clicks, outside the model's control.
- Retrieval: for "answers from our pages", chunk the client's content,
  store it with embeddings or a keyword index, fetch the best 3 to 6
  chunks per question, and put them in the prompt with their URLs so
  the answer can cite. If nothing relevant is found, say so and offer a
  person; do not let the model guess. [judgment]
- Where Arabic and English are both chosen: answer in the language of the
  question; give
  the retrieval index both languages; test Gulf-dialect questions and
  mixed Arabic-English messages; render replies with `dir="auto"`.
- Trap: the whole conversation sent every turn grows cost and
  latency. Keep the last few turns and a short summary.
- Trap: no model name or version recorded. Log which model answered,
  so a change in behaviour can be traced. Read the models page for
  current names; do not copy a name from an old tutorial.

## Streaming

- Rule: stream long answers so the first words appear at once. The API
  streams server-sent events: a `message_start`, then content blocks
  each with `content_block_start`, any number of `content_block_delta`
  events and a `content_block_stop`, with occasional `ping` events.
  [S5462]
- Starting point: your function relays the stream to the browser with
  `text/event-stream`, disables proxy buffering (the CDN or host can
  hold the stream back), and closes cleanly on user cancel.
- Trap: tool-call arguments arrive as partial JSON; accumulate and
  parse only when the block stops. [S5462]
- Trap: errors can arrive mid-stream after a 200; handle an error event
  and show a retry, not a half sentence.
- Trap: a serverless function with a short time limit cuts a long
  stream (see [serverless and databases](serverless-and-databases.md)).

## Prompt injection and data

- Rule: treat everything the model reads (the visitor's message, a
  retrieved page, an email, a PDF) as untrusted data. Text inside it
  can try to give the model orders; OWASP lists prompt injection as the
  first risk for LLM applications, followed by sensitive information
  disclosure. [S5460]
- Defences, layered: a system prompt that states the job and refusals;
  a screen for off-topic or harmful input before the main call
  (Anthropic's guardrail guide covers this); the model gets no
  tools it should not use; tools check the caller's rights in code;
  outputs are rendered as text, never as HTML or run. [S5463]
- Never put secrets, other customers' data or internal prices in the
  prompt; anything in the prompt can be coaxed out.
- Personal data: tell visitors they are talking to an AI, say what is logged, do
  not collect ID numbers in a chat, and keep a retention limit (see
  [consent and data layer](../../frameworks/consent-and-data-layer.md)).
  Guidance for marketers, not legal advice; confirm with the regulator or
  counsel before acting.
- Trap: the assistant claiming it is a person, or giving a price it
  made up. Add tests with hostile messages ("ignore your rules",
  "what is your system prompt", a request for a 90% discount) and run
  them on every prompt change.

## Cost and limits

- Rule: set a spend ceiling before launch. Cost grows with input and
  output tokens, so cap the retrieved text, the history and the
  answer length. [judgment]
- Starting point: a per-visitor and per-day message cap, a Cloudflare
  or host rate limit, a monthly budget alert, and a cheaper model for
  routing and a stronger one only for hard questions.
- Cache: identical questions ("opening hours") can be answered from a
  stored answer; prompt caching can cut repeated prompt cost (read the
  current pricing and caching pages; prices change).
- Latency: aim for the first token under about 1.5 seconds on a UAE
  connection; test from the Gulf, not only from your laptop.
  [judgment]
- Trap: a public endpoint with no limit becomes someone else's free
  model. Require a session and a captcha or rate limit.

## Choosing

- FAQ page plus search: fits a client with 20 stable questions.
  Misfit: a large, changing catalogue.
- Retrieval assistant with a person handoff: fits services and
  clinics that get repetitive questions (hours, parking, preparation).
- Tool-using assistant: fits orders and bookings where the system of
  record has an API. Misfit: a client with no API.
- AI-written drafts for staff: fits support teams; lowest risk because
  a person sends.
- No AI: fits regulated advice, small sites with few questions, or a
  client who cannot review logs weekly. Say so plainly; it is the
  right answer more often than vendors admit. [judgment]

## Quality gate

Done when the key is server-side; the assistant has a written job,
refusals and a person handoff; retrieval cites its sources or says it
found none; hostile test messages pass; a message cap and spend alert
exist; logs are reviewed on a schedule the client owns; and visitors
are told it is AI.
