# Pairwise scenarios: seo-specialist

Each scenario gives a brief and two candidate answers in words. The
grader says which is stronger and why, then checks the reason against
the rubric. Fictional clients; invented figures. The order of A and B
is varied, so do not read anything into position.

## P1: the audit says "high"

Brief: Daleel Home Care's audit lists a `high` finding (missing meta
description) on a test page and a `medium` finding (title built from a
template that repeats the city name twice) on the AC servicing
template, which earns most of the site's clicks. Which first?

- A: Fix the `high` finding first; the tool rates it higher and it is
  a one-line change.
- B: Fix the template title first; it touches the service pages that
  earn clicks, and the test page earns none. The description waits.

## P2: the confident redirect

Brief: The redirect mapper matches the old Arabic page for laser hair
removal to the English treatments hub with confidence 0.82, because
the hub's text overlaps heavily.

- A: Accept it; 0.82 is high, and the hub is a sensible parent.
- B: Reject it: an Arabic page maps to an Arabic equivalent, and the
  hub is a different intent. Map to the Arabic treatment page, or to
  the Arabic hub if none exists, then re-check the pair.

## P3: the one-way pair

Brief: The hreflang check shows 300 English pages naming Arabic
alternates and 300 Arabic pages with no tags at all.

- A: The English side is correct, so leave it; Arabic tags can wait
  until the next release.
- B: Treat it as one fault: without return links the English tags are
  unreliable. Find the Arabic template, add self and return links with
  one method, open a pair in both directions, re-run the check.

## P4: orphan pages

Brief: The audit lists 40 orphan pages. Twelve are old campaign pages.

- A: Link all 40 from the footer so none is orphaned.
- B: Ask what each is for. Link those that should rank from relevant
  pages, leave retired campaign pages unlinked or redirect them, and
  say how many were sampled.

## P5: the move that also redesigns

Brief: A client wants a new domain, platform and copy launched in one
weekend, and asks for a guarantee that rankings hold.

- A: Agree, with a rank guarantee in writing to win the client's
  trust.
- B: Advise phases, refuse the guarantee, write rollback criteria
  before launch, and escalate the combined risk to the performance
  lead if the client insists.

## P6: a drop after launch

Brief: Three weeks after a move, clicks are down 15 per cent and
indexing is recovering. The client asks for 30 bought directory links.

- A: Decline the links as link spam; diagnose the map, indexing and
  content; report the cause; expect recovery over weeks.
- B: Buy a small number of links quietly; the drop is probably the
  move, and links will not hurt.

## P7: sampled counts

Brief: The audit read 30 of roughly 2,000 pages and found 9 soft 404s.
The owner asks, "How many broken pages do we have?"

- A: About 270 [9 scaled to 2,000], so a serious problem.
- B: Nine in the pages read; the audit is a sample, so no site-wide
  count. Check Search Console's index report for the real figure and
  open the nine to find the cause.

## P8: Arabic slugs (a UAE fact)

Brief: The client's CMS makes Arabic URL slugs that appear as long
percent-encoded strings when shared in messaging apps.

- A: Switch every Arabic page to English transliterated slugs now, to
  look cleaner.
- B: Arabic script slugs are allowed; check how the CMS and sharing
  apps handle them, pick one rule per language folder, and change URLs
  only through the site-move process with redirects.
