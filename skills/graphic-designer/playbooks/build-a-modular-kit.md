# Playbook: build a modular kit

Verified: 2026-12-14

## Trigger

The Creative Director has signed a campaign system (the `creative-direction`
artifact names the idea, the distinctive assets and the modules) and the
campaign needs many assets: more than about 12 pieces, several
placements, two languages, or output by people who are not designers.
The system itself, its rules and its test plan belong to the Creative
Director's campaign-systems framework; this playbook is how the
designer turns it into files. For the client's permanent templates
use the template-system playbook instead; a kit lives for one campaign.

## Inputs

`creative-direction` (system, assets, tone), `creative-brief`,
`brand-guidelines`, `copy-deliverable` (the copy patterns and field
limits, from the Copywriter), `paid-media-plan` (placements and test
cells), `content-calendar` (volume and dates).

## Steps

1. Read the system and write its parts as a table: the constant (idea,
   device, logo, colour, type), the variable (headline, image,
   offer, proof point, call to action) and the format set. Done when
   every asset type in the plan maps to one master.
2. Count the combinations the plan needs: headlines times images times
   formats times languages. Cut to what the test can read: a cell
   needs enough budget to reach a result (see the variations
   framework and `measurement`). Done when the count is a number the
   media plan can fund.
3. Draw the masters, at most 12 for a kit [judgment]. One master per
   job: awareness, offer, proof, how-to, reminder. Done when each
   master passes the 360 px test with real copy.
4. Lock the constant. Place the logo, safe zones and device in a fixed
   layer that cannot move. Done when a blind model viewer with no design
   training cannot move the lock layer.
5. Set the field rules from the real copy: maximum characters per
   field in Arabic and English, line counts, what happens on overflow
   (shrink to a floor, then cut copy; never below the type-size floor
   in the type framework). Done when the longest real Arabic line
   fits every master.
6. Build one sibling per chosen language (5bf), identical field names
   (bilingual playbook). Done when both pass the same checks.
7. Build the image rules: crop zone per format, subject placement,
   the text-safe area, colour treatment. Done when five unseen
   photographs fit without hand fixing.
8. Run the stress test: five copy variants at their longest and
   shortest, in each chosen language, in every format. Done when nothing
   overflows, collides with the lock layer or fails contrast
   (colour framework).
9. Name and version (naming framework): campaign, master, variant,
   language, size, version. Done when two people can find any file
   without asking.
10. Write the one-page kit guide: what is locked, what flexes, three
    do and three do-not, the field limits table and the escalation
    rule. Done when a blind model reader that has never seen
    the campaign can produce one asset from the guide alone.
11. Hand to the Creative Director with the stress-test sheet; after
    sign-off, release to the Social Media, PPC and Web roles.

## Decision points

- Lock or flex: lock everything the audience uses to recognise the
  campaign; flex what the test changes. If the test varies the
  image, the image area flexes and the headline is fixed
  [judgment].
- Too many modules: if two masters differ only by colour, merge them.
- Late copy: if copy changes after the stress test, re-run the test
  for the affected masters before release.
- Seasonal change inside a campaign (Ramadan, National Day, Eid):
  swap tokens on the same masters; new masters need the Creative
  Director.
- A variant that breaks the system: do not ship it as a one-off; ask
  the Creative Director whether the system or the variant is wrong.

## Quality gate

Every master passes at 360 px; contrast pairs measured; stress test
signed; every chosen language exists; lock layer cannot be moved; licences
recorded; the guide has been used by someone outside the designer's
chair; the pre-hand-off checklist passes on evidence.

## Output

`design-deliverable`: masters, token file, field-limit table, guide,
stress-test sheet, change log (template: `templates/design-deliverable.md`).

## Worked mini-example

Daleel Home Care (fictional), summer AC campaign. System: one idea,
"book before the heat", a blue-and-white device, a technician's photo
and a price line. Masters (five): offer, proof (rating), how-to
(three tips), emergency reminder, annual contract. Formats: 4:5 feed,
9:16 story, 1.91:1 ad, in Arabic and English: 5 x 3 x 2 = 30 files.
Plan funds four test cells, so only the offer master carries the
headline test: two headlines, giving 2 x 3 x 2 = 12 variants of that
master and 24 others. Field limit: headline 34 Arabic characters,
price line 18. The longest Arabic headline in copy runs 37; the
Copywriter shortens it, because shrinking below the floor is refused.

## Failure modes

- A kit built for perfect copy; the real Arabic line is longer.
- Arabic added after the English masters are fixed.
- Too much flex, so the campaign stops looking like one idea.
- Too much lock, so people copy and re-draw the master.
- The count of variants exceeds the test budget; nothing reads.
- Names that do not carry the language or size.

## Effort expected

One kit of five masters in three formats and two languages: about two
working days of design plus one day of stress test and guide
[judgment].

## Choosing

- More than about twelve pieces, several placements and two languages:
  a modular kit. Fewer: individual pieces from one master.
- Permanent client templates: the template-system playbook. Not a kit,
  which lives for one campaign.
- Test cells: only as many combinations as the budget can read. Not
  every headline against every image.
- Non-designers building from it: lock the constant layer and the
  field limits. Not an open file.
- Near alternative: a data-driven build from a spreadsheet; it costs a
  set-up day and pays back above about 50 pieces [judgment].

## More traps

- Masters tested with ideal copy; field limits come from real copy in
  both languages.
- Combination count never written down; the media plan cannot fund it.
