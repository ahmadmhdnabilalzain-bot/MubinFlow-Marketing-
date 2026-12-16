# Website Arabic questions, part 1 (senior audit, website order)

Technical questions on the website files. Answers name the file. About
a third are expert; five are selection questions.

### QA1 [factual]
What register does website Arabic take, and where does dialect belong?
Expected answer: Modern Standard Arabic as an Arabic newspaper writes it,
no dialect, no accent (ledger 4ke); dialect belongs to each client's
social media, decided per client.
File: `playbooks/review-website-arabic.md`

### QA2 [factual]
Name the six line-by-line tests of the website register review.
Expected answer: Marker, over-ornate, calque, loanword, acronym and
courtesy tests.
File: `playbooks/review-website-arabic.md`

### QA3 [selection]
A line reads `سوف نقوم بالإجابة على استفساركم في حال تمكننا من ذلك`, stiff
and legalistic. Which test fails and what is the direction of the fix?
Expected answer: The over-ornate or calque test: a plain contemporary
standard line is preferred (for example `سنرد على استفسارك`).
File: `playbooks/review-website-arabic.md`

### QA4 [factual]
Which digit family does a website default to, and what are the date and
thousands rules?
Expected answer: Western digits 0 to 9 unless the sheet says otherwise; a
comma for thousands; day, month name, year; one family per page.
File: `playbooks/review-website-arabic.md`

### QA5 [factual]
Which punctuation marks does Arabic web text use, and what are the
quotation marks?
Expected answer: Arabic comma `،`, semicolon `؛`, question mark `؟`, and
guillemets `« »` for quoted names of sections and services.
File: `playbooks/review-website-arabic.md`

### QA6 [expert]
Why does the editor review title, description, alt text and URL words,
not only the page text?
Expected answer: They are Arabic the visitor and search read; the
description is a unique summary cut to device width, alt text is
meaningful or empty, and URL words follow one site rule, percent-encoded
in links.
File: `playbooks/review-website-arabic.md`

### QA7 [factual]
What does the editor tell the designer about letter spacing and italics
in Arabic?
Expected answer: No letter spacing in Arabic body text because letters
join; no italics or slant; emphasis by weight or colour, sparingly.
File: `frameworks/arabic-web-typography.md`

### QA8 [factual]
What size and line height do the rules ask for Arabic body text?
Expected answer: 16 pixels or larger and a line height of at least 1.5
for body paragraphs; headings may tighten, not below 1.
File: `frameworks/arabic-web-typography.md`

### QA9 [expert]
Two sources give line length for reading: 60 to 100 and 80 at most.
Reconcile them for a phone.
Expected answer: The UAE guidance gives 60 to 100 characters with spaces;
the accessibility standard (AAA) asks 80 at most and no justification. A
phone portrait column holds fewer; do not force longer lines; cap
desktop columns near 80.
File: `frameworks/arabic-web-typography.md`

### QA10 [selection]
A designer sets a 48-pixel Arabic heading with a tracking value copied
from the English style. What is the finding and the fix?
Expected answer: Letter spacing breaks Arabic joins; remove it from the
Arabic block; heading line height may tighten but not below 1.
File: `frameworks/arabic-web-typography.md`

### QA11 [factual]
Which Arabic word is the premium of a conventional policy, and which is
the contribution of a takaful product?
Expected answer: `القسط` for conventional; `المساهمة` for takaful; the
policy document wins.
File: `frameworks/web-ui-and-insurance-terms.md`

### QA12 [expert]
A private insurer's site uses `المتعامل` for customers. Is that an error?
Expected answer: It is the government's word for people served by
government; a private business uses its sheet's word; flag it and ask
the sheet.
File: `frameworks/web-ui-and-insurance-terms.md`

### QA13 [selection]
The menu reads `اتصل بنا`, `من نحن`, `ماذا نقدم`. What is the finding?
Expected answer: Mixed formality levels; `ماذا نقدم` and `من نحن` are
informal and `اتصل بنا` formal in the guidance's table; choose one level
and hold it for the whole menu.
File: `frameworks/web-ui-and-insurance-terms.md`

### QA14 [factual]
Where does a website word come from when the sheet and term base are
silent, in order?
Expected answer: The product's own interface strings, the term base, the
government's technology terms, the guidance's Arabic examples, and for
insurance the client's policy wording first.
File: `frameworks/web-ui-and-insurance-terms.md`

### QA15 [selection]
A site string reads `نحن نعمل بإذن الله على تسليم طلبك خلال يومين`. What
does the editor do?
Expected answer: Raise the blessing beside a delivery promise to the
gulf-reader and the Creative Director; the editor does not settle a
religious phrase alone; the plain line `نسلّم طلبك خلال يومين` with the
client's confirmation of the promise is the offered fix.
File: `playbooks/review-website-arabic.md`

### QA16 [expert]
A page's CSS matches `:root[lang="ar"]` exactly and the developer plans
`ar-AE`. What does the editor warn?
Expected answer: Change the selectors to match `ar-` too, or the Arabic
typography silently stops applying.
File: `frameworks/arabic-web-typography.md`

### QA17 [selection]
Arabic footer headings are set at 13.6 pixels. What does the editor say?
Expected answer: The 16-pixel floor is for body text; ask for 1rem on
labels and report anything below about 14 pixels as a note, a judgment.
File: `frameworks/arabic-web-typography.md`

### QA18 [expert]
A text names its sector `القانون` for "Legal" beside trade names. What is
the right handling?
Expected answer: It means "the law"; propose `الخدمات القانونية`, record an
open item, and let the client say what the product serves.
File: `frameworks/web-ui-and-insurance-terms.md`
