# Editor depth questions, unit D18, part three

Questions on the names, ear, phrasing, speech and audit files.

### QD53 [expert]
A name pasted from a PDF fails an exact match. First test?
Expected answer: Normalise with NFKC; presentation forms become base letters,
so the string then matches.
File: `frameworks/transliteration-of-names.md`

### QD54 [selection]
A CRM has two near-identical Arabic names. Merge on the match key alone?
Expected answer: No. The key finds candidates; merge only when a second field
(phone, email, id) agrees. Auto-merge would join two people.
File: `frameworks/transliteration-of-names.md`

### QD55 [factual]
What does a kunya do to a merge field that takes the first word?
Expected answer: It greets a man by his kunya, such as Abu plus a child's
name, not his given name.
File: `frameworks/transliteration-of-names.md`

### QD56 [expert]
A voice script says `من AED 350`. Findings and fix?
Expected answer: Latin code and digits in spoken text (level 4) and a voice
may spell or skip them. Write `من ثلاثمئة وخمسين درهماً`.
File: `frameworks/writing-for-the-ear.md`

### QD57 [selection]
A spoken ad gives a phone number. One long number or groups, and why?
Expected answer: Groups as the sheet says, each as words; listeners cannot
hold one long number.
File: `frameworks/writing-for-the-ear.md`

### QD58 [factual]
Breath-group limits for a fast and a calm read?
Expected answer: About 12 words fast and 18 calm, from ، and clause breaks.
File: `frameworks/writing-for-the-ear.md`

### QD59 [expert]
A copy has three stock openers and four intensifiers per 100 words. What does
the count prove?
Expected answer: Nothing about authorship; it only says where to read slowly.
Report quoted lines and fixes, never a score.
File: `frameworks/machine-made-phrasing.md`

### QD60 [selection]
A hedge says `يعتمد على حجم الشحنة`. Cut or keep?
Expected answer: Keep: it states a real condition. Cut hedges that only soften
a promise.
File: `frameworks/machine-made-phrasing.md`

### QD61 [factual]
What replaces an empty intensifier?
Expected answer: The fact behind it, from the brief or the claims log, or a
cut.
File: `frameworks/machine-made-phrasing.md`

### QD62 [expert]
Why does a primed transcript never confirm a name?
Expected answer: The transcriber may print the name as written even if it was
said wrongly.
File: `playbooks/review-generated-speech.md`

### QD63 [selection]
A price word differs in the transcript. Retake at once?
Expected answer: No; retake only when the cause is known, since each retry
spends the attempt budget.
File: `playbooks/review-generated-speech.md`

### QD64 [factual]
What verdict wording when no transcript exists?
Expected answer: `speech not checked`, and the take is not accepted.
File: `playbooks/review-generated-speech.md`

### QD65 [expert]
An audit shows no Arabic findings. Is the site clean?
Expected answer: No; the audit never reads Arabic, so `arabic-unread` stays
open until a machine check and the reader panel have read the pages.
File: `playbooks/site-audit-fix-list.md`

### QD66 [selection]
A wrong phone on a booking page and a mixed digit family on a legal page.
Priorities?
Expected answer: Phone now (loses enquiries today); digit family next after
asking the sheet.
File: `playbooks/site-audit-fix-list.md`

### QD67 [factual]
Who gets `arabic-lang` and `arabic-dir` findings?
Expected answer: The web developer.
File: `playbooks/site-audit-fix-list.md`
