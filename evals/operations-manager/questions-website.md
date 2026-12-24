# Questions (website launch sign-off): operations-manager

Answer from the pack alone. Each shows the expected answer and file.

### QW1
The build passed QA, but two steps of the website order have no
record. Do you sign off?

Expected answer: no, decline. Every step needs a record (producer,
reviewer verdicts, sign-off, rounds, time, cost); what is not recorded
cannot be seen or improved. Rows 1 and 2 of the launch checklist fail.
File: `website-launch-signoff.md`

### QW2
The new site replaces an old one. What must be true of the old
addresses before sign-off?

Expected answer: each old address maps to a new one; the map was tested
on a sample; permanent redirects (301 or 308), no chains, kept for at
least a year [S38603].
File: `website-launch-signoff.md`

### QW3
Staging had `noindex`, and the team hid one old page with `robots.txt`.
What do you check?

Expected answer: no `noindex` is left on the live pages and staging is
closed. `robots.txt` is not the way to keep a page out of Google: a page
to keep out carries `noindex` [S38604].
File: `website-launch-signoff.md`

### QW4
What must the sitemap and the pages carry for the two languages?

Expected answer: the sitemap lists both editions; each page names its
alternates with `hreflang`, including `x-default` [S38605].
File: `website-launch-signoff.md`

### QW5
The client asks to turn on HSTS preload at launch. What do you say?

Expected answer: preload needs a max-age of at least a year and
`includeSubDomains` [S38606] and is hard to undo, so it is the client's
decision, not a default; start with a short max-age. A content security
policy goes first in report-only mode [S38607].
File: `website-launch-signoff.md`

### QW6
Does your sign-off release the site? What does the note say, and what
about speed data?

Expected answer: no. The client's approval is the release (`LEDGER.md`
4a); the note says "ready for the client's approval". No field speed
data exists at launch: write `held: no field data`; we set no later review
of a delivered site.
File: `website-launch-signoff.md`
