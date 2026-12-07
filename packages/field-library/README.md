# Field library

The agency's own study of every kind of business that could be a
client, city by city. Never shown to a client (LEDGER 4ba).

## What is here and what is not

A field is a speciality, a grade and a form (LEDGER 4bc): a pizza
restaurant's rivals are pizza restaurants of the same grade. Here:
the map of fields (`src/map/`), the cities (`src/cities.ts`),
the method (gather, score, keep five, study), the match from a
licence to a field and city, and the quarter. The library itself is
written outside every repository or into the top folder `library/`
(LEDGER 4bb): `writeRecord` refuses any other folder inside a
repository, and `checkRecord` refuses a record that judges a named
business, holds a phone number, or lacks its read-again date. A record
holds what was observed, with where and when; what none of the five
does and the ways to be better are about the field.

## Grade, form and widening

- `grade.ts` reads a grade only from an official star classification,
  a published price against a kind's bands (none are set yet: not
  read), or a map's price level; otherwise "not known".
- `gather.ts` takes the five from the same kind and grade; where
  fewer exist it widens one step at a time (same kind with grade not
  shown, then each nearest kind in `map/siblings.ts`), puts the same
  kind first, and records each step in `widened`.
- `client.ts` fixes a client: kind, city, grade, form, scale and marks
  (condition, origin for cars), each with its reason.

## Files

- `map/*.ts`: the fields (`kinds.ts` holds the specialities), as
  leaves of a tree, each with English and
  Arabic names, licence activity words, the map category, the sector
  playbook, and who watches its advertising (no rule is stated).
- `match.ts`: licence activities and place to a leaf and a city, with
  confidence and reasons, or no match.
- `sources.ts`: the source interface; each adapter has an off form;
  scripted and file forms exist.
- `score.ts`: rating adjusted for review count, standing across
  sources, following where an official way gives it.
- `gather.ts`: candidates to five leaders with evidence and date.
- `field.ts`: what all do, what none does, three questions.
- `store.ts`: the output layout `<out>/<city>/<field>.json`, and the
  list of what is due.
- `cli.ts`: `run` (needs `MARKETING_FIELD_LIVE=1`), `due`, `match`,
  `map`.

## The activity words are a hypothesis

The Dubai and Abu Dhabi activity lists were not read: the official
searches (Invest in Dubai's business activity search; the Tajer list
on the Abu Dhabi Department of Economic Development's pages) are
interactive, and the open-data list needs a permission. Every leaf
therefore says `not found` for its source. Replace the words from the
lists when they can be read, then keep the check `tests` green.

## What a real maps source needs

1. A Google Cloud key for Places API (New) Text Search, with a field
   mask for `id`, `displayName`, `rating`, `userRatingCount`,
   `businessStatus`, `types` (rating and count are the Enterprise
   tier). One query per field and city plus a second text query;
   at most 60 results per query.
2. Store the place id only; fetch rating and count when read. The
   terms ban exporting Maps content and creating content based on it;
   whether a ranked five is such content is a lawyer's question
   (research note `s4-sg-five-leaders.md`). The library holds this:
   a place from a source that sets `keep: "id-only"` (Google's does)
   is ranked in the run and then kept as its identifier and the day
   it was read, and nothing else of the source's. Its leader has
   `keptFrom: "id-only"`, no score, no signals, a rating row that says
   "not kept", and a name and address only where the business's own
   pages gave them (`study.name`, `study.address`, each with where and
   when). `checkRecord` refuses a record that breaks this. What a
   record loses: the leader's name until its own pages are read, the
   rating, the review count, the score and the address from the map;
   the order of the five stays, as a position.
3. A register adapter needs the Dubai Pulse permission request.
4. An adapter returns `Place[]` with `seenIn`, `chain`, `operating`;
   nothing else in the package changes.

## Run on real data

    MARKETING_FIELD_LIVE=1 pnpm --filter \
      @payroll/marketing-field-library library run \
      --out library --city dubai \
      --fields cafe --candidates <file> [--studies <file>]

The candidate file maps `"<field>|<city>"` to `Place[]`.
