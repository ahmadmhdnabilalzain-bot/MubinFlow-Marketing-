# D88 questions: font reads of 2026-12-14

Source: `skills/design-foundations/fonts/google-fonts-read.md`.

## Q1 (recall)
Which licence do all 97 catalogue families carry, and where was it read?
Expected answer: SIL Open Font License 1.1, from each family's
`METADATA.pb` and `OFL.txt` in the Google Fonts repository, read on
2026-12-14 [S20700].

## Q2 (expert)
What did the 2026-12-14 read correct in the catalogues?
Expected answer: Cairo's `slnt` axis runs -11 to 11, not 0 to 11.

## Q3 (expert)
A client wants Lora subset and renamed by a build tool. Is there a
licence issue to check?
Expected answer: Lora carries a Reserved Font Name notice; a modified
version, a subset included, may not keep the name unless the holder
permits it, so rename it or keep the original bytes [S2].

## Q4 (selection)
A brief needs a government-style Latin sans with no naming risk when
subset: Public Sans or Source Sans 3?
Expected answer: Public Sans; Source Sans 3 carries a Reserved Font Name
notice, Public Sans does not.

## Q5 (selection)
A brief names a font not in the catalogues. What do you do first?
Expected answer: read its `METADATA.pb` and `OFL.txt`; if the licence is
not OFL, treat it as paid and use the licences file.

## Q6 (recall)
Does the Google Fonts FAQ allow commercial use?
Expected answer: yes, including in a product that is sold, under the
licence's conditions [S20701].
