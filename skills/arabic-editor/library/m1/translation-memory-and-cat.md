# Translation memory and CAT tools for Arabic

Verified: 2026-12-14

Read when the same sentences come back across months (terms of use,
price lines, store listings, template replies), or when a client or a
supplier sends or asks for a translation memory. The pack's term base
holds words; a translation memory holds whole sentences and their
Arabic. This file says when it pays, how Arabic changes the match, and
which tools the agency can use without a purchase.

## Map

- What a memory holds; what Arabic does to a match; tools; the
  propagation risk; running a check; Choosing.

## What a memory holds

A translation memory (TM) stores aligned pairs: a source sentence and
the approved Arabic. A CAT tool shows the closest stored pair when a
new sentence resembles one, with a percentage (a fuzzy match). A
glossary is the word-level partner, held by the
[term base](../../frameworks/term-base.md) and its
[playbook](../../playbooks/maintain-term-base.md).

Exchange formats: TMX for memories, TBX for glossaries, CSV for simple
lists. OmegaT, the free open-source CAT tool, reads TMX memories, TBX
and CSV glossaries, manages right-to-left and bidirectional writing,
and protects tags [S10003]. Any memory the agency keeps is exported
as TMX so it is never locked to one tool.

## What Arabic does to a match

A match is computed on characters, so Arabic spelling variation lowers
it or hides a true match [judgment]:

- Marks (tashkeel), tatweel and the alif forms (`أ`، `إ`، `آ`، `ا`) differ
  in letters but not in meaning. Normalise a copy for matching; keep
  the stored Arabic as approved ([search rules](arabic-search-rules.md)).
- Digits: `٣٠` and `30` differ; the pack's rule for the client's digit
  style decides which is stored; see
  [numerals](../../frameworks/numerals-dates-currency.md).
- Sentence breaks: the Arabic comma `،` and question mark `؟` are not
  the Latin marks; a segmentation rule written for English splits
  wrongly. Check the first twenty segments by eye after import.
- Prefix clitics (`و`، `ب`، `ل`، `ال`) attach to words, so a one-word
  difference in the source can be a different Arabic string in the
  target; the match percentage reads lower than the effort needed.

Rule: set the fuzzy threshold by trial. Starting point: take twenty
matches in each band (100 percent, 85 to 99, 75 to 84) and count how
many need an edit. Put the threshold where more than half need no
edit. Depart when the text is legal: only 100 percent matches are
reused unreviewed. Trap: a threshold copied from a vendor price sheet.

## Tools

- OmegaT: free, open source, runs on the major desktop systems
  [S10003]. Fits the agency: no cost, TMX and TBX in and out.
- Trados Studio and similar paid tools: needs the owner. Named because
  clients and suppliers send their packages in them; the agency reads
  the exchange files and does not need the tool to do so.
- Not run here: OmegaT is a desktop Java program and was not installed
  in this session; nothing about its menus is claimed beyond its own
  project page.

## The propagation risk

A memory spreads an error as fast as a good line. One wrong Arabic
sentence stored once returns at 100 percent in every later file.
Controls:

1. Store only reviewed pairs; a draft never enters.
2. Date and source each pair; a pair older than the brand's last
   change of sheet is reviewed before reuse.
3. After the brand sheet changes a term, search the memory for the old
   Arabic and fix or delete.
4. Keep a separate memory per client; never share a pair across
   clients (the names, prices and claims differ, and a pair can carry
   one client's wording into another's copy).

Trap: a memory that holds the machine's first draft because it was
fast; the match then feeds the draft to a human who trusts it.

## Choosing: memory, term base or neither

- Recurring legal or template text, the same sentence many times:
  a translation memory. Why not the term base alone: it does not
  hold sentences.
- A new campaign each month with little repetition: the term base and
  the brand sheet. Why not a memory: it will rarely match and costs
  upkeep.
- A client who owns a Trados memory: import its TMX, review a sample
  of 50 pairs, keep it as read-only reference. Why not use it as
  approved: its quality is unknown.
- A one-off translation: neither. Why not: setup exceeds the saving.

Fits: terms, store text, notifications, repeated service messages.
Does not fit: creative copy, where reuse is the fault.
