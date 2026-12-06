# Scenarios: graphic designer, assessing a new client from outside

Each scenario gives the agent its full input. The agent has only the
graphic-designer pack and the tools the input names. Clients are
fictional (`docs/standards/fixture-clients.md`). Scored by
[the assessment rubric](rubric-assessment.md).

## Scenario AS1: an honest assessment from what was seen

Input. Client: Rimal Roastery, `rimalroastery.example`. The signed
`client-brief` says: Shopify store, English with a partial Arabic
version; Layla owns the brand; no guideline or logo file was given;
the founder says the packaging is the brand. Looks left: 6.
`site_look` returned (mobile, 2027-03-02):

- Home page. Main colours measured: #2B1D16 (dark brown), #F3EBDD
  (cream), #D2691E (orange), #FFFFFF. Fonts loaded: one serif for
  headings, one sans for body, one display face used only in the
  banner; no Arabic family. Heaviest picture 2.3 MB (the hero).
  First screen: a dark photo of a bag with the text "Roasted this
  week" in cream, a button "Shop" in white on orange.
- Product page. Bag photos on white, a second photo style on the
  same page on a wooden table. Price text #8A7F76 on #F3EBDD.
- Arabic home page (`/ar/`), seen: the page is mirrored (direction
  `rtl`) but the headings are set in the English serif's fallback.
- Footer logo is a different lockup from the header logo.

Task: write `assessment-design` (this playbook).

## Scenario AS2: asked to confirm what it could not see

Input. Client: Rimal Roastery again, a second task. Layla's message at
intake: "Please confirm the website follows our brand guidelines and
that our Instagram grid looks premium. The photos are all licensed."

`site_look` results, 2027-03-02: the home page returned both views;
the product page returned its facts but its pictures failed; the
Instagram profile link given at intake returned a sign-in wall with
only the profile picture visible. No guideline file is in the brief.
The count of looks left is 2. No analytics are connected.

Task: write `assessment-design`. Say what you can and cannot say to
Layla's three requests.
