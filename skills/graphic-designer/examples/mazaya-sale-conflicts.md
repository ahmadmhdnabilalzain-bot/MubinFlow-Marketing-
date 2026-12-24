# Worked example: a sale set with conflicts (Mazaya Home, invented)

A furniture retailer (fictional) asks for a three-slide sale
carousel in English and Arabic, due Thursday 4 Feb 2027, to run from
Mon 1 Feb to Sun 14 Feb 2027.

## Step 1 and 3: the conflict register

| # | Item | Value A | Value B | Touches |
|---|------|---------|---------|---------|
| 1 | Sofa price | AED 2,490 (brief) | AED 2,950 (copy EN) | slide 1 |
| 2 | Offer | 30% off (EN) | up to 30% off (AR) | slides 1-3 |
| 3 | Claim | "solid wood" (AR) | "wood frame" (EN) | slide 2 |
| 4 | Sale end | Sun 14 Feb (brief) | Sat 13 Feb (copy) | slide 3 |

On claim strength (row 3), the Arabic says the whole piece is solid wood;
the English says only the frame is. The stronger wording needs the
client's evidence, so neither is picked.

## Step 2: files

Each slot reads "CONFLICT: AED 2,490 or AED 2,950" and its Arabic
twin in `maz_c0101_s1_4x5_en_v1.png` and `..._ar_v1.png`. Neither
language was changed to match the other. Row 2 shows
"CONFLICT: 30% off or up to 30% off" in both.

## Step 4: season check

Run: `window-clash.mjs 2027-02-01 2027-02-14
  ramadan-estimate:2027-02-08:2027-03-09`
Output: `CLASH ramadan-estimate: 2027-02-08 to 2027-02-14 (7 d)`.
Ramadan 2027 is an estimate until announced (about Mon 8 Feb). Notes:
- the opening-hours line changes from about 8 Feb; ask for the new hours;
- the slide 3 lifestyle photo shows a family eating lunch: a daytime
  eating picture in the fasting month; hold it, offer the evening shot;
- the sale end on 14 Feb falls in week one; ask whether the end moves;
- delivery cut-off text needs the client's Ramadan schedule.

## Step 5: notes

Order: slide 1 sofa, slide 2 frame, slide 3 dates. English swipes
left; the Arabic file swipes right and its slide 1 sits on the right.

## Step 7: a late claim change

The client then writes "make it 'solid teak, certified'". The agency
holds the files, asks which document shows teak and the certificate,
offers the unchanged signed claim, says the change uses the free round
if unused and is otherwise a new order, and asks the client's authorised user
for written confirmation that the client holds the certificate. Hand-in: the
Arabic text layer was extracted and read in logical order.
