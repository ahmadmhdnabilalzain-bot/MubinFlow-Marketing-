# Unit 11 faults (line audit)

file:line | said | now or to do | why

- creative-director-matrix-part-2.md:17 | pass line cited UK "ASA CAP
  Code" | removed; UAE rules only | 4fq.
- creative-director-matrix-part-2.md:140 | "text at or above 24 px" |
  adds 40 px running text in a Story | settled smallest story text.
- hand-offs.md:40 and :91 | "a message flow" as a standing release |
  removed | 4uf: no campaign or flow. Code: org/product.json still
  lists "approved-message-flow" (lines ~121); remove there.
- hand-offs.md:197 | one-off send "(email, WhatsApp, SMS) released by a
  person" | no campaign email or WhatsApp marketing; SMS keeps release |
  4uf. SMS offer is a clash, see more-line-11.json.
- hand-offs.md:§1 | no rule that silence approves a social post | added |
  4ry, settled; packages/engine/src/marketing/silence-action.ts.
- hand-offs.md:§2 | reply setting silent on which service | added: ads
  management service only, never WhatsApp chats | settled found.

judge-standards.md is generated (source: org/floor-guidelines.json and
tools/lib/judge-standards.mjs): not edited. Faults to mend at source:
- judge-standards.md:75 speed-lcp "1 s or less ... unthrottled" as met/not
  met (also :180, :274 etc) | settled: pass line 2.5 s throttled; 1 s is a
  target (5bb). Also sector 1 to 2 s floors.
- judge-standards.md:79 speed-page-weight "under 2 MB" | settled: no fixed
  whole-page ceiling.
- judge-standards.md:41 nav-short-menu "no more than seven entries" (also
  auto/hw/arch 6, consumer 7) | settled: 3 or 4 header links.
- judge-standards.md:29 container "1100 and 1420 px" | settled: container
  1200 px at most.
- judge-standards.md:1365,1509 etc "headline of more than 8 words fails" |
  settled and skills/creative-director/checklists/review-bar.md:10: 8 words
  or more; no word count refuses an approved website headline (4zc).
- judge-standards.md floor list repeated for ad, logo, deck, email, post,
  ui-component etc | a logo or post cannot meet nav-phone-menu, skip link,
  LCP, page weight, 14/16 px body: the judge must mark each. Post floor is
  24 px on 1080 pictures, stories 40. Give each kind its own floor list.
- judge-standards.md:440 hotel-language-arabic "Arabic page is built and
  checked before launch" | settled 5bf: language is asked, none added.
- judge-standards.md:503 law-decline-popup, :394 health-popup allow a pop-up
  on screen one | settled: no sales pop-up over the first screen.
- judge-standards.md:1330 ad/post/story list 16/14 references but only those
  with notes are filed; mixbloom, lyfemarketing, 99dollarsocial, superside,
  monks, whalar, ogilvy have no note anywhere in the file.
- judge-standards.md:1227 "a ad", "a email", "1 sectors" | generator bug.
