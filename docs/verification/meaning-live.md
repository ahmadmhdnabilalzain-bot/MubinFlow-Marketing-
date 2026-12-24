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
- The door packed the role's pool around each reader call: 167,410 and
  185,622 input tokens. Mended below.

The door's own `retrieve()` picked by words at that point.

## The door: one real step of the site order

2026-12-24, `mubinflow-ae-site`, step `website-copy`, the copywriter, the
home page hero from the signed website brief. The reader runs before the
door is entered, on the door's own kind `search-reader`, which takes its
own prompts only and returns a short list.

| call | tokens in / out | USD | seconds |
|---|---|---|---|
| reader: phrasings | 1,816 / 389 | 0.011 | |
| reader: picks | 20,334 / 384 | 0.087 | 8.0 for both |
| the step's work call | 237,051 / 3,918 | 0.995 | |

Per task: the reader costs 0.10 USD and 8 seconds; the whole step 1.09 USD
and 40.6 seconds. The same task again at the door: 0 reader calls, its
pages ready in 0.3 seconds.

Pages handed, chosen by meaning: the owner guide, the company-site first
screen playbook, the web interface terms and the premium brand site
guide. By words the same task was given assessment and copy templates and
a project plan.
