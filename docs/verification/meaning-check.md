# The rule check by meaning (LEDGER 5br)

24 December. Rows group checks by file and purpose.

## The reader

`tools/lib/rule-reader.mjs` with `rule-sections.mjs`, wired into the
review and adjust of `tools/lib/gen-loop.mjs` (`gen-loop-rules.mjs`).
It is sent each service's whole `rules` and the step's order steps,
file by file, in batches of up to 400,000 characters (the review bar is
the quality review's). The gateway lets this one call through with no
sector bar, role knowledge or order file (`rule-door.mjs`). Live run:
`meaning-check-live.md`.
It runs when the review runs: under the 4ts hold nothing is reviewed
and nothing becomes final.

Card concepts call it too (`card-meaning.mjs`). Site copy, SEO plans
and readiness marks no longer refuse by a word; those hits are notes to
the reader. Not wired yet: the ad-word gates of the worker service.

## Counts (rows by service)

| service | moved | to move | mixed | fact | card |
| --- | --- | --- | --- | --- | --- |
| website | 2 | 23 | 15 | 7 | 3 |
| logo-and-identity | 2 | 8 | 3 | 3 | 0 |
| social-content | 4 | 12 | 14 | 6 | 0 |
| social-campaigns | 3 | 7 | 14 | 4 | 0 |
| seo-geo | 1 | 7 | 4 | 3 | 0 |
| ugc-photo-video | 2 | 10 | 6 | 5 | 0 |

Rows in all: 79. W website, L logo, SC social content,
CA campaigns, SG seo-geo, U ugc, photo and video.

`word-notes.mjs` notes: a later product, "live", size words,
guardrail lines, claims of rank, social stand-ins and logo cliches.

## One read a round (cost)

`mendRound` reads all drafts of a round in one call a batch; the sections
are cached system text, never in the task; a mend rereads only changed
drafts against batches that held a finding, then one whole final read.
Priced by `rule-price.mjs` `priceRound` (estimates; before is a call a
draft and batch with the sections in the message).

| round | before (calls) | after | later |
| --- | --- | --- | --- |
| website: 12 cards | 72: 10.3M $83 | 6: 0.9M $7 | $0.58 |
| website: 8 site pages | 48: 6.9M $56 | 6: 0.9M $8 | $1.04 |
| social: 30 captions | 180: 24.7M $200 | 6: 0.9M $7 | $0.95 |
| logo: 12 concepts | 60: 8.4M $68 | 5: 0.7M $6 | $0.48 |
| social: 30 posts | 180: 23.9M $194 | 6: 0.9M $7 | $0.94 |
| seo: 8 pages | 40: 5.4M $44 | 5: 0.7M $6 | $0.86 |
| ugc: 10 scripts | 50: 7.3M $59 | 5: 0.8M $6 | $0.61 |

## No live mark

5bk: the concept check, the writers' prompts, first-screen words and
built pages carry none (`tools/live-mark.test.mjs`). The "+N coming
soon" ask is removed (`make-concept.mjs`).

## Moved since the counts above

Site copy word rules (price words, CRM or ERP, later product,
compliance claim, other country, testimonial, people words), the SEO
plan claim word and the readiness mark are notes now. Exact facts still
refuse. The counts above do not include these.

## moved: a note to the reader

- [W] gate-rules-concept live-only gate: coming-soon words
- [SC U] social-genfilm-look: filler, booster, screen and label words
- [SC CA] social-piece-faults: stand-in objects and meaning words
- [L] logo-symbol: cliche subject words
- [all] ambition-gate: small, simple, modest... (read, concept)
- [SC CA] social-claims, social-safe: superlatives remove lines

## card road: the other worker's files

- [W] gate-rules-card: facts typed instead of slots (fact)
- [W] gate-rules-card: AI, ambition, live-only, stock, rivals, copy
- [W] concept-cards and cards-run: a card dropped on a gate

## word check still refusing

- [W] drawn-lines: code-drawn background names in plan text
- [W] site-product-page: approval words in page copy
- [W] readiness-mark: a live or coming-soon mark by a product (5bk)
- [all] make-meta: tool and session words
- [W L SC U] pre-make: prompt words (neon, stock, emoji, Arabic letters)
- [W] preview-prompt: AI, neon, stock, claim words, Arabic letters
- [U SC] people-brief: praise words stripped from a prompt
- [W] concept-sheet: sentences dropped by later words
- [W] concept-wire: claim words and AI
- [W] ai-word: "AI" in page copy
- [W] concepts-written: claim words and AI at render
- [W] concept-whole-offer: all, every, feature patterns
- [W] concept-copy and copy-gate: first-screen words, "!", AI
- [W] concept-card-lines: demo-label sentences dropped
- [W] site-promises, site-claims, site-turns: result words
- [W] site-people-words: "AI specialists"
- [W] site-copy-page, site-headline, site-copy-shape: Arabic, AI
- [W] site-standins-repair: words rewritten silently
- [W] web-guide: money words in guide text
- [W] website-build-maker, removed-words, ui-bans rules: word lists
- [L] card-ban-surface: Arabic prefixes, "scan me"
- [L] logo-ban-cliche: marks filtered by cliche tags
- [SG W] seo-geo-g-extra noClaims, staleStats, takeaways, UAE
- [SG W] seo-geo-g links, more, content: anchors, stuffing, words
- [SC CA] social-hashtags: spam and unrelated tags
- [SC U] national-dress: dress words with dialect context
- [SC U] genfilm craft, rules, director, sound: prompt words
- [SC CA U] ad-script (engine): ask verbs, "stock"
- [U SC] generation-plan schema: words on screen
- [W SC CA L SG U] arabic-gate rules, arabic-check: other-country words
- [W] council-gates: AI and claim words
- [W] contract creative-direction: "as written" words
- [L] contract logo-brief: trade mark words
- [SG SC CA] contract promises and attention rules: reach promises
- [all] contract positioning-check: stock phrases, superlatives
- [all] intake-chat-facts: placeholder words

## mixed: to be split

- [all] read-carry: "Not known" against intake answers
- [W SC CA U] owner-terms-gate: free, price, VAT, hosting, rounds, AI
- [SC CA] comment-reading: the owner terms
- [all] gen-loop-chat: the owner terms in a chat reply
- [SC CA U] scene-drink: alcohol words
- [W] concept-facts: coming, countries, claim words
- [W] concept-signed: language-switch and header words
- [W] brief-coverage: "+N more", coming soon, product names
- [W] change-list: removed item names anywhere in the text
- [W] card-preview-read: price, AI, later words, rivals, names
- [W] site-copy-gates: price, ERP, date, compliance, country, AI
- [W SC CA] brand-rules: tool names, modules, "replaces staff", AI
- [W] site-sheet-checks, site-legal-offer
- [W] site-engine-check and arabic-gate spoken words
- [W] website-build-maker pageFaults: lorem, claim words, ERP
- [L] card-ban-text: prefixes, free mail, placeholders, hijri
- [SG] seo-plan-rules: claim words, non-AED
- [SG W] seo-geo-g-extra uaeCurrency
- [SC CA] social-positioning, social-refused: brand and refused things
- [SC CA U] social-film-script: claim words, drink, figures
- [SC CA U] social-people: real persons, modesty, child words
- [SC CA] trend.ts real names; social-caption-gate
- [CA SC] ads-words-gate: guaranteed, best; client never-say list
- [CA SC] ads-reply-rules: claim and free words in a reply
- [SC CA W] pack script gates: promises, dialect, claims, superlatives
- [SC CA] policy-door: banned and approval-needed sector words

## exact fact or action: stays

- [W L SC U] pre-make: banned path (code-drawn, rival capture)
- [W] concept-expand: the pick's banned terms, invented figures
- [W] site-page-checks, site-guard, site-return-edits: required text
- [W] web-claims, ui-bans-media: unfiled quotes, stock hosts
- [SG W] seo-geo-g-intl: maker and product names
- [SC CA] social-languages, social-arabic: script not ordered
- [SC U] people-age: adults only
- [U] genfilm-record: banned strings in the run record
- [all] arabic-gate: figures and brand name kept
- [W] opening-guides, screen-choice: which file or picture name is meant
- [all] settled-lines: the exact old words of a settled answer
- [CA SC] toolhost-recommend: price or percent not held
- [all] toolhost-prices: model and maker names to a client

## Scenario run (stand-in models, no paid call)

`node --import tsx tools/meaning-check-scenario.mjs`: the real loop and
the real pool sections. Columns: service, case, result, reads, batches,
size.

```
website | harmless live | clear
  reads 1, batches 6, 2.16M chars, files 31+242+61
website | mark, mended | clear
  reads 2, batches 6, 2.16M chars, files 31+242+61
website | mark, kept | blocked, refused
logo-and-identity | harmless live | clear
  reads 1, batches 5, 1.77M chars, files 28+208+34
logo-and-identity | mark, mended | clear
  reads 2, batches 5, 1.77M chars, files 28+208+34
logo-and-identity | mark, kept | blocked, refused
social-content | harmless live | clear
  reads 1, batches 6, 2.06M chars, files 32+237+50
social-content | mark, mended | clear
  reads 2, batches 6, 2.06M chars, files 32+237+50
social-content | mark, kept | blocked, refused
seo-geo | harmless live | clear
  reads 1, batches 5, 1.69M chars, files 26+215+21
seo-geo | mark, mended | clear
  reads 2, batches 5, 1.69M chars, files 26+215+21
seo-geo | mark, kept | blocked, refused
social-campaigns | harmless live | clear
  reads 1, batches 6, 2.00M chars, files 28+251+45
social-campaigns | mark, mended | clear
  reads 2, batches 6, 2.00M chars, files 28+251+45
social-campaigns | mark, kept | blocked, refused
ugc-photo-video | harmless live | clear
  reads 1, batches 5, 1.84M chars, files 26+226+36
ugc-photo-video | mark, mended | clear
  reads 2, batches 5, 1.84M chars, files 26+226+36
ugc-photo-video | mark, kept | blocked, refused
```

## The reader for pages, scripts, shots and people pictures

`tools/lib/meaning-reader.mjs`: one call a piece on Sonnet. The system
text is the rules of that kind only: 718 to 973 characters, about 180 to
250 tokens (estimate, four characters a token). The message is the piece
whole: about 1,000 tokens for a site page, 1,500 to 2,500 for a script
or a shot list, under 300 for people scenes (estimates from their usual
size; no paid call was made, so no cost is measured). The answer is under
200 tokens. Its judgement is not yet proven live: the tests use a
stand-in model.

Still refusing by word, because no reader is joined on that road: the
site guard and returned-page points, a motion's craft line, a reel's
planned scenes (`social-scenes.mjs`), design specs and the speaker
portrait.
