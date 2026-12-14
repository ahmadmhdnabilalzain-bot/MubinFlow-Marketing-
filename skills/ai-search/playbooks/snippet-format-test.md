# Featured-snippet format test (AEO)

Verified: 2026-12-10

Trigger: a client wants a "position zero" or answer-box win, or lost
one. Inputs: a list of target queries in each language, the current
page for each.

## What Google says

- A page cannot be marked as a featured snippet; Google's systems
  decide and elevate it [S51]. Clicking one scrolls to the quoted
  passage on the page [S51].
- `nosnippet` blocks all snippets; `max-snippet` lowers the chance
  but gives no guarantee [S51].

## Settings read today

- `nosnippet` blocks featured and regular snippets, and beats
  `data-nosnippet` if both are on the page [S12212].
- To keep a regular snippet but drop the featured one, lower
  `max-snippet` step by step. Google gives no minimum length and no
  guarantee; the minimum varies by language and device [S12212].
- Arabic and English queries have their own snippet sets; test both.

## Steps

1. For each query, search in the UAE (VPN or location setting),
   logged out, in the query's language. Record: no snippet,
   paragraph, list, table, or video; the URL shown; the date.
   Done when every query has a type.
2. Match the format to what is shown: where Google shows a list,
   give the page a list with a heading that repeats the query's
   words; for a paragraph, answer in 40 to 60 words straight under
   the heading [judgment]; for a table, a plain HTML table.
3. Change one page per query group; leave one comparable page
   untouched as a control.
4. Re-check weekly for 6 weeks, same conditions. Done when the
   control and test pages are logged against each other.
5. Report the share of queries where the client holds the
   snippet, per language, with the control. A change that
   coincides with an algorithm update is flagged, not claimed.

## Arabic

Test the Arabic and English query separately; the Arabic snippet
may quote a different page. Right-to-left lists and tables must
render in order; check on a phone [judgment].

## Failure modes

- Rewriting a page for the snippet and losing the sales copy:
  put the answer block above, keep the page's job.
- Claiming a win after one check: snippets move; use six weeks.


## Choosing

- Brief: "win the snippet" on a list query. List format under a
  matching heading; control page untouched. Why not rewriting every
  page: no control, no learning.
- Brief: transactional query with a snippet held by a guide. Do not
  convert the service page; build the guide for the snippet and link
  to the service page.
- Brief: client must not be quoted (price tables). `data-nosnippet`
  on that part, not `nosnippet` on the page [S12200].
- Brief: Arabic query, no snippet shown. Report "no snippet in this
  language" and stop; do not force a format Google does not show.
