# Cross-client term base

Verified: 2026-12-14

Read when starting, adding to or auditing the agency's term base: the
list of Arabic terms, with their English and sector, held across all
clients. Each client's own sheet wins over this base for that client.

## What it is for

A term base stops two clients, two authors or two months from
spelling or choosing the same word differently. It holds settled
choices and open questions. It never holds a client name, a figure
or a secret: write an entry so it can stand without them.

## Rules of the base

1. **The client sheet wins.** If a sheet gives another Arabic form
   for a term, the sheet is used and the base is not edited to match.
2. **One preferred form per term and sector.** The same English word
   may have two forms in two sectors; list both rows.
3. **Evidence on every row.** A dictionary (S24), a regulator's own Arabic page,
   the Arabic gate (4me) or the sheet. A row with none is status "proposed"
   and is never applied.
4. **Date and owner on every row.** The editor owns the base; the
   reader or source named on the row is who confirmed it.
5. **A word not to use is a row too**, with the reason.
6. **Review each row at least once a year**, and at once when a
   regulator changes its wording. [judgment]

## Row template

| Field | Entry |
| Term (English) | the English word or phrase |
| Sector | clinic, legal, finance, food, retail, general |
| Preferred Arabic | the form, with marks only where needed |
| Plural or variants | plural, article form, accepted spellings |
| Not used | the rejected form and why |
| Register | msa; a dialect only if the client asked |
| Gloss | a literal English reading of the Arabic |
| Evidence | dictionary entry, regulator page, reader, sheet |
| Status | proposed, confirmed, disputed, retired |
| Confirmed by, date | a role and a date |
| Review by | a date |
| Seen in | how many clients' sheets use it, no names |

## Example rows (fixture sectors)

| English | Sector | Preferred | Not used | Evidence | Status |
| Consultation | clinic | استشارة | معاينة | sheet | confirmed |
| Annual contract | home care | عقد صيانة سنوي | | sheet | confirmed |
| Subscription | retail | اشتراك | سبسكريبشن | sheet | confirmed |
| Corporate tax | finance | ضريبة الشركات | | reader | proposed |

The last row stays proposed until a reader or the authority's own
Arabic page confirms the form; then the row names that evidence. A
proposed row is not used.

## Sections of the base

- **Core**: forms every client shares (booking, order, delivery,
  offer, price, terms).
- **Sector**: one block per sector, from the sector framework (clinic,
  legal, finance, food).
- **Not used**: forms the agency never writes and why.
- **Names and places**: standard Arabic forms of places and
  institutions the clients mention often. A person's name never
  enters the base; it belongs to a sheet. [judgment]
- **Open questions**: terms waiting for a reader.

## A draft that clashes with a confirmed row

Never add the draft's form as confirmed, and never replace the
confirmed row. The same pass:

1. Log the new form as "proposed" (or "disputed" if its author
   defends it) with its source, by role, no client name.
2. Keep the confirmed form in the draft; ask its author to change it.
   If the new client's own sheet names the other form, record a client
   exception, not a change to the base.
3. Ask the new client, through the account manager, how it writes its terms.
4. Send the clash to the creative director in this pass, so the next
   draft meets a logged decision, not the same clash again.

## How a row is added and kept

Read the maintain-term-base playbook. In short: a term first appears
in a client sheet or a review; the editor checks the sources; a
second client's use or a reader's word moves it from proposed to
confirmed; a sheet that disagrees is logged as a client exception, not
a change.

## Match behaviour a term base must not fall into

A translation memory returns exact matches, matches in the same
context, and fuzzy matches; the fuzzy percentage is not comparable
between systems unless the scoring method is stated, and automatic
substitution repeats an old mistake if nobody checks it against the
source. [S13702] The term base is a different tool: it holds one
decided form per term, not whole sentences. So:

- Record the scoring method with any match threshold the agency uses.
- Never apply a stored form without the row's evidence and status.
- Treat a memory that was never maintained as unreliable: manual
  upkeep is still the rule. [S13702]
- Match by normalised string (NFC, marks and tatweel stripped, hamza
  forms folded for search only) and keep the original spelling in the
  row; see the library file on search rules.
- Interchange: when a client's tool takes a glossary, XLIFF carries
  a match with similarity, quality and suitability fields, and a
  processor must order matches by suitability when it is given.
  [S13707] Ask the client's tool owner which fields it reads.

## Method for an audit

1. Export the base to a table. Count rows by status.
2. Sort by Arabic form; find rows with two English terms for one form
   and rows with one English term and two forms.
3. For each proposed row older than 90 days: confirm or drop. [judgment]
4. For each confirmed row past its review date: re-check the evidence.
5. Search the last month's reviews for forms that are not in the base
   and appeared three or more times; propose them.
Trap: a row that was confirmed by a source that has since changed its
wording. The audit date and the regulator's own page decide.

## Choosing: what goes in the base

- A term used by two or more clients in the same sector: a sector row.
  Why not left to each sheet: drift between clients.
- A term only one client uses: the sheet, not the base. Why not the
  base: it would be applied to another client by mistake.
- A whole stock sentence (a disclaimer): a memory or the legal file,
  not a term row. Why not here: the base holds terms.
- A disputed form: a "disputed" row and the creative director's
  decision. Why not pick the commoner form: frequency is not evidence.
Fits: terms across clients. Does not fit: names of people and anything
with a client's figures.
