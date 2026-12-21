ROLE: WORKER

Lean rules: `docs/briefs/attachments/lean-rules.md`; read it first.

# W-RETRIEVAL: measure and improve how agents find knowledge

Goal: agents find the right knowledge section for a task, provably.
Today an order gets its service door (whole, cached) plus the order
context (`tools/lib/order-context.mjs`), and agents search the rest
with BM25 (`tools/lib/knowledge-search.mjs`, read by
`packages/runner/src/knowledge.ts`). Nobody measures whether search
returns the right section.

Work, in this order:

1. Test set. Write `evals/retrieval/questions.jsonl`: at least 120
   realistic task questions across the six services (website,
   logo-and-identity, social-content, social-campaigns, seo-geo,
   ugc-photo-video), each with the section ids that must come back.
   Mix exact-term asks, paraphrases and asks that use none of the
   section's words. UAE only; no client names.
2. Score. `tools/retrieval-score.mjs` prints recall at 3 and 10 and
   mean reciprocal rank, overall and per service. Record the baseline
   in `docs/verification/retrieval.txt`.
3. Metadata filter first. Search takes filters (service, segment,
   channel, asset kind) taken from the order and the step, and
   searches only matching sections. Add the missing tags at build
   time from path, heading and pack metadata; no hand tagging of
   thousands of files.
4. Free context labels. At index time each section gets a short
   label written from what is known without a model: service, agent,
   pack, heading path, segment, what the section is for. BM25 scores
   the label with the text.
5. Rerank, only if it pays. Try a free local cross-encoder reranker
   on CPU over the top 30 (for example a small BGE reranker via
   Python, vendored and pinned). Keep it only if recall at 3 rises
   by at least 5 points and it adds under 300 ms per query; else
   leave it out and record why.
6. Same knowledge for maker and judge (owner rule 4vc): the sections
   an agent retrieved for an order step are recorded with the step,
   and the reviewer of that step is given the same sections.

Rules: no paid model calls and no API keys. Do not weaken any
existing check or ceiling; the door contents do not change. Lines of
at most 80 characters, files under about 300 lines, functions under
about 30. British spelling. New knowledge text goes in only through
`node tools/pool.mjs ingest`.

Done when: the score before and after each step is in
`docs/verification/retrieval.txt`; tests cover the filter, the
labels, the record for 4vc and the reranker decision; a free live
run of one step of a dry order shows the filtered, labelled hits and
the reviewer reading the same sections.

Checks: the new tests, `node --test tools/knowledge*.test.mjs`,
`node tools/pool.mjs audit --full`, `node tools/check-lines.mjs`.

Branch `claude/w-retrieval`; push there only; no pull request. Time
limit 90 minutes. Report: scores per step, what was kept, test
output.
