# Questions (D13, print depth): graphic-designer

Answer from the pack alone. Each shows the expected answer and file.
Level: basic, senior or expert. Selection questions are marked.
Files are under skills/graphic-designer/.

### Q1
Level: expert. Why is "PDF/X-4" not a safe default when the printer is silent?

Expected: The printer's RIP may not take live transparency or managed colour.
  Starting point is X-1a with transparency flattened by you; send X-4 on
  request.

File: library/d13/print-inks-and-pdfx.md

### Q2
Level: expert. A file passes a "Press quality" export. Is it PDF/X?

Expected: No. PDF/X needs its identification string, output intent and boxes;
  validate the saved file in preflight and read the string.

File: library/d13/print-inks-and-pdfx.md

### Q3
Level: basic. What does one PDF/X identification string mean?

Expected: The file conforms to one flavour only, even if it meets another
  version's rules.

File: library/d13/print-inks-and-pdfx.md

### Q4
Level: expert. Which page boxes must a PDF/X file define for a job with bleed?

Expected: MediaBox, TrimBox or ArtBox, and a BleedBox larger than trim and
  smaller than media. Without a TrimBox it cannot be imposed.

File: library/d13/print-inks-and-pdfx.md

### Q5
Level: expert. The sources say 240 per cent and the profile says 300. Which do
you use?

Expected: The printer's written figure for the stock. 300 is a profile
  ceiling; 240 is the safe working figure when nobody has said, and less on
  thin or picking paper.

File: library/d13/print-inks-and-pdfx.md

### Q6
Level: senior. Selection: a poster with a large dark solid on coated stock and
9 pt black body copy. How do you set the blacks?

Expected: Rich black on the large solid, 100K alone on the body copy (four
  plates fringe small type).

File: library/d13/print-inks-and-pdfx.md

### Q7
Level: senior. Selection: black body text over a colour tint and a photo.
Overprint or knock out?

Expected: Overprint the black so a small misregistration shows no white halo;
  on a large black area use a trap or rich black instead.

File: library/d13/print-inks-and-pdfx.md

### Q8
Level: expert. Why must white text never be set to overprint?

Expected: White overprints nothing, so the text disappears.

File: library/d13/print-inks-and-pdfx.md

### Q9
Level: expert. A 30 per cent dot prints at 50. What is the gain, and should
you correct it by hand?

Expected: 20 points. No: the printer's profile already carries its gain curve;
  a manual curve darkens twice.

File: library/d13/print-inks-and-pdfx.md

### Q10
Level: senior. Selection: you prepared a coated-stock proof and the job runs
on uncoated. What do you do?

Expected: Re-convert with the uncoated profile and ask for a proof on the job
  stock; uncoated shows more gain and prints darker and flatter.

File: library/d13/print-inks-and-pdfx.md

### Q11
Level: senior. Selection: roadside bulletin or shelter poster, and which
letter-height basis?

Expected: Bulletin: distance and speed, seven words, the media owner's table
  over the 2.78 mm per metre floor. Shelter: size from 2 to 3 m and allow more
  words.

File: frameworks/large-format-and-objects.md

### Q12
Level: expert. The 1 inch per 30 feet rule has what weakness, and what
replaces it?

Expected: It comes from one university guide and the outdoor source gives no
  table. Treat it as a floor; the media owner's own table replaces it.

File: frameworks/large-format-and-objects.md
