# Disclosure record: Rimal Roastery, the first pour (`disclosure-record`)

Rimal Roastery (fictional), a generated still of a pour for an
Instagram feed post, organic. Fixture client facts are in
`docs/standards/fixture-clients.md`.

- Client: Rimal Roastery
- Version: v1, 2026-12-10; file hash on the attempt record, p3-a1
  accepted
- Author: `quality-reviewer`
- Status: in review
- Piece: P3, "the first pour", kind picture
- Platforms and placements: Instagram feed, organic; Facebook page
  cross-post, organic
- Release planned: 2026-12-14
- Verdict: clear, with two items for the client

## 1. Chain
- Hop 1. Image generator (request p3-a1). Made the whole still.
  Marks added: credentials with source type `trainedAlgorithmicMedia`
  [S14]. Kept: not applicable. Known: read in file.
- Hop 2. Design layout export (1080 x 1350 PNG). Placed the still and
  the logo. Marks kept: assumed. Known: assumed.
- Hop 3. Delivery export to JPEG for Instagram. Marks kept: assumed.
  Known: assumed.

## 2. Class
- P3 still: generated; the attempt record shows no real original.
- Logo and type: none.
- Piece: generated.

## 3. Stop cases
Real person: no, a generated hand and cup, no face. Public figure,
symbol, minor: no. A produced result shown: no.

## 4. Platform rows
- Instagram feed, organic. Meta newsroom page on AI labelling,
  updated 2 December 2026, read 2026-12-10. Unlabelled realistic AI
  content can lose recommendations, and the account can be told its
  reach is limited [S20]. Action: visible label, plus the native
  self-disclosure at upload. Set by: the social media manager,
  at upload.
- Facebook page, organic. The same page [S20]. Action: the same two.
  Set by: the social media manager.
- Meta account labels such as "AI-generated profile" apply to an
  account that posts such content regularly [S21]; Rimal's account
  posts real photographs too, so none is due. Checked with the
  client's post history; if the share of generated images rises
  above half of a month's posts, ask the creative director
  [judgment].

## 5. Visible label
Wording: "Image made with AI". Arabic is not needed: the caption and
the piece are English. Position: lower third, inside the 4:5 frame at
1080 x 1350, 54 px from the left edge, 40 px high (3 per cent of the
1080 short side is 32 px); white on the dark crema ground, contrast
well above 4.5:1 [S1]. A 1:1 crop of the grid view keeps the lower
third, so the label stays whole.

## 6. Tests
- Crop test: 4:5 pass; 1:1 pass; 3:4 grid thumbnail pass.
- Re-encode test: two encodes at the lowest bitrate, scaled to 360 px
  wide; frames viewer `words-on-screen-readable`: clean, 0.85,
  2026-12-10.

## 7. Watch
Meta page re-read 2026-12-17. Version history: version 1 only.

## 8. Verdict
Clear. The record shows what was checked; it does not say the post is
lawful.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Set the native toggle at upload | `social-media-manager` | 2026-12-14 |
| Confirm the caption wording | `creative-director` | 2026-12-12 |
| Re-read the Meta newsroom page | `quality-reviewer` | 2026-12-17 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `creative-director` | Read, then write the decision | 2026-12-12 |
| `social-media-manager` | Set label and toggle, both rows | 2026-12-14 |
| `ppc-specialist` | Nothing: no paid row in this record | - |
