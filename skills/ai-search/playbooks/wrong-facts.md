# Playbook: wrong facts about a brand in AI answers

Verified: 2026-12-06. Trigger: an AI answer states something false about
the client (wrong hours, price, service, ownership, reputation).

## Steps

Steps 3 and 5 change live pages, profiles or send feedback to a
platform: prepare them for the client's release, or run them inside a
maintenance mandate.

1. **Capture.** Screenshot with date, product, location, exact prompt,
   cited sources. Re-run three times. Done when you know if the error
   repeats.
2. **Find the source.** Open each cited page. Typical origins: the
   client's own old page, a directory, a press article, a review, a
   namesake. Done when the likely origin is named, or marked "no
   source found" (the model may be using training memory).
3. **Fix at the source.** Order: owned pages and profiles; directories
   and listings; press (ask the editor for a correction); reviews
   (reply with facts; report policy breaches).
4. **Strengthen the true fact.** State it in plain text on the site
   with date; add it to Organization markup and profiles
   ([entity signals](../entity-and-brand-signals.md)).
5. **Ask the product.**
   - Google: use the Feedback link under an AI Overview or AI Mode
     answer; update the page and ask for a recrawl; for urgent cases
     use the Removals tool, which lasts about six months and applies
     to all Search [S5].
   - If another site is credited for your content: syndication
     canonical fix, or a DMCA request for copying [S5].
   - Part of a page should not be quoted: `data-nosnippet` or
     `max-snippet` [S5].
   - Other products: use the in-product feedback control. OpenAI notes
     that search results and citations can be incomplete, outdated or
     incorrect [S40]. No product publishes a guaranteed correction
     time [judgment].
6. **Re-test** weekly for six weeks. Log results.

## Decision points

- If the error is defamatory, harms health or safety, or involves a
  regulated claim, escalate to the account manager and the client's
  counsel before further public action [judgment].
- If the source is a third party who refuses to correct, publish a
  clear, dated, factual page; do not argue in public.

## Choosing the route

- Fact wrong on the client's own page or profile: fix, recrawl,
  re-test. No product feedback needed.
- Wrong on a directory or aggregator: correct there first; the answer
  engine will keep citing it until it changes.
- Wrong in press: ask the editor; a dated, factual page on the client
  site is the fallback, not an argument.
- Wrong with no cited source: say "possible training memory" and
  strengthen the true fact on owned pages; training cannot be edited.
- Defamatory or regulated: stop and escalate before any public step.
- Urgent Google case: the Removals tool lasts about six months and
  hides the URL from Search, so use it only when the page itself is
  the harm [S5].
## Quality gate

Each fix has an owner, a link and a re-test date. Never claim a
correction is guaranteed.

## Failure modes

- Fixing the site but not the aggregator that the model cites.
- Treating a one-off hallucination as a campaign.
- Re-dating pages to look fresh [S5].

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
