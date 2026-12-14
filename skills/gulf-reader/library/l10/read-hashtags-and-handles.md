# Read hashtags and handles

Verified: 2026-12-14

## Trigger

A finished piece carries a hashtag, a handle, a campaign tag or a
username in Arabic, Latin letters or both. Platform rules for length,
placement and count are in the `platform-specs` pack; this playbook
only reads the words.

## Inputs

- The tag or handle as it will be typed, in the script it will use.
- The campaign line it sits under and the sector.
- The platform, and whether it is a new tag or an existing one.

## Steps

1. **Split the tag into words.** Arabic has no capital letters, so a
   run of letters shows no word breaks. Write every way to cut the
   run into words; a tag with two cuts is a finding. Done when each
   tag lists its cuts, or "one cut".
2. **Read each cut aloud as a sentence.** A cut that makes a rude,
   religious or sector-sensitive phrase decides the finding, however
   the author meant it. Rule: if one reading of ten is bad, it is
   bad; a tag is read by strangers with no context. Trap: reading
   only the intended cut.
3. **Check the separator.** A tag cannot hold a space. A word break by
   underscore is the usual fix; whether it is the practice on the
   platform is checked on the day [judgment]. Done when the fix keeps
   one cut only.
4. **Check the mixed script.** A tag that mixes Latin and Arabic letters
   or numerals can reorder when shown in a right-to-left line.
   Ask for the machine Arabic check on the rendered post.
5. **Check Arabizi.** A Latin spelling of dialect (numerals for
   letters) is read by the young as a register; see
   [slang table](slang-table.md), "Arabizi". Done when each Arabizi
   tag has its Arabic reading written beside it.
6. **Read the handle as a name.** Does it look like a person, an
   office or an official body? A handle that borrows a government,
   royal or religious word is `refused-risky`
   ([sensitivities](../../frameworks/sensitivities.md)).
7. **Search the tag.** Use the recipes in [usage check
   recipes](usage-check-recipes.md) to see what the tag already
   means. Done when the search and its date are recorded, or "not
   run: no platform search".
8. **Match the platform's own rule on how a tag is shown.** Netflix's
   Arabic guide, for one, allows a hashtag to be translated,
   transliterated or left as the symbol and leaves the choice to the
   linguist [S9900]; take the same care on screen: a tag that is
   spoken must be said as a phrase.
9. **Write the why-not** and pass the gate.

## Choosing

- **Arabic tag with separators**. fits: a campaign to Arabic readers; does not
  fit: a tag that must work in a Latin-only report.
- **Latin tag**. fits: a bilingual brand, an event name already in Latin; does
  not fit: a mass Arabic campaign: it reads as imported.
- **Arabizi tag**. fits: a youth campaign where the brand sheet allows; does
  not fit: formal, government, health or finance lines.

Near alternative and why not: a short Arabic phrase with no tag. It
cannot be searched or grouped, so it fails a campaign that needs the
posts found together; it suits a one-off line.

## Quality gate

- every tag lists its cuts and each cut was read aloud;
- no cut is rude, religious, royal or national wording;
- a handle that borrows an official word is refused, not fixed;
- the search and its date, or the reason none, are written;
- the why-not names the form chosen and two rejected.
