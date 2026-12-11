# ai-visibility

How often, and how well, a client appears in AI answers; and how ready
its site is to be quoted. No engine is called here and no key is held.

## What it does

- **Prompt set** (`buildPromptSet`): per client, five forms of each
  intent: plain English, Modern Standard Arabic, Gulf colloquial,
  Arabizi and mixed. Plain, MSA and mixed come from templates. Gulf
  and Arabizi are never machine-converted: a writer supplies them
  after the attested-usage check, and `missing` lists what is not yet
  supplied.
- **Engines behind a port** (`Engine`): ChatGPT, Claude, Perplexity,
  Gemini and Google AI Overviews are ids; a caller supplies the
  implementation. `recorded()` replays saved answers, and is all the
  tests use. `collect()` runs prompts three times by default, because
  answers vary.
- **Reading** (`read`, `score`): names, cited addresses, rivals named,
  first position, sentiment. Share of voice is the client's mentions
  over all mentions of the client and the named rivals. English and
  Arabic are scored apart, never blended.
- **Over time** (`append`, `compare`): one snapshot per period; a move
  is called `up` or `down` only if it is larger than run-to-run noise
  and each side has at least 9 runs. Otherwise `within noise` or
  `too few runs`.
- **llms.txt and markdown twins** (`buildLlmsTxt`, `toMarkdown`,
  `twinPath`): the file as llmstxt.org proposes; a markdown copy of a
  page at `/page.md`. Method after dodopayments/dualmark (Apache-2.0);
  our own code.
- **Readiness** (`readiness`): which AI crawlers robots.txt allows
  (the table and RFC 9309 rules of `packages/site-look`), and whether
  each page is built to be quoted: one H1, a short first paragraph,
  lists or tables, language and direction, JSON-LD, canonical, date.
  Method after rubenmarcus/aeo.js, whose licence file is missing, so
  only the idea is used. Fetching is the caller's job; this takes text.

## What it does not say

- **No study shows llms.txt raises citations.** Google says Search
  does not use it; a study of 137,210 domains found most files never
  requested. Build one only because it is cheap, or for coding agents
  and documentation tools. The builder refuses text that reads as an
  instruction to a model and links that leave the site.
- Sentiment is a word-list baseline in English and Arabic with simple
  negation, read sentence by sentence. It does not read irony,
  dialect or long comparisons. Read the answers where it matters.
- A readiness finding is a reading of what was seen. None says a page
  will be cited, or that a site is compliant or accepted by an engine.
- Recorded answers in `tests/fixtures` are invented, with a made-up
  client and rivals.

## Sources

Method from elmohq/elmo (MIT) for the prompt-set and share-of-voice
approach; no code copied. See `NOTICE` and `skills/ai-search`.

## Run

```
pnpm --filter @payroll/marketing-ai-visibility typecheck
pnpm --filter @payroll/marketing-ai-visibility test
```
