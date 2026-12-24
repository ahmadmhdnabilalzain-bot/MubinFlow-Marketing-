# Search by meaning: the live run

2026-12-24. The runner's own search (`Knowledge.searchRanked`), full
search required, the real reader (Claude Sonnet) through the knowledge
door, under an internal job. The last block is the same search with the
reader down.

```
## crm-email-specialist: may we text everyone on an old list who never agreed
    to hear from us
seconds 20.432; stops 0; dense true; rerank true
1. compliance/electronic-marketing.md:81-169 | 4. SMS: what TDRA says, and
    what it leaves to the telcos
2. compliance/sms-sender-ids-and-opt-out.md:17-57 | 1. The rules in one list
3. compliance/electronic-marketing.md:278-285 | 9. Hold the item and ask the
    client in writing
4. compliance/electronic-marketing.md:68-80 | 3. The Do Not Call Registry
5. compliance/data-protection.md:201-240 | 8. How marketing uses data:
    practice rules
## graphic-designer: picture descriptions for people who cannot see the screen
seconds 6.656; stops 0; dense true; rerank true
1. graphic-designer/frameworks/accessibility.md:82-94 | Choosing
2. graphic-designer/frameworks/accessibility.md:65-72 | Failure modes
3. graphic-designer/frameworks/accessibility.md:55-64 | Worked mini-example
4. graphic-designer/frameworks/accessibility.md:73-81 | If results are bad,
    check first
5. graphic-designer/sources.md:822-833 | S107
## reader down on a real order: the search cannot run in full: meaning reader
    not used: overloaded
```

The live run found two things the tests had not:

- The agent's role file, which is never indexed, was counted as missing
  from the index, so every real order would have stopped. Mended, with a
  test.
- The door packs the role's pool around each reader call: the usage
  record shows 167,410 and 185,622 input tokens (the second read 166,699
  from cache), where a bare call takes about 12,000. A search makes two
  such calls.

Not wired: the door's own `retrieve()` in `tools/lib/pool-retrieve.mjs`
still picks by words. It is synchronous and runs on every model call, so
a reader there would add two more calls to each.
