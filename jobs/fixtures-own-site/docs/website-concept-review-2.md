VERDICT: changes-asked

Nine of the eleven earlier points are fixed, and point 9 is fixed in its own
field. Point 6 is still open, and the revision introduced one new mismatch.
Both are wording changes on concept `card-s-3` and in `sourcesRead`. The
picked idea stands, and the page is now a whole page.

## Earlier points

1. **Whole page in `layout`: fixed.** It runs from header to footer, one job
   per section, with both product tours and the Products row.
2. **Header routes: fixed.** Products leads to the Home row, and each card
   leads to its product's page. Marketing keeps its own page and link.
3. **Logo on the dark ground: fixed.** The paper wordmark is named, and the
   picture leaves clear space for the official file.
4. **Hero composition: fixed.** There are three equal columns, a four-line
   headline, named front screens and a stated reading order. At 48 px the
   headline fits its column.
5. **Insurance Brokers demo label: fixed.** It is in `heroTreatment`,
   `layout` and `pagePicture.prompt`, outside the image.
6. **Marketing screens, origin and label: not fixed.** See change A.
7. **Motion: fixed.** Both products move in turn, on listed screens only.
   Reduced motion, phone and Arabic are stated, and scroll stays native.
8. **Yellow doing two jobs: fixed.** It is now a small dot on the Live mark
   and the fill of the main button.
9. **Ownable device: fixed in `lookAndFeel`.** The wordmark's dash is a real
   brand idea, and the surface roles and spacing are set. The picture does
   not show it yet: see change B.
10. **Arabic and phone: fixed.** Sizes, line height, mirrored sides and phone
    order are stated. Font weights and the Arabic wording belong to the page
    design and site copy.
11. **Picture prompt: fixed.** The lettering ban covers screen surfaces only,
    the lead is word for word, and blank surfaces cast no reflection. Every
    section is drawn.

## Changes asked

**A. Label the Marketing screens as demo data (earlier point 6, still open).**

The order already answers what the document leaves open. It records the
Marketing screens, after the brief, as "real screens of the live app, demo
with fictional data". The document calls their origin an open item and makes
the label conditional. The first screen would then label one product's data as
fictional and leave the other's looking real.

- `sourcesRead`, client-brief entry: replace "those screens come from the
  owner's pick" with "those screens were recorded on the order after the
  brief".
- `sourcesRead`, product-screen-inventory entry: replace the open-item
  sentence with "The Marketing screens were recorded on the order after the
  brief: real screens of the live app, demo with fictional data."
- `productAndWork`: end the Marketing sentence at "same label beside them".
  Delete "if the inventory records example data".
- `layout`, line 4: "Both products' screens carry Example: demo with
  fictional data beside them".
- `heroTreatment`: this version stays under 400 characters:

  > Left: MubinFlow - Insurance Brokers, broker-home in front,
  > company-fleet, company-medical, client-claims behind. Middle: headline
  > in four lines, lead, both actions. Right: MubinFlow - Marketing,
  > marketing-content-calendar in front, marketing-concepts behind. Equal
  > height. Each group: Live mark, label Example: demo with fictional data
  > beside it. Read: headline, screens, actions.

- `pagePicture.prompt`: change "beside the Insurance Brokers group" to
  "beside each group". In the Marketing section, add "same label" after the
  two surfaces.

**B. Draw the dash device in the picture (new, introduced by the revision).**

`lookAndFeel` now says the wordmark's dash runs through every section as a
hairline ending in the product name. `pagePicture.prompt` never asks for it,
so the picture would leave out the one device that makes the page ours.

- `pagePicture.prompt`: add "#5B6471 hairline leads to each heading."
- The prompt is close to its 2000-character limit. Make room by cutting
  "fine grain, ", "of any blank surface" and "again".

## Staying inside the gates

- Leave the idea fields, `statement`, `screenIds`, `status`, `logo`, `id` and
  `palette` untouched.
- Keep the `corrections` entries for `heroTreatment` and `layout` in step
  with the new wording.
- Neither change adds a product, a figure, a price or a claim.

---

Files sent (2):
- skills/creative-director/SKILL.md
- jobs/mubinflow-ae-site/docs/business-read.md
Model: claude-opus-5-6
Tokens: 207385 in, 5456 out, 0 thinking
Cost: USD 0.4587
