# Playbook: brand template system

Verified: 2026-12-14

## Trigger

A client posts or advertises regularly (more than about ten assets a
month) or more than one person or agent will produce on-brand work.

## Inputs

`brand-guidelines`, `creative-direction`, `content-calendar` (content types),
`creative-brief`, the tool the client's team uses.

## Steps

1. Audit the last 30 to 60 assets. Count the content types (offer,
   quote, product, how-to, news, testimonial, event). Done when the
   top five types cover about 80% of output [judgment].
2. Build tokens first (tokens framework). Done when colour, type,
   space and radius are named.
3. Design one master layout per type per placement set (feed 4:5,
   story 9:16, ad 1.91:1). Maximum 12 masters to start.
4. Define fields: what is editable (headline, image, price, badge) and
   what is locked (logo position, grid, footers). Set character
   limits per field from real copy, in each chosen language.
5. Build one sibling template per chosen language (5bf), with the
   same fields; the Arabic is designed, not flipped (bilingual
   playbook).
6. For the client's own tool (Canva, Figma or Adobe), give the field
   specification; we hold no connection to it (see tools). Keep field
   names stable.
7. Test with five real pieces of copy at maximum and minimum length,
   including the longest Arabic line. Done when no field overflows.
8. Write a one-page guide: when to use each template, field limits,
   do and do not. Version it.
9. Hand over with a worked example. Advice to the client, in the
   guide (we do not train or watch after delivery): the client reviews
   the first three assets its people make.
10. Measure and own (the client's task, written into the guide).
    Adoption = files that conform / files checked,
    written as a number (for example 14 of 20 is 70 per cent), from a
    sample of recent work in each office or branch. Name one owner and
    set a review date (next quarter). When the number is low: compare
    the off-brand files with the master, lock what drifted (layout,
    logo, colour), leave free only the fields that must change (image,
    copy), and ask its own staff why they left. Method and thresholds:
    [adoption and health checks](../frameworks/design-system-governance.md).
    Done when the guide states how the adoption count is made and leaves
    the named owner and review date for the client to fill in.

## Decision points

- Lock vs flex: lock layout, logo and colours; flex image and copy.
  Over-locked templates get abandoned; under-locked ones drift
  [judgment].
- Seasonal skins (Ramadan, National Day): a token swap on the same
  masters, not new masters.
- Too many templates: if usage of a template is under 5% after two
  months, retire it.

## Quality gate

A blind model reader can make an on-brand asset from the guide alone (design
aim: under 15 minutes for the client's staff [judgment]); each chosen language
works in every template.

## Output

`design-deliverable`: template files, token file, guide, changelog.

## Failure modes

- Templates built for perfect copy; real copy breaks them.
- Arabic added at the end, with English-length fields.
- No owner: nobody updates the library when the brand changes.
- Drift found, no count: "many offices differ" with no conformance
  number, owner or review date.

## Effort

Eight to twelve templates in each of two chosen languages: three to five days.

## Choosing

- More than ten assets a month or several people producing: build the
  system. Fewer: a single master file and a one-page guide; a full
  system costs more than it saves.
- Client works in Canva: brand templates with data fields. Client
  works in Adobe: smart-object masters. Not a tool the client's staff
  have never opened.
- Seasonal change: a token swap on the same masters. Not new masters.
- Low adoption: lock what drifted, free only image and copy. Not a
  training session alone.
- Several offices: advise the client to name one owner and sample
  quarterly; no owner means no update when the brand changes.

## More traps

- Fields sized from placeholder copy; the longest Arabic line breaks
  the box. Test with real maximums (step 7).
- Fonts missing on some machines; embed or ship the font pack (see
  font governance).
- A template library with no changelog; two versions circulate.
