# Data post and stat-card template (`design-deliverable`)

- Client: Tharwa Advisory (fictional)
- Version: v1, 2026-12-06
- Author: `graphic-designer`
- Status: in review
- Built from: `creative-brief` v1, `copy-deliverable` v1 (claims log v1)
- Sign-off: `creative-director`, pending

Job: a LinkedIn data graphic and a reusable stat-card template for
Hessa's monthly post. Language: English, with an Arabic version for
the owners who read Arabic. Audience: founders and finance managers.

## Takeaway and sourcing

Tax content must be accurate and dated; no promise of an outcome;
client names stay confidential. The figure comes from Tharwa's own
anonymised intake notes, labelled as such:
"24 of 40 new clients had not yet registered for corporate tax when
they first called (Tharwa intake, Jan to Nov 2026, n = 40)." This is
a fictional figure. Hessa (managing partner) and Arjun confirm the
figures before use; a tax-rule statement in the caption is dated and
checked by the firm's tax lead through `compliance`.

## Canvas and grid

1080 x 1350 px (LinkedIn portrait photo post; confirm in
`platform-specs`).
Margin 80, 6 columns of 160 with 20 gutters.

## Elements (top to bottom)

1. Eyebrow: "CORPORATE TAX" Inter 600 28, letter spacing +4%, amber on
   navy (contrast 7.1:1 [S1]), y = 80.
2. Headline: "3 in 5 new clients had not registered yet" Inter 700
   72/80, white, 2 lines, y = 150. (24 of 40 is 60%.)
3. Hero figure: "24 of 40" Inter 700 240/240 in amber, y = 420.
4. Bar: 960 x 56 at y = 760; filled part 576 px amber (60%), remainder
   #5B7DB1 (3.7:1 against navy, above the 3:1 needed) [S1]; labels "Not yet
   registered" and "Registered" at 32 px below the bar.
5. Explanation: Inter 400 40/56 white: "Registering is a legal step
   with deadlines, not a formality." (No claim of outcome.)
6. Source line: Inter 400 26 at 85% white, y = 1240: "Source: Tharwa
   intake notes, Jan to Nov 2026, n = 40. Not a market survey."
7. Logo bottom-right, 160 px wide.

Colours: navy #0B2545, amber #E8A33D, white. Bar starts at zero.

## Arabic version

Face Noto Kufi Arabic; bar fills from the right; the figure "24 من 40"
keeps digits as a unit; the headline "٣ من كل ٥..." would use Arabic-Indic
digits, but the client uses Western digits: "3 من كل 5 عملاء جدد لم
يسجلوا بعد" (3 of every 5 new clients had not registered yet). Source
line: "المصدر: ملاحظات استقبال ثروة، يناير إلى نوفمبر 2026، العدد 40". The
bar is mirrored because it is a progress-style bar [S23], while the
numbers and the logo are not mirrored.

## Template (stat card)

Fields: eyebrow (24 characters max), headline (60 characters, 2
lines), figure (up to 9 characters), bar value (0 to 100), labels (24
characters each), explanation (90 characters), source (80 characters).
Locked: grid, logo, colours, type scale, bar position. Tested with the
longest Arabic strings. Token names: `colour.brand.navy-900`,
`colour.brand.amber-500`, `type.figure.xl`.

## Alt text

"Bar showing 24 of 40 new clients, 60 percent, had not registered for
corporate tax at first contact. Source: Tharwa intake notes."

## Rights

No stock imagery; fonts open licence [S25]; no AI. Disclaimers in
the caption from `compliance`. Any rule statements dated and checked
by the tax lead before posting.

## Open items

| Item | Owner | Due |
|------|-------|-----|
| Confirm figures | Hessa | before sign-off |
| Dated, checked tax-rule line for caption | tax lead | hand-off |

## Hand-off

| To | What they do next | By |
|----|-------------------|----|
| Social Media Manager | Schedule with caption and disclaimers | sign-off |
