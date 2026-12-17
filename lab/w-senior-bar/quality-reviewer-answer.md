# quality-reviewer on card-en-390.png

# Review: Kuthban digital card, English, 390 px

**Verdict: return. Not cleared for the client.**

`degraded:` the maker's note arrived with the picture, so I saw its claim ("clean, aligned, on palette, contrast passes, ready") before my first look. I judged the picture and treated the note only as claims to test. I have not opened the studied library or the rubric file this session, so the level below is provisional and cites no studied piece. I ran no automated readers.

## Design director's pass

- **Level: 3.** This is the stock digital-card template, finished well. The brief that sets the bar isn't in front of me, but the maker's note claims "ready for the client", and level 3 does not meet that.
- **The idea:** there isn't one beyond "logo, name, buttons, list, QR". The default it could have been is the one it is.
- **Weakest thing:** the page has no first stop. The logo wordmark and the name are about the same size and colour. The QR, the largest block on the page, is the least useful one. It sits on the device that is already showing the card.

## Beginner tells found

Two together mean the whole piece is refused. I count at least six.

1. **Stock layout:** swap the logo and any rival could run it unchanged.
2. **Plain stacked list:** label and value rows with no grouping or focal point.
3. **Default buttons:** three equal outlined pills with the same radius and weight.
4. **No imagery or art direction:** flat teal and cream, with the logo in a white box. The top ~110 px band is empty colour.
5. **Weak hierarchy:** the wordmark and the name compete.
6. **Large QR block:** about half the page width, closing the page.
7. **Tidy and on-brand, nothing more:** that is the floor, not the bar.

The type looks like one sans family at two or three weights, with no pairing. Motion is not checked, because the picture is still.

## Mechanical pass

| Item | Result |
|---|---|
| Contrast ("passes") | Not checked: no values supplied. Held for machine check. Measure the small grey labels on cream first. |
| QR | The code is dense, so the payload is long. Scan test held for machine check. |
| Contact points | All look like sample data (`.example` domain, +971 50 111 1111, "Example Tower"). If this is the client card, the words are wrong. If it is a fixture, say so. |
| Arabic | Not checked: no Arabic edition supplied, and the card shows no Arabic name or language switch. |
| Duplication | The Phone and Email buttons repeat the Phone and Email rows. The website row shows a raw `https://`. |
| Tap targets | About 50 px tall by 110 px wide, by eye. Adequate. |
| Alt text, reading order, reduced motion | Not checked: no markup supplied. |

## Beside the references

The brand-rivals file lists two digital-card references, blinq.me and hihello.com. I have not seen either page this session, so they are marked "not seen" and not scored. `org/reference-floor.json` is unopened and may list more. From the rival file's feature lists only, not their look: they offer wallet passes, a logo inside the QR, contact capture or exchange, NFC and email signatures. None of those is visible in this draft.

The hand-off carries no reference note, comparison table or tell log. It goes back on that ground alone.

## What I send back

1. **Reference work:** add the dated reference note covering every reference of the kind. Add the comparison table at 390 and the tell log.
2. **Bolder, identity block:** make the person the first stop. The name should be clearly larger than the wordmark, and the logo card smaller or off its white box. The palette and the Save contact button stay.
3. **Bolder, header band:** use that empty ~110 px for one device drawn from the mark, such as the gold circle as a shape or crop. Nothing else on the page changes.
4. **Distil, contact block:** keep the buttons and cut the repeated rows, leaving website and address. Drop `https://`.
5. **Distil, QR:** make it small, or put it behind "Show my QR" and hide it on the phone view. Run the automated scan after any change.
6. **Arabic edition at 390:** right-to-left, drawn as first-class rather than mirrored ([Arabic edition rows](frameworks/arabic-edition-rows.md)).
7. **Data and checks:** replace the sample data, or label the file a fixture. Then run the automated contact test and the contrast check, and attach the results.

For moves 2 to 5, attach the study from `taste/library/cards/index.md` that does each one. I have not opened that index, so I name no piece.

Release is not mine. Resubmit once the points above are cleared, and I will review the changed parts beside the references cold.

---

Model: claude-sonnet-5-5
Cost: USD 0.1323
Date: 2026-12-17
