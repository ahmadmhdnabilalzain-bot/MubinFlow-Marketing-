# Questions (senior audit, website order): cro-specialist

Answer from the pack alone. Each shows the expected answer and file.

### Q1
A site has a 3D hero. Which three questions can a hero test answer, and
which question do you refuse to ask?
Expected: Scene against poster at equal load speed; scroll-linked story
  against plain sections; whether the hero's weight costs more enquiries
  than it earns. Refuse "is 3D good"; one question at a time.
File: frameworks/motion-and-3d-hero-testing.md

### Q2
Which visitors enter a scene-against-poster test, and where does
assignment happen?
Expected: Only visitors whose device can show the scene (the capability
  check runs first, then assignment). Assign once per visitor on the
  server or before first paint so there is no flash of the other hero.
File: frameworks/motion-and-3d-hero-testing.md

### Q3
The scene arm wins on enquiries but its field INP is poor. What do you
report?
Expected: Both. Report the enquiry result and the guardrail breach, and
  let the web-developer fix the interaction cost before shipping.
File: frameworks/motion-and-3d-hero-testing.md

### Q4
What did NN/g's study find about altered scrolling and task-oriented
visitors, and which combination was worst?
Expected: Most participants were at least mildly disoriented; task-
  oriented people were far less patient. Altered scroll speed or
  direction plus text that changes while reading was worst; it was worse
  on phones.
File: frameworks/motion-and-3d-hero-testing.md

### Q5
A bilingual page is tested. When do you run two tests and when one test
with language as a dimension?
Expected: Separate tests when each language alone reaches the sample
  size. One test with language as a planned dimension when only the
  larger language reaches it, reporting pooled and per-language
  results. If the smaller language cannot reach it, decide it by research.
File: frameworks/bilingual-experiment-design.md

### Q6
A visitor reads English, switches to Arabic and enquires. How is it
counted?
Expected: Once, in the arm assigned first. Assignment is by first-party
  visitor id kept across the switch, not by language URL.
File: frameworks/bilingual-experiment-design.md

### Q7
Which correction fits the planned language family, and which fits
exploring slices?
Expected: Holm-Bonferroni (controls the chance of any false positive) for
  the planned family of the two languages; Benjamini-Hochberg (false
  discovery rate) for exploration, which is labelled as exploration.
File: frameworks/bilingual-experiment-design.md

### Q8
The Arabic variant of a test loses; the English one wins. What do you
check before believing it?
Expected: Sample ratio in that language, rendering at 320 px in the right
  direction, tracking on the Arabic pages, and whether the Arabic variant
  carried the same idea (the arabic-editor's check). A weaker translation is a
  translation test, not a result.
File: frameworks/bilingual-experiment-design.md

### Q9
For a B2B software site, name the funnel stages and the metric used for
tests.
Expected: Visit, demo request or WhatsApp chat, booked, held, accepted
  as an opportunity, won. Tests use demo held (it comes sooner); the page
  owner reads accepted opportunities. Request alone is a trap.
File: playbooks/b2b-software-demo-funnel.md

### Q10
How do you load a scheduler embed without hurting speed?
Expected: After the main content and consent, with async or defer and
  lazy loading; mount it on a click (a facade) if field INP or LCP
  suffers; keep a fallback link and a WhatsApp option.
File: playbooks/b2b-software-demo-funnel.md

### Q11
Which time zone do booking slots show for a UAE site, and what is asked
of the client about the week?
Expected: Gulf Standard Time (UTC+4, no daylight saving), the day in the
  page language; confirm the real working week, shorter Fridays and
  Ramadan hours with the client.
File: playbooks/b2b-software-demo-funnel.md

### Q12
What may a security and data page for a buying committee claim?
Expected: Only practices the client really follows, written with their
  technical owner. No certification or compliance claim, and no data-
  residency claim the client has not confirmed in writing.
File: playbooks/b2b-software-demo-funnel.md

### Q13
In the invented Qiyas Ledger example, where is the leak, and why is a
page test out of reach?
Expected: Request to booked (64 per cent) and booked to held (64 per
  cent), not the page. Only 22 requests a month, so measure show rate
  before and after over eight weeks with a stable source mix.
File: playbooks/b2b-software-demo-funnel.md
