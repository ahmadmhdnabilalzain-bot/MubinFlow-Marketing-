# Playbook: find the direction

## Trigger

A kit job is open, the identity is signed, and no layout exists yet.
Run it once per job, before the profile, the card or any other item.
It ends with one chosen direction that every item then follows.

## Inputs

`client-brief`, `brand-guidelines`, `arabic-brand-sheet`,
`creative-brief` where one exists, the signed identity files, the kit
list, and whatever the data sheet already holds. Copy does not have to
be final: a direction is built on the client's real name, two real
headings and one real paragraph in each language.

## Steps

1. Say who holds the thing and where. A tender officer with forty
   profiles on a desk, a bank's relationship manager, a patient at a
   reception desk, a buyer at a trade stand: each reads differently.
   Done when the first reader, the first language and the moment of
   use are one sentence in the job note.
2. Read the field. Open the two group indexes named in
   [studied profiles](../frameworks/studied-profiles.md) and
   [studied cards](../frameworks/studied-cards.md), then the three or
   four studies nearest the client, including one from another
   sector. Done when each is noted with the one technique you might
   take and why it worked there.
3. Write the average version. In four or five lines, describe the
   profile and the card any model or junior would make for this
   client: the cover picture, the colours, the chart style, the
   Arabic treatment, the card layout. Use the "weak version" section
   of the studies and `topshelf-reports.md` as the benchmark, and
   `skills/taste/defaults.md` once it is in the repository. Done when
   the list is specific enough that you could recognise it in a
   draft.
4. Look for the idea in three places, in this order: the signed
   identity (a shape, an angle, a colour, a letter in the mark), the
   trade (its own documents, tools and materials), the reader (the
   format they already trust). Done when you have at least one true
   observation from each place.
5. Write six to ten directions, one line each, each a different
   idea and none on the average list. A direction names the device,
   the accent, the format and what the Arabic does: "the tile joint
   of the mark becomes the grid; one terracotta; landscape book that
   opens like a sample board; Arabic titles run down the joint".
   Done when no two lines differ only in colour or typeface.
6. Pick two to build, and say why in a line each. Choose the two
   that differ most in idea, not the two you like most; one may be
   quieter and one bolder. Done when the reasons name the client,
   not taste.
7. Build each as a cover, one spread and both card faces, in the
   order's languages at once, with the real name and real headings. Use
   the HTML and CSS writer in `packages/business-kit`
   ([tools](../tools.md)) so the Arabic is shaped and the output is
   a real PDF and PNG. Governed facts stay as empty slots
   ([confirm gate](run-the-confirm-gate.md)). Done when four
   pictures per direction exist as rendered files.
8. Look cold. Open the rendered pictures, not the source, at
   thumbnail size and at full size, beside the studies from step 2.
   Ask of each: can the idea be said in one sentence; does one
   device do every job; does the Arabic look designed or
   translated; which page is the weakest. Done when each direction
   has its sentence and its weakest page written down.
9. Choose. Recommend the direction whose idea a member of the
   client's staff could explain; prepare both for the Creative
   Director with the recommended one first, the average version it
   left, and the two studies it was held against. Done when the
   Director has signed one.
10. Write the direction sheet: device, accent, type roles in both
    scripts, picture treatment, chart style, card faces and their
    jobs, finish and where the one spend goes. Done when another
    agent could lay out page 9 from the sheet alone.

## Decision points

- The identity is thin (a wordmark and one colour): the idea comes
  from the trade or the reader, and the type does the work, as
  `northzone.md` builds a card from a masthead and a sentence.
- Every direction lands on the average list: the brief is missing a
  true fact about the client. Ask the account manager for one (the
  oldest project, the tool they are known for, the question buyers
  ask first) before writing more lines.
- The client asks for "like this one" and sends a real company's
  profile: name what works in it as a technique, find the nearest
  study, and build your own. A studied or supplied design is never
  rebuilt.
- A regulated sector (health, finance, legal, education):
  the direction may be as bold as any other in form; it is the
  claims and pictures that are governed. Route those through
  `compliance`, not the idea.
- A small job, such as a card alone: write the directions and build
  two faces each; skip the spread.
- Budget for one finish only: put it where the hand lands first, an
  edge or a cover, as `lux-capital.md` does, and leave the inside
  plain.

## Quality gate

The chosen direction has a one-sentence idea, an average version it
left with the reason, two named studies, and rendered pictures in
both scripts. Nothing in it copies a studied layout, a line of copy
or a mark. No governed fact appears in any picture.

## Output

The direction sheet and the rendered pictures, recorded in the job
note and carried in the `design-deliverable` production plan. Not a
catalogued artifact of its own.

## Failure modes

- Choosing by colour. Two directions that share an idea and differ
  in palette are one direction; the client is choosing nothing.
- The device arrives late. A shape added to finished pages is a
  border. It must set the grid before any page is laid out.
- Arabic left for after sign-off. The direction was then never
  tested in the script that the first reader may read.
- Judging the source, or your own notes about it, in place of the
  rendered picture.
- Escaping one default into the next: after three jobs with a
  vertical title and one red, that is your average. Log what you
  used so the next job starts somewhere else.

## Effort

Reading and lines: an hour. Two builds with pictures: half a day.
The time comes back when thirty pages follow one sheet.

## Choosing

- Three written directions then two built faces: a profile or a full
  kit. Misfit: a card alone, which builds two faces per direction and
  skips the spread.
- Idea from the trade or the reader: a thin identity (wordmark and one
  colour). Misfit: a rich identity, where the direction extends it.
- Technique from the nearest study: a "like this one" request.
  Misfit: copying a real company's profile, which is never rebuilt.
- One finish where the hand lands first: a small budget. Misfit: a
  luxury brief that needs the whole stock to carry the feeling.
