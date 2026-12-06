# Field library

The agency's own study of every kind of business that could be a
client, city by city. Never shown to a client (LEDGER 4ba).

## What is here and what is not

Here: the map of fields (`src/map/`), the cities (`src/cities.ts`),
the method (gather, score, keep five, study), the match from a
licence to a field and city, and the quarter. Not here: any named
business. The library itself is written only to a folder outside
every git repository; `writeRecord` refuses a folder inside one.

## Files

- `map/*.ts`: the fields, as leaves of a tree, each with English and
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
   (research note `s4-sg-five-leaders.md`).
3. A register adapter needs the Dubai Pulse permission request.
4. An adapter returns `Place[]` with `seenIn`, `chain`, `operating`;
   nothing else in the package changes.

## Run on real data

    MARKETING_FIELD_LIVE=1 pnpm --filter \
      @payroll/marketing-field-library library run \
      --out <folder outside the repository> --city dubai \
      --fields cafe --candidates <file> [--studies <file>]

The candidate file maps `"<field>|<city>"` to `Place[]`.
