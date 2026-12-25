# D62 questions: cro-specialist depth wave 8

Technical questions with keys (4gs). Core, expert, selection (4gx).

### D62-Q7 (core)
What penalty does the portal state for misleading prices, and how does
it change how you rank findings?

Expected answer: Up to two years' imprisonment and a fine up to AED 2
million for misleading prices or false data; price mismatches rank first.
It is a ranking reason, not a finding of breach.
File: `frameworks/claims-cross-check.md`

### D62-Q9 (core)
Which UAE mobile prefixes does libphonenumber's pattern accept and what
rule follows?

Expected answer: Nine digits starting 50, 52, 53, 54, 55, 56 or 58
(`5[02-68]\d{7}`); validate with a library, never hard-code the list.
File: `uae.md`

### D62-Q10 (expert)
A report says mobile connections are 202% of the population. What is
wrong with reading that as mobile web use?

Expected answer: It counts cellular connections, not web use; no sourced
share of web traffic from mobile was found, so read it from the client's
own analytics.
File: `uae.md`
