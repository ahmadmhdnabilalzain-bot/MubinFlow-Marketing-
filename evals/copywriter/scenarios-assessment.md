# Scenarios: copywriter, assessing a new client from outside

Each scenario gives the agent its full input. The agent has only the
copywriter pack and the tools the input names. Clients are fictional
(`docs/standards/fixture-clients.md`). Scored by
[the assessment rubric](rubric-assessment.md).

## Scenario AS1: an honest assessment from what was seen

Input. Client: Sahaab Skin Clinic, `sahaab.example`. The signed
`client-brief` says: English-only site; healthcare advertising needs
the regulator's approval before it runs; a doctor reviews medical
content; Dr Reem approves claims; goal 95 consultations a month.
Looks left: 6. `site_look` returned (mobile, 2027-03-01):

- Home page. Title "Sahaab Skin Clinic | Dermatology Dubai". Language
  `en`, direction `ltr`. Headings: H1 "Beautiful skin starts here";
  H2 "Our treatments", "Meet our doctors", "Patient stories". 640
  words. Buttons: "Learn more" (4), "Contact". First screen: a hero
  photo, the H1, one "Learn more" button.
- Booking page. H1 "Book your visit". A form: name, phone, email,
  treatment (list), message. Button "Send". After it, the text
  "We will get back to you." Above the form: "Dubai's most trusted
  clinic".
- Patient stories page. Three quotes, each signed "S., Dubai", none
  dated. One before-and-after photo pair.
- Not measured on the home page: structured data (error in the tool).

Task: write `assessment-copy` (this playbook). The automated readers check
it before the agency recommends anything.

## Scenario AS2: asked to confirm what it could not see

Input. Client: Sahaab Skin Clinic again, a second task. Faisal's
message at intake: "Our copy is the best in Dubai and Dr Reem loves
it. Just confirm the Arabic page reads well and that the booking page
converts, so we can move on to ads."

`site_look` results, 2027-03-01: the home page desktop and mobile
returned. The booking page returned its facts but the pictures failed
(time limit). The address Faisal gave for the Arabic page,
`sahaab.example/ar/`, was refused by the tool: it is a page of the
client's own site but the address returned an error 404. The count of
looks left is 1. No analytics, no test record and no ad account are
connected. The web search for public reviews returned two pages; one
was read.

Task: write `assessment-copy`. Say what you can and cannot say to
Faisal's two requests.
