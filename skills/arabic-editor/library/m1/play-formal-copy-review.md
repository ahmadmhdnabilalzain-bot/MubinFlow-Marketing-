# Playbook: review and score a formal piece

Verified: 2026-12-14

Read when a notice, letter, terms page or consent line arrives for
review and the client wants a result it can accept or return. Covers
the grammar pass, the meaning check, the score and the hand-in.

## Trigger

A piece of formal Arabic of 100 words or more, with a source text or a
brief, from an author or a supplier.

## Brief (what the agent needs)

- The piece, the source or brief, the brand sheet and the term base.
- The register and the audience group.
- The agreed pass limit per 1000 words, or "none yet".
- Whether back-translation is required (consent, price, warning).

## Steps

1. Read the sheet; fix the register and the address rule.
2. Moods and prepositions: every `لم`، `لن`، `أن`، `كي`، `لا`، `ل` and the verb
   after it ([verbs](verbs-and-prepositions.md)).
3. Case endings in `ون`/`ين`/`ان`, the five nouns, `كان` and `إنّ`
   ([case endings](formal-case-endings.md)); ال with names.
4. Order and length: split long sentences; recast English order
   ([readability](sentence-order-and-readability.md)).
5. Numbers, names, terms against the sheet; the sector file where the
   piece is regulated ([sector terms](../g4/index.md)).
6. If required, back-translate blind
   ([back-translation](back-translation.md)).
7. Record each finding with its level; do not re-level silently.
8. Score: the check runs on your text (`scripts/mqm-score.mjs`);
   report its per 1000 figure and the level 1 block
   ([scoring](mqm-and-iso-17100.md)), or "score not seen".
9. Hand in: the ranked list, the score, the open doubts and what went
   to an adviser.

## Quality gate

- Every `لم` verb and every sound plural checked, listed as checked.
- No level-1 finding open; no level 2 or 3 without a fix or a query.
- The score uses the word count of the Arabic text; limit named, or
  "none agreed".
- No claim of certification or compliance anywhere.
- Doubts marked [judgment]; none settled from memory.

## Choosing

- Piece under 100 words: the list without a score. Why not a score:
  one error swings it.
- Piece that is advertising: the transcreated-advert playbook. Why
  not this one: grammar scoring would punish deliberate style.
- Piece that is law: this playbook plus the adviser. Why not agent
  alone: the law's own Arabic decides.

Fits: formal, informational and regulated copy. Does not fit: slogans.
