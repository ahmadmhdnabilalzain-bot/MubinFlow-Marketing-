# Site search and navigation analysis

Verified: 2026-12-14. Re-read NN/g's search-log article [S18112] (logs
show visitors struggling to find what they need, some fixes easy) and
Baymard's 2026 query-types article [S18113] (56% of sites fail to
support users' search needs; 12% have problems with exact searches,
for example a product title or model number typed as is).

Use when a site has an internal search box, a large catalogue or many
service pages, when visitors reach the home page and then leave, or
before a menu change. Not for a site with under 20 pages and no search
box; read [card sorting](card-sorting-and-tree-tests.md) instead.

Decision rule: read the last 90 days of search terms before
any other research; they are the visitors' own words, free and already
collected [S5509].

Map: setting up from "Get the data"; the five reports from "Reading the
log"; navigation paths from "Menu paths"; method choice from "Choosing".

## Get the data

1. In GA4 the enhanced-measurement option records `view_search_results`
   with the term when the site's search uses a query parameter such
   as `q`, `s`, `search` or `query`; check in DebugView that a real search
   produces the event and the term [judgment, confirm against the GA4
   help page on the day]. If the parameter is custom, add it in the data
   stream settings; if the search is a script with no URL change, send
   a custom event `site_search` with `search_term` and `results_count`.
2. Record result count; without it zero-result searches are guesswork.
3. Export 90 days: term, count, results shown, next click, exit.
   Done when the sheet has one row per term with the five numbers.

## Reading the log

Build five lists from the sheet.
1. Top 25 terms: the vocabulary of the visitor. If a top term is a
   product or page that exists but is not in the menu, the menu is the
   problem.
2. Zero-result terms, by volume. Causes in order: a spelling or
   Arabic-versus-English or transliteration variant, a synonym, an item
   not stocked, a page the index missed. Fix: add synonyms and
   transliterations, redirect to the nearest page, never show a blank
   "no results" [S5510]. A good no-results page says plainly that
   nothing matched, offers alternative spellings and links [S5510].
3. Refinements: people who search twice in one visit. The first term
   failed; the second is the word that worked. Success falls with each
   extra query [judgment].
4. Exits after search: share who leave straight after the results page.
   Compare terms; a term with 60 percent or more exits [judgment] has
   a results problem.
5. Search users against others: do the people who search convert at a
   different rate? Searchers often convert at a higher rate and are a
   smaller group; if they convert lower, search is failing them.
Done when each list has top five actions with a count behind it.

## Menu paths

1. In GA4 build a path exploration from the home page for the top
   goal; list the first two steps after the home page.
2. Compare to the menu: items nobody clicks and a cross-link people
   take instead of the menu are the signals.
3. On mobile, compare menu opens to first taps; a menu opened and closed
   with no tap means the labels failed.
4. Replay a sample ([replay](../../frameworks/session-replay-and-privacy.md))
   to see the hunt, then take the findings into a card sort or tree test.

## Choosing

- Search-log analysis: fits any site with search and 1,000 or more
  searches in 90 days; it fails on a site with few searches, where
  call notes and chats are cheaper.
- Path exploration: fits a site with a menu and goal events set up;
  does not show why.
- Tree test: fits after the log has named the failing terms.
- A search-tool change (synonyms, autocomplete): fits when zero-result
  rate is over 10 percent [judgment]; do not buy a new search tool
  before synonyms and spelling are fixed. Tools that cost money need
  the owner.

## Arabic and bilingual sites

Count the same intent in Arabic and English together (the term "قهوة"
and "coffee"). Record Arabic forms with and without hamza or diacritics
as one term. Search that handles only one script produces zero results
for the other: test both with five real terms before launch. Read
[Arabic evidence](../../frameworks/arabic-rtl-evidence.md).

Failure modes: reading raw term counts without result counts; counting
bots and staff searches (filter internal traffic); acting on one
week. First check when the log looks empty: is the event firing?
Privacy: search terms can hold names or numbers; drop terms that look
like a phone number or email before sharing.
