# Translated-sounding Arabic, and fixes that keep the author's voice

Verified: 2026-12-14

Read when a line reads like English wearing Arabic, or when a fix is
being written for a finding. The tells list is in the `taste` pack
(`slop-arabic.md`) and the `arabic-editor` pack holds a counter
script that scores them (`scripts/translated-tells.mjs`); this file
adds the reader's method and does not repeat the lists.

## 1. Reading translated-sounding Arabic

1. **Read the tells count first** (the check runs on your text) if the
   text is a block of more than about 40 words; a high count says where
   to look, not what is wrong. Done when the count and the lines it
   flags are noted.
2. **Back-translate each flagged line literally** and set it beside
   the English brief. If the Arabic is a word-for-word of the
   English, the structure was copied; say so.
3. **Test for a verb.** Arabic copy usually moves on its verb; a line
   of noun after noun with `من خلال` and `يتم` hides who acts.
4. **Test one tell at a time against the reader,** not the list: a
   formal press line may use `يتم` in a notice and be right. Rule:
   a tell is a finding only if this reader, in this channel, hears
   the English behind it.
5. **Departure:** a legal, regulatory or technical line keeps its
   fixed phrasing; do not flag it as translated.
6. **Trap:** calling natural Modern Standard "translated" because it
   is formal. Formal is a register, translated is a structure.

## 2. The fix that keeps the voice

A fix is the smallest change that cures the finding.

1. **Quote the author's own words** in the fix: keep their nouns,
   their rhythm and their end word; change one slot.
2. **Offer two fixes at most:** the lightest, and a plainer one. Gloss
   both in English. Never rewrite the line.
3. **Check the fix against the author's other lines:** it must not
   introduce a word that appears nowhere else in the piece.
4. **Weigh the wordings** as in the table below, and write the
   comparison in the finding's "Fix" field in one line.
5. **Run the fix through the same reader** you used for the finding
   (the Emirati ear, say); a fix that cures one ear and breaks
   another is returned as `unsure`.
6. **Depart** from "smallest" when the smallest change would leave a
   level 1 or 2 finding in place; then the cure wins over the voice.
7. **Trap:** a fix that is better writing and no longer the author's;
   the editor will decline it and your finding loses weight.

- **Swap one word**. fits: a single flagged word, voice otherwise sound; does
  not fit: a structure copied from English.
- **Reorder to put the verb first**. fits: noun-chain lines; does not fit: a
  slogan whose rhythm is the point.
- **Plainer Modern Standard line**. fits: an unsettled dialect word; does not
  fit: a brief that asks for dialect warmth.
- **Leave out**. fits: a risky or untranslatable play; does not fit: a line
  carrying the offer.

## Choosing

- **Counter then read**. fits: long copy, a block of body text; does not fit:
  a one-line headline.
- **Literal back-translation only**. fits: a short line with one doubt; does
  not fit: a long text (slow, shallow).
- **Fix by one slot**. fits: most findings; does not fit: a structural fault.

Near alternative and why not: rewrite the paragraph yourself. You
never write the piece and never review text you wrote
([SKILL.md](../../SKILL.md)); the editor owns the rewrite.
