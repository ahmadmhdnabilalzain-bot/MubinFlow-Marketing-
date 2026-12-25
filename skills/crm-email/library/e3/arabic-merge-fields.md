# Arabic merge fields: names, gender, counts, dates

Verified: 2026-12-14

Read before any Arabic or bilingual message carries a name, a count,
a date or a gendered verb from a CRM field. A merge field is a
sentence you cannot proofread at send time, so the rules go in the
template. Held in brief at step 7 of
[segmentation](../../playbooks/segmentation-personalisation.md); this
file is the full rule set. Script:
`scripts/merge-check.mjs` (plural forms, gender variants, fallbacks,
`<bdi>` around name tokens).

## When to use, and when not

Use for every template with a token in Arabic text. Do not use to
decide register or dialect: that is the client's `arabic-brand-sheet`
and the Arabic editor's call ([languages](../../../uae-market/languages.md)).

## 1. Names

Names do not split into one given and one family name everywhere; the
W3C lists differing order, several name parts and word forms that change
with gender, and one Arabic chain of name parts [S10101].

1. **Store what the person typed, in two fields**: the name as written
   (any script) and the name to greet with. Never build the greeting by
   splitting the first word of a long name. Done when the form has a
   "what should we call you" field or the greeting falls back.
2. **Never transliterate by rule.** An Arabic name typed in Arabic stays
   Arabic; a Latin name stays Latin. Machine transliteration of
   "Mohammed" gives several spellings and each person has one. Trap:
   a script that writes the Arabic name from the Latin one for the
   Arabic version of the same email.
3. **Greeting by tier.** Use the greeting name when held; else a
   neutral "عميلنا العزيز" or "Dear customer"; never "Dear ," and
   never "Dear Customer Customer". Test with an empty value, a single
   word, a name of five parts and a name with a title typed into it.
4. **Titles and honorifics are the person's, not yours.** Do not add
   "Mr", "Ms", "السيد" or "الأستاذ" from a gender field or a guess;
   add one only where the person typed it or the client's sheet says
   a formal register for that audience [judgment].
5. **A name in a sentence of the other script** is isolated, not
   converted: wrap the token in `<bdi>` so a Latin name inside Arabic
   text cannot pull the neighbouring punctuation across [S10106][S8].
   Trap: a full stop or comma moves to the wrong end after a Latin name.
6. **Sort and match on a normalised copy**, display the original. Fold
   the Arabic forms of alef, the final yeh and teh marbuta, and strip
   diacritics and tatweel for matching only [judgment]. Never write the
   folded copy into the message.

## 2. Gender

Arabic verbs, adjectives and imperatives agree with the person
addressed ("اطلبي" to a woman, "اطلب" to a man).

1. **Use the field only if the person gave it** and the form said why
   ("to address you correctly"). Never infer from a name or photo; the
   [UAE file](../../uae.md) bars it.
2. **Three variants per gendered line**: feminine, masculine, and a
   neutral that avoids agreement ("يمكنكم الطلب"; a noun phrase;
   "الطلب متاح الآن"). Empty or "prefer not to say" gets the neutral,
   never the masculine by default.
3. **Rewrite rather than branch** where you can: a line with no
   second-person verb needs no branch, and fewer branches means fewer
   tests. Depart: a single-gender audience (a women-only studio) may use
   the one form, on the client's written word.
4. **Counted people and plural address** use the plural. Trap: a family
   plan email in the masculine singular because the account holder is
   recorded male.

## 3. Counts and units

Arabic has six plural categories for whole numbers: zero (0), one (1),
two (2), few (3 to 10, and 103 to 110), many (11 to 99, and 111 to 199)
and other (100 to 102, 200 to 202 and so on) [S10100]. The noun and the
digits change with the category.

| n | category | points (example, noun form only) |
|---|----------|----------------------------------|
| 0 | zero | لا نقاط |
| 1 | one | نقطة واحدة |
| 2 | two | نقطتان |
| 3 to 10 | few | {n} نقاط |
| 11 to 99 | many | {n} نقطة |
| 100 to 102 | other | {n} نقطة |

1. **Build one form per category into the template**, selected by the
   number, not by "if n > 1". Run `merge-check.mjs` on the spec; it
   fails when a category is missing and tests n = 0, 1, 2, 3, 11, 100,
   103 and 111.
2. **Dual forms take no digit**: write "نقطتان", not "2 نقطتان".
3. **Keep the digit style the client's sheet sets** (Western or Arabic-Indic
   digits) and use one across the email, the subject and the
   preheader ([digits and bidi](../../../uae-market/digits-and-bidi.md)).
4. **Money**: put the amount and the code or symbol in one isolated
   unit (`<bdi>`), AED as the client writes it; the order of number and
   currency follows the sheet. A decimal and a thousands separator are
   set once for the whole programme, never per template.
5. **Counts that can be fractions** (kilograms, hours) use the "other"
   form; check one test row with 1.5.
6. **English counts** need only one and other; keep a separate English
   spec rather than reusing the Arabic one.

## 4. Dates and times

- Store the date as a date, format at send. Gregorian is the default for
  business messages; show a Hijri date only where the client's sheet asks
  and only as an estimate until announced ([calendar](crm-calendar-uae.md)
  and [S10102]).
- A weekday name is looked up in the recipient's language, not typed.
- Times are 24-hour or 12-hour by the sheet, with the zone only for
  multi-zone audiences. A date inside Arabic text is isolated like a
  name token.

## Choosing

- **One template with branches** fits a single-brand programme with
  clean gender and language fields and a small count of variants.
  Does not fit when a third of the fields are empty: branches then
  hide the neutral line nobody tested.
- **Separate Arabic and English templates** fit every client with a real
  Arabic audience. Cost: two files to keep in step. Why not machine
  mirroring: a mirrored layout is not an Arabic sentence
  ([RTL email](../g6/rtl-email-build.md)).
- **Neutral wording only** fits a first release where gender is not
  yet collected, and any client who will not store it. Cost: stiffer
  copy; fine for service and receipt messages.
- **Collecting gender** fits retail and lifestyle brands with a stated
  reason on the form. Does not fit a client who cannot store it
  lawfully; the client's adviser confirms
  ([compliance](../../../compliance/SKILL.md)).

## Run here

`scripts/merge-check.mjs` was run on a deliberately faulty spec (two
plural forms of six, a field with no fallback): it named every missing
category and the fallback and exited 1. On an Arabic line with a bare
`{{first_name}}` it reported the token outside `<bdi>`. Six unit tests
pass. The Arabic wording itself was not judged by the script; the
Arabic editor and the automated checks do that.

## Quality gate

Pass when: every token has a fallback and an empty test; a Latin name,
an Arabic name, a five-part name and a title-bearing name render; the
plural spec passes with all six categories; each gendered line has
three variants; name and money tokens sit in `<bdi>`; and the Arabic
gate and editor have checked the rendered test, not the template.
