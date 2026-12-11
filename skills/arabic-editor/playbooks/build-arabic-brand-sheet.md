# Build the Arabic brand sheet

## Trigger

The `client-brief` is signed off and its languages line names Arabic;
or a new product line, a rebrand or a new channel changes an entry of
a sheet already released (then write a new version).

## Inputs

- `client-brief` (signed off): audience, languages, channels, goals.
- Everything the client already shows in Arabic: site, packaging,
  menus, licences, social profiles, past posts, invoices.
- The client, who confirms how its own names and terms are written; language is
  checked by the gulf-reader's attested-usage check
  (`../../gulf-reader/frameworks/attested-usage.md`).

## Steps

1. **Check the plan.** Read the languages line of the brief. Done when
   it names Arabic; if not, stop and tell the account manager: there
   is nothing to write.
2. **List the sources.** Open each place the client writes Arabic and
   note where it is and its date. Done when every source is listed
   and none is a guess.
3. **Extract the names and terms.** The brand first, then each
   product line, each public person, each place, each recurring term.
   Write the Latin and the Arabic as the client writes them. Done when
   each entry quotes its source; two spellings in the client's own
   material are both recorded and marked as a conflict.
4. **Set the register by channel** from the audience in the brief,
   using the registers framework, with one sample line per channel.
   Done when every channel the brief lists has a block and no sample
   line carries a claim.
5. **Set the address and the greetings** (gender framework, religious
   and cultural framework). Done when the sheet says whom the brand
   speaks to and what it does not say.
6. **Fix numbers and formats.** Take the digit family from what the
   client already uses; where it mixes, propose one and say why.
   Write the six formats with their spoken forms (numerals framework).
   Done when each format has a written and a read form in one family.
7. **List words not used**: claims the sector forbids (sector
   framework), words that name the wrong thing, words that clash with
   the voice. Done when each has a reason and a replacement.
8. **Write the Latin-names rules** (mixed-direction framework). Done
   when placement, punctuation and handle rules are stated.
9. **Write "Said as" for every name** in letters a reader can follow.
   The agent cannot hear: where unsure, write "Not known:" with who
   confirms. Done when no entry is left blank.
10. **Send for confirmation.** Give the account manager the list of entries and
    questions for the client. Each entry gets the confirmer's name and date, or
    stays "Not known:" with an Open item. Done when the confirmations are
    recorded.
11. **Check and submit.** Run the sheet checklist; send it to the
    automated reader panel (editor, Gulf, back-translation; all must
    pass; a split goes back for a rewrite at most twice, then the
    sheet is refused); then the client confirms and the client
    releases (release level, LEDGER 4a). Done when the panel has passed
    it and the client has confirmed.

## Decisions

- Two spellings of one name: never pick silently. Ask; until the
  answer, use the one on the client's licence or legal documents.
- The brand has no Arabic form: write "Latin only" as its Arabic form
  and say how it sits in an Arabic line.
- The client cannot confirm a name or term: say so in the Client confirmation
  section, mark every entry "Not known:" and raise it with the account manager
  as a risk; the sheet is still useful as a draft.

## Quality gate

The checklist for the sheet passes, each entry has a confirmation or a
dated open item, and the sheet holds no copy of any piece.

## Output

`arabic-brand-sheet` per [the template](../templates/arabic-brand-sheet.md).
Examples: [Rimal](../examples/rimal-arabic-brand-sheet.md) and
[Sahaab](../examples/sahaab-arabic-brand-sheet.md).

## Failure modes

- Writing the sheet from the English brief alone.
- A "said as" that the agent invented for a name it cannot hear.
- A sheet nobody reads: hand-off rows are chased by the account
  manager.

## Effort

About two hours of agent work; the confirmation takes the client a day or more,
so open it first.
