# Editor depth questions, unit D18

Technical questions on the files deepened in the fourth depth wave. Half
are expert and a third are selection questions. Answers name the file.

### QD1 [expert]
A draft says `اثنتا عشرة سنة` for twelve years and `ثلاث وعشرون سنة` for
twenty-three years. Right or wrong, and why?
Expected answer: Both right. 11 and 12 take the gender of the noun (سنة is
feminine, so اثنتا عشرة); in 20 to 99 the units come first and 3 to 9 take the
opposite gender (ثلاث with a feminine noun). The noun is a singular
accusative.
File: `frameworks/spelling-agreement-grammar.md`

### QD2 [expert]
Review: `وصلوا الموظفون إلى الاجتماع`. What is the fault and the fix?
Expected answer: Verb before its subject agrees in gender only, so `وصل
الموظفون`. `الموظفون وصلوا` is also right: subject-first gives full agreement.
Level 4.
File: `frameworks/spelling-agreement-grammar.md`

### QD3 [factual]
An ordinal appears as `اليوم الثالثة`. Fix and rule.
Expected answer: `اليوم الثالث`. Ordinals are adjectives and agree in gender
with the noun; they do not take the opposite-gender form of the cardinal.
File: `frameworks/spelling-agreement-grammar.md`

### QD4 [selection]
A caption holds `مسئول` while the sheet is silent and the rest of the piece
uses `مسؤول`. Fix, ask or leave, and why not the others?
Expected answer: Make the piece consistent with its own majority form and log
the choice once; both forms are in use. Not a level 4 finding, and not an
escalation.
File: `frameworks/spelling-agreement-grammar.md`

### QD5 [expert]
List six places where second-person gender hides in a line.
Expected answer: The verb, the adjective describing the reader, the
participle, a vocative, a job or courtesy title, and a dialect spelling such
as a feminine suffix written with ج. The suffix ـك alone is written alike for
both.
File: `frameworks/gender-and-address.md`

### QD6 [selection]
A clinic's women-only skin programme asks for a headline. The sheet says
impersonal. Which form and why not the others?
Expected answer: Amend the sheet first if the targeting is women only, then
use the feminine; otherwise a noun form. Not the slash form (a form-field
look) and not `هل تعانين` (asserts sex and condition against platform rules).
File: `frameworks/gender-and-address.md`

### QD7 [factual]
A mixed group of readers: which plural does standard grammar use, and does it
claim the audience is male?
Expected answer: The masculine plural; it is agreement, not a claim about the
audience.
File: `frameworks/gender-and-address.md`

### QD8 [expert]
A reply template reads `شكراً عزيزي العميل`. What is the risk and a safe form?
Expected answer: It addresses every customer as male. Use a noun form or the
plural, such as `شكراً لثقتكم` or `عملاءنا الكرام`, and test each template
slot.
File: `frameworks/gender-and-address.md`

### QD9 [factual]
What full-date pattern does the Arabic (UAE) locale data give?
Expected answer: `EEEE، d MMMM y`: weekday, Arabic comma, day, month name,
year.
File: `frameworks/numerals-dates-currency.md`

### QD10 [expert]
A UAE draft writes `10 كانون الأول 2026`. Finding and fix?
Expected answer: Levantine month name, read as another country's; use `10
ديسمبر 2026`. Level 4.
File: `frameworks/numerals-dates-currency.md`

### QD11 [selection]
The sheet is silent on digits and a social caption mixes Latin names and
prices. Which family, and why not Arabic-Indic?
Expected answer: Western digits and ask for a sheet line; Arabic-Indic digits
next to Latin text reorder and read as two families in one piece.
File: `frameworks/numerals-dates-currency.md`

### QD12 [expert]
Where do the percent sign and a currency sign go next to a number in a right-
to-left run, and what is the trap?
Expected answer: They take the number's direction and sit beside it with no
space; in a reordered line they can jump, so check the layout proof.
File: `frameworks/numerals-dates-currency.md`

### QD13 [expert]
Two files hold the same name with shadda and fatha, typed in different orders.
They do not match. Why, and what is the test?
Expected answer: Raw strings differ; after NFC both become the same string
with the fatha before the shadda. Normalise both sides before comparing.
File: `frameworks/diacritics.md`

### QD14 [factual]
What combining class does shadda have against fatha, and what follows?
Expected answer: Shadda is 33 and fatha is 30, so normalisation puts fatha
first.
File: `frameworks/diacritics.md`

### QD15 [selection]
A lettered title `جمال` has two readings and nothing in the frame settles it.
Mark or reword, and why not the other?
Expected answer: Reword with context (`جمال بشرتك`). A mark is lost in
layouts, subtitle tools and search boxes.
File: `frameworks/diacritics.md`

### QD16 [expert]
What is the only correct way to write the sound alif plus alif in قرآن?
Expected answer: One alif with madda, آ. Two alifs in a row is a typing error.
File: `frameworks/diacritics.md`

### QD17 [expert]
A designer wants names stretched on a card. Where is the stretch made, and
what is the finding if it is typed?
Expected answer: At render time by kashida justification. Typed tatweel
changes the string, so a search for the raw name misses it.
File: `frameworks/punctuation-and-marks.md`

### QD18 [selection]
An ad caption ends `اطلب الآن!!!`. Fix in an ad and in a social caption, and
why the difference?
Expected answer: One mark in both. In an ad the repeat can break a platform's
punctuation policy (level 4 risk); in a post it is style, level 5.
File: `frameworks/punctuation-and-marks.md`

### QD19 [factual]
Which three marks have their own Arabic code points and must replace the Latin
forms?
Expected answer: The comma ، , the semicolon ؛ and the question mark ؟.
File: `frameworks/punctuation-and-marks.md`

### QD20 [expert]
Kashida or tatweel for justifying a paragraph, and what limits kashida?
Expected answer: Kashida, applied by the engine. Too much or too long gives
uneven colour, and several close together look unnatural; at most one per word
by preference.
File: `frameworks/punctuation-and-marks.md`

### QD21 [selection]
A fluent line claims `الأفضل في الإمارات` and the brief makes no such claim.
Level, and why not 5?
Expected answer: Level 2, wrong meaning or unsupported claim. Fluency hides it
and the client carries the risk.
File: `frameworks/severity-ranking.md`

### QD22 [expert]
Map the five levels to MQM dimensions for a client report.
Expected answer: 1 audience appropriateness; 2 accuracy; 3 accuracy or locale
conventions; 4 linguistic conventions or terminology; 5 style.
File: `frameworks/severity-ranking.md`

### QD23 [factual]
Name the seven MQM top dimensions.
Expected answer: Terminology, accuracy, linguistic conventions, style, locale
conventions, audience appropriateness, design and markup.
File: `frameworks/severity-ranking.md`

### QD24 [expert]
A price is 120 in Arabic and 150 in the English. Level and result?
Expected answer: Level 3; the result is return, and which figure is right is
asked of the client through the account manager.
File: `frameworks/severity-ranking.md`

### QD25 [expert]
A fuzzy match of 85 per cent in one tool and 85 in another: comparable?
Expected answer: No. Percentages are not comparable unless the scoring method
is stated; record the method.
File: `frameworks/term-base.md`

### QD26 [selection]
A term used by only one client. Base or sheet, and why not the other?
Expected answer: The sheet. In the base it could be applied to another client
by mistake.
File: `frameworks/term-base.md`
