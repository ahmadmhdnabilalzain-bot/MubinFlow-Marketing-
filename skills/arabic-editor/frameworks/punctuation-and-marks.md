# Punctuation and typographic marks in Arabic

Verified: 2026-12-14

Read when a piece shows Latin punctuation inside Arabic, odd stretched
letters, stray marks, or numbers and signs in the wrong form. Not for
direction problems in mixed lines: see the mixed-direction framework.

## The marks

- Arabic comma ، (U+060C), semicolon ؛ (U+061B), question mark ؟
  (U+061F) and percent sign ٪ (U+066A) have their own code points
  because their shape differs from the Latin marks. Most other marks
  are shared with Latin. [S6] The full stop, the colon and the
  exclamation mark are the Latin forms.
- Quotation marks: « » in print and many sites, or " ". The sheet
  decides; one form per piece. Brackets and quotes take the direction
  of the text around them. [S6]
- Arabic decimal ٫ and thousands ٬ separators go with Arabic-Indic
  digits only. [S2]

## Rules

1. Use ، ؛ ؟ in Arabic sentences; a Latin "," or "?" inside Arabic
   is a finding (level 4). [judgment]
2. No space before ، ؛ ؟ . : ! and one after. No space inside brackets
   or quotation marks.
3. One exclamation mark at most, and none on a medical, complaint or
   safety line; Google's policy does not allow
   punctuation that is not used correctly or for its purpose. [S12] A
   row of "!!!" or "؟؟؟" is style (level 5) in a post and a policy
   risk in an ad.
4. Tatweel (ـ): never to stress a word ("جمـــيل"); only a designer
   stretches a line. [S2] Elongated letters (جداااا) belong to casual
   dialect posts, not to a brand voice. [judgment]
5. Do not type "الـ" before digits ("الـ10"); write the ordinal in
   words or reword. Exception: a subtitle file for Netflix follows
   Netflix's own rule, which asks for the kashida there ("القرن الـ15")
   [S27]; say which rule you applied.
5a. **Kashida on the article before a quotation mark or bracket.**
   Rule (Netflix Arabic guide, retrieved 2026-12-14 [S38400]): add a
   kashida (U+0640) to the article when it comes before double
   quotation marks or brackets, and keep the article outside the
   marks. Wrong: `"ال"برونكس`. Right: `"الـ"برونكس`. Fix: type
   `الـ` (ا, ل, U+0640) directly before the mark, and move the
   article out of the quotes if it sits inside. Scope: a Netflix
   file follows it; for client copy say which rule you applied, as
   in rule 5. Done when no article stands bare before a mark.
6. The slash in "و/أو" is fine; in "احجز/ي" it is not (gender
   framework).
7. Hashtags: words joined by an underscore, no punctuation inside.
8. A full stop ends a sentence; Arabic often runs longer sentences
   with "و" and "،". Do not chop a clause into fragments to imitate
   English.
9. Emoji go at the end of a line in an Arabic caption, away from a
   Latin name or a number, so they do not take part in the reordering.
   [judgment]

## Joining and stretching

Read when a layout asks for stretched names, forced joins or "justified"
Arabic. Three different things get mixed up; keep them apart. [S2]
[unverified here: how a given font and engine render each]

1. **Read what the requirement asks for** and answer that, not your own
   view of the characters. Done when the finding quotes the
   requirement's words.
2. **Separate the three things.**
   - Tatweel U+0640 is a character in the string. It breaks search,
     matching and name equality, because "عبـدالله" is not the string
     "عبدالله".
   - Kashida justification is done by the layout engine at render
     time. It changes no string.
   - ZWJ U+200D forces a join and ZWNJ U+200C stops one. Both are
     invisible characters inside the string.
3. **Never rewrite a set of display names to meet it.** Ask the client
   and the designer which names are affected, and keep the raw string.
   Done when the list of affected names is in the client question.
4. **Give a test plan:** render the string in the named font, search
   for the string, match it against the raw name held in the data.
   The check runs on your text (`scripts/joining-scan.mjs`): it lists
   U+0640, U+200C, U+200D, U+200E, U+200F and U+061C with positions.
   Done when each string has a scan line or "scan not seen".

Worked example (Nujoom Rewards, fictional loyalty card). The layout
asks: "stretch each member name to fill the strip". The designer's
file holds "عبـــدالله", "مريم" and a name typed with a ZWNJ.
Scan: the first has three tatweels (positions 2, 3, 4), the second
none, the third a ZWNJ at 1.
Finding (level 3): the first string is a different string from the
member's name, so a search for "عبدالله" misses it and the card no
longer matches the member list. Answer to the requirement: ask the
layout engine to justify (kashida at render), leave every stored name
raw. Client question through the account manager: which members' names
sit on the card, and is the ZWNJ in the third name intended? Test
plan: render all three in the named font, search each raw name, match
each against the member list. Not run here: the render.

## Worked mini-example

Draft: "هل تبحث عن قهوة طازجة? اطلب الآن!!!" Findings: Latin question
mark (level 4), three exclamation marks (level 5, policy risk in an
ad). Fix: "هل تبحث عن قهوة طازجة؟ اطلب الآن!"

## Failure modes

- Keyboard layouts that type the Latin marks; the whole caption is
  wrong the same way. Scan for the pattern, not for one instance.
- Punctuation fixed in the copy and re-broken in the layout.

## Settings from the layout requirements (read 2026-12-14)

- Percent and currency signs beside a number take the number's
  direction; the Arabic percent sign ٪ goes with Arabic-Indic digits,
  and the Latin % with Western digits, placed without a space. [S13706]
- Kashida is applied by the layout engine at render time and is best
  kept to a few chosen joins: too much, or too long, gives an uneven
  colour of the text, and several kashidas close together look
  unnatural. A word takes at most one by preference. [S13706]
- Tatweel is a real character with a fixed width. It suits narrow
  fixed-width settings but is not the way to justify a line.
  [S13706]
- Stretching a word for emphasis or a drawn-out sound is a design device
  and not equal between letters. It is the designer's, never in the
  string. [S13706]

## Method for a punctuation pass

1. Search the file for the Latin ? , ; in Arabic runs (the three marks
   with Arabic forms). One search, then list the lines.
2. Search for tatweel U+0640 (use the joining scan) and for runs of
   two or more of ! or ؟.
3. Check spaces before and after each mark and inside brackets.
4. Check quotes: one form per piece, and the arrows that follow
   direction.
5. Check the layout proof for marks that moved to the wrong end.
Starting point: an automatic scan, then a read. Depart when the file is
a subtitle file: the platform's own style guide wins.
Trap: fixing the copy and not the template that reinserts the Latin
mark.

## Choosing: how strict to be

- Ad copy for a platform with a punctuation policy: strict, remove
  repeats. Why not leave as style: the policy can reject the ad.
- A social caption: one mark per sentence, no
  repeated marks. Why not allow elongation: it reads as casual speech
  and not as the brand.
- A legal or notice text: Arabic marks throughout, quotes as the sheet
  gives. Why not Latin marks: a reader notices at once.
- A designed title that stretches letters: leave the string, ask the
  designer for render-time kashida. Why not type tatweel: it changes the
  string and breaks matching.
Fits: finished copy and lettered titles. Does not fit: a bidi reordering
problem (mixed-direction framework).
