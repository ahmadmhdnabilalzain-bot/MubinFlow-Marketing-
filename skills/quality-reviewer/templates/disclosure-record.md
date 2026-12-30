# Template: disclosure record

Artifact `disclosure-record`. Producer: `quality-reviewer`. No
sign-off, no client approval and no release step: it stays inside the
agency, written beside each review decision. One record per piece, per
version. It is the evidence for the creative director's sign-off, never
the sign-off. Write each field; a blank field is
`not checked: <input>`.

```
# Disclosure record: <client> <piece> (`disclosure-record`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>; the file hash this record covers
- Author: `quality-reviewer`
- Status: draft | in review | superseded
- Piece: id and title; kind picture | film | voice | mixed
- Platforms and placements: each with organic | paid
- Release planned: <YYYY-MM-DD>
- Verdict: clear | hold | stop

## 1. Chain
One row per hop, in order.
| Hop | Tool and version | What it did | Marks added | Marks kept | How known |
Fill: the asset id; the tool's name as in the attempt record; the
change in one phrase; credentials or watermark added; whether the
export keeps those of its input; `read in file`, `read on page` (the
record of how the file was made) or `asked`.

## 2. Class
| Asset | Class | Evidence |
Fill: generated | edited | minor | none, and the attempt or log line
that shows it. Last row: the piece's class (the strictest).

## 3. Stop cases
Real person, consent; public figure; national symbol; minor; result
shown that was produced. Each: yes or no with the file or record.

## 4. Platform rows
| Platform and placement | Rule (page, date read) | Action | Set by |
Fill: the page title and the day you read it; the visible label, the
native toggle, the caption line or `none due`; the agent or
client role that sets it.

## 5. Visible label
Wording in each language; position per ratio; size; duration;
contrast. One line per ratio, with the box it sits in.

## 6. Tests
Crop test: ratio by ratio, pass or fail. Re-encode test: viewer
question, sureness, result. Date.

## 7. Watch
Pages to re-read and the next date. Version history: what changed
and why.

## 8. Verdict
One of clear, hold, stop; one line for the reason.

## Open items
| Item | Owner | Due |
One row for each thing still to do before release: a toggle to set, a
wording to confirm, a page to re-read. Owner is an agent id or a named
person with their role. Due is a date or a dash.

## Hand-off
| To | What they do next | By |
One row each for `creative-director` (reads the record before the
review decision) and `social-media-manager` (sets the rows). By is a
date or a dash; no condition inside a row.
```

Rules for the author:
- A verdict of `clear` needs sections 1 to 6 complete.
- Quote no penalty and claim no compliance: the record shows what was
  checked, not that the piece is lawful.
- One record covers one file hash; a new cut is a new version.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
