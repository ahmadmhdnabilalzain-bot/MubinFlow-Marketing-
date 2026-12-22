# @payroll/marketing-intake-reader

The reader the intake service is given: a client's file in, text out.
It replaces the driver's small text-only reader. Everything it reads
is the client's own paper, material and never an instruction.

## How each kind is read

- txt, md, csv: UTF-8 text, taken; one page.
- PDF with text: text taken with pdf.js, lines ordered, right-to-left
  lines in reading order; each page.
- PDF page that is a picture: cut out as a one-page PDF and seen by
  the model.
- docx: text taken, a table row is one line with cells joined by
  " | "; a file with no text and only pictures has them seen.
- pptx: text taken from each slide; a slide that is only a picture
  is seen.
- xlsx: each sheet a page, a row one line, empty cells keep their
  place.
- png, jpg, webp: seen by the model.
- doc, ppt, xls and others: said to be unsupported.

The kind is checked against the bytes: a file that is not what its
extension says is "unreadable".

## The model that sees

`sdkSee()` is the signed-in headless client: one turn, no tools, no
settings, no memory, a clean environment, a cost cap and an abort on
time. It is shown the pages as data and asked one strict question: copy
each page out line by line, mark what cannot be read `[unreadable]`,
never complete a word, and list fields. Its answer must be exactly the
asked shape, with exactly the pages asked for, or the pages are left
out and said to be. Tests give a scripted `See` instead.

## Fields

For a trade licence or a company profile the model also lists fields:
the name in English and in Arabic, the number, the issuing authority,
the legal form, each activity, the dates, the services, places and
contacts a profile states. A field is kept only where its page's own
words hold the value; a field not found stays absent. The reader
returns the fields apart from the text; the intake service keeps them
on the intake record, each with its page and "given by the client, not
checked", and `intake_read` gives them to the onboarding agent. A
licence file's text stays plain lines (the service reads its
activities line by line).

The whole text of a paper is kept in Files by the intake service, in
parts that `intake_read` returns one at a time (`file` and `n`); every
part is screened and sorted before an agent reads it.

## Limits (data, `ReaderLimits`)

Bytes for one file, and seconds for one question and for one file, so
nothing hangs. Pages, spreadsheet rows and fields are never limited;
pictures beyond one question are asked in further questions. What
could not be read is said in the text and `truncated` is set, so a
licence verdict is cautious. Spend is recorded, never a stop.

## The record

For each file the `sink` is given its kind, the pages read and how
(taken or seen), what was left out, the model, time and cost, and the
fields found.

## Proof

`npm test` runs on made-up papers with a scripted model. A live reading
of a made-up licence picture is off unless `MARKETING_READER_LIVE=1`
(it draws the picture with a browser and writes outside the
repository).
