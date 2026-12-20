# Pronunciation lexicon and normalisation before speech

## Trigger

An Arabic voice script passes the
[voice script review](review-voice-script.md) and goes to a speech
engine or a studio. Step 5 of that review lists the names; this
playbook turns the list into a lexicon and checks the text.

## Lexicon format (W3C PLS 1.0, Recommendation 14 October 2008) [S32204]

- File: XML, root `<lexicon version="1.0">` in the namespace
  `http://www.w3.org/2005/01/pronunciation-lexicon`, with `alphabet`
  (`ipa` unless the engine names its own) and `xml:lang` (`ar` for
  Arabic) on the root. Media type `application/pls+xml`.
- One `<lexeme>` per word. It holds one or more `<grapheme>` (the
  spelling as written, with its marks if the script has them) and
  either a `<phoneme>` (the sound) or an `<alias>` (a respelling in
  ordinary words, for an abbreviation).
- Several pronunciations of one word: the engine uses the first one in
  document order that has `prefer="true"`; with none marked, the first
  in document order. Give `prefer` to exactly one.
- A `role` attribute separates two readings of one spelling (noun
  against verb) when the script marks which one it means.
- A match needs the same Unicode characters: matching is sensitive to
  case and diacritics, and white space runs reduce to one space.
  List the spelling both with and without marks when the script may
  carry either.

## Method

1. Take the "Said as" list from the sheet. Done when each name,
   place and brand word has a source: the client's confirmation.
2. Write one `<lexeme>` per entry. Write the phoneme from the
   client's confirmation, never from your own reading; you cannot hear
   it [limit]. Done when each has a confirmer.
3. Abbreviations: use `<alias>` with the spoken words (`<grapheme>` the
   abbreviation, `<alias>` the full phrase in Arabic). Never read a
   Latin acronym letter by letter without a decision on the sheet.
4. Foreign abbreviations and acronyms: use the Arabic equivalent if
   one is established; if none exists or it is ambiguous, transliterate
   inside double quotes; add a descriptive word if the reader needs it
   [S32200].
5. Run the normalisation checks below on the whole script, then on the
   lexicon file.
6. Test: generate one short take per lexeme and have the Arabic gate (4me)
   and the client's confirmer check them. Record as "automated check"
   until the client confirms.

## Normalisation checks before release

- [ ] No digit, symbol (`%`, `+`, `@`, `#`), currency code or
      abbreviation reaches the engine: each is words in the right
      case.
- [ ] Each lexeme spelling occurs in the script exactly as written,
      with the same marks; a mismatch means the entry never fires.
- [ ] Latin names are spelled in Arabic letters in the script unless
      the sheet says the engine reads them in a second language.
- [ ] Hamza and ta marbuta forms in the script and the lexicon are the
      same; `ة` and `ه` at a word end are not interchangeable.
- [ ] No kashida or other join-only character inside a word.
- [ ] The file loads (well-formed XML, UTF-8) in the engine's own
      validator before any take is paid for.

## Worked case

Script word `الشارقة` is listed twice, once with marks and once without;
the engine matches only the unmarked spelling in the script. The
fix is to list both graphemes under one lexeme. The abbreviation
`ش.م.ع` becomes `<alias>شركة مساهمة عامة</alias>`.
