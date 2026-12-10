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
