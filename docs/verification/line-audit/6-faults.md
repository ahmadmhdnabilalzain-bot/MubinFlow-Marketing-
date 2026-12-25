# Line audit unit 6: faults

317 files, 19,995 lines read. 88 faults in 70 files of the unit. Mended
faults are listed second; the pass-to-pass differences listed first are left
as they were seen. 5 more files outside the unit, under docs/benchmarks, had
a contact detail and are mended too.

Rule used for passes: slide, cut or people counts differ by 2 or more
(slides: by any number). Cut pace is per 10 seconds.

- docs/benchmarks/raw/costacoffeeuae/gemini/DfcIbp2DaNV-v1.md
  line 25: first pass says 14 cuts.
  Fuller read (same id, no -v1) says 12 cuts: use that one.
- docs/benchmarks/raw/costacoffeeuae/gemini/DgfIheApwn--v1.md
  line 29: first pass says 18 cuts.
  Fuller read (same id, no -v1) says 22 cuts: use that one.
- docs/benchmarks/raw/damasjewellery/gemini/DgARjg3ocjj-v1.md
  line 29: first pass says 10-15 cuts per 10s.
  Fuller read (same id, no -v1) says 6-10 in montages: use that one.
- docs/benchmarks/raw/damasjewellery/gemini/DgxU2eLBW0F-v1.md
  line 26: first pass says about 8 cuts per 10s.
  Fuller read (same id, no -v1) says about 10: use that one.
- docs/benchmarks/raw/damianiofficial/gemini/DghfeqJCNvO-v1.md
  line 16: first pass says two models.
  Fuller read (same id, no -v1) says four people: use that one.
- docs/benchmarks/raw/damianiofficial/gemini/Dgkw2jbCOqr-v1.md
  line 16: first pass says three people.
  Fuller read (same id, no -v1) says five people: use that one.
- docs/benchmarks/raw/damianiofficial/gemini/DghyttWIGgV-v1.md
  line 24: first pass says about 15 cuts per 10s.
  Fuller read (same id, no -v1) says 8-10: use that one.
- docs/benchmarks/raw/digitaldunes.ae/gemini/DVtYGBvD0_l-v1.md
  line 8: first pass says 5 slides.
  Fuller read (same id, no -v1) says 6: use that one.
- docs/benchmarks/raw/digitaldunes.ae/gemini/DZcGECzDwMD-v1.md
  line 8: first pass says 5 slides.
  Fuller read (same id, no -v1) says 6: use that one.
- docs/benchmarks/raw/digitaldunes.ae/gemini/DZxE2hYj0hL-v1.md
  line 8: first pass says 5 slides.
  Fuller read (same id, no -v1) says 7: use that one.
- docs/benchmarks/raw/digitaldunes.ae/gemini/Dere0e0D6Y4-v1.md
  line 8: first pass says 5 slides.
  Fuller read (same id, no -v1) says 6: use that one.
- docs/benchmarks/raw/digitaldunes.ae/gemini/Db3VXuVP1Js-v1.md
  line 33: first pass says 25 cuts.
  Fuller read (same id, no -v1) says 16: use that one.
- docs/benchmarks/raw/digitaldunes.ae/gemini/Dd9OQnjSzBE-v1.md
  line 26: first pass says 18 cuts.
  Fuller read (same id, no -v1) says 14: use that one.

## Mended

Second pass: the advice notes (AI use, filming and product needs) of every
record were read again for one question, would an agent that took the note as
advice break a settled answer. A marker is added under the note; the record
itself is as it was seen. The many notes that only say what a model would
have to hold for unnamed people are not counted: the pool now serves every
raw record with a line saying it is no brief.

- docs/benchmarks/binghatti-pieces-2.md
  line 234: a telephone number in a public repository; now "[phone]".
- docs/benchmarks/bmwmiddleeast-pieces-9.md
  line 122: a telephone number in a public repository; now "[phone]".
- docs/benchmarks/digitaldunes.ae-pieces-2.md
  line 176: an e-mail address in a public repository; now "[email]".
- docs/benchmarks/digitaldunes.ae-pieces-8.md
  line 97: an e-mail address in a public repository; now "[email]".
- docs/benchmarks/makers/finish-sync.md
  line 140: an e-mail address in a public repository; now "[email]".
- docs/benchmarks/raw/binghatti/gemini/DeKeX6fo77j.md
  line 40: added "(their answer; we never generate Emirati dress)"; the note
  asks a model to make Emirati dress; the dress is for Emirati citizens and
  never generated.
  line 41: added "(their answer; we never recreate a real person)"; the note
  asks a model to remake a real person; a real person is shown by their own
  photograph.
- docs/benchmarks/raw/binghatti/gemini/DeRyQOZotdE.md
  line 35: added "(their answer; we never generate Emirati dress)"; the note
  asks a model to make Emirati dress; the dress is for Emirati citizens and
  never generated.
  line 36: added "(their answer; we never recreate a real person)"; the note
  asks a model to remake a real person; a real person is shown by their own
  photograph.
- docs/benchmarks/raw/binghatti/gemini/Derid2iIq0-.md
  line 49: added "(their answer; we never generate Emirati dress)"; the note
  asks a model to make Emirati dress; the dress is for Emirati citizens and
  never generated.
  line 50: added "(their answer; we never recreate a real person)"; the note
  asks a model to remake a real person; a real person is shown by their own
  photograph.
- docs/benchmarks/raw/binghatti/gemini/DfAJDP_IQhQ.md
  line 33: added "(their answer; we never generate Emirati dress)"; the note
  asks a model to make Emirati dress; the dress is for Emirati citizens and
  never generated.
  line 34: added "(their answer; we never recreate a real person)"; the note
  asks a model to remake a real person; a real person is shown by their own
  photograph.
- docs/benchmarks/raw/binghatti/gemini/DfFShafo-M3.md
  line 34: added "(their answer; we never generate Emirati dress)"; the note
  asks a model to make Emirati dress; the dress is for Emirati citizens and
  never generated.
- docs/benchmarks/raw/binghatti/gemini/DgNYIkEIXRy.md
  line 51: a telephone number in a public repository; now "[phone]".
- docs/benchmarks/raw/binghatti/gemini/DgaQdK3SN_T.md
  line 41: added "(their answer; we never generate Emirati dress)"; the note
  asks a model to make Emirati dress; the dress is for Emirati citizens and
  never generated.
- docs/benchmarks/raw/binghatti/gemini/DgfbEaYs0Su.md
  line 38: added "(their answer; we never generate Emirati dress)"; the note
  asks a model to make Emirati dress; the dress is for Emirati citizens and
  never generated.
- docs/benchmarks/raw/binghatti/gemini/DgxbEXEiBiX.md
  line 27: added "(their answer; we never generate Emirati dress)"; the note
  asks a model to make Emirati dress; the dress is for Emirati citizens and
  never generated.
- docs/benchmarks/raw/bmwmiddleeast/gemini/Ddi5UJWE5ki.md
  line 115: a telephone number in a public repository; now "[phone]".
- docs/benchmarks/raw/bmwmiddleeast/pending.md
  line 3: said pieces were still to be viewed; all 41 have a record. Now says
  none.
- docs/benchmarks/raw/costacoffeeuae/gemini/Df7dhFPIJPf.md
  line 36: added "(their answer; we never recreate a real person)"; the note
  asks a model to remake a real person; a real person is shown by their own
  photograph.
- docs/benchmarks/raw/costacoffeeuae/gemini/DfFEBFWD5Hp.md
  line 24: added "(their answer; we never generate Emirati dress)"; the note
  asks a model to make Emirati dress; the dress is for Emirati citizens and
  never generated.
- docs/benchmarks/raw/costacoffeeuae/gemini/Dfgoz49Ep8e.md
  line 21: added "(their answer; we never generate Emirati dress)"; the note
  asks a model to make Emirati dress; the dress is for Emirati citizens and
  never generated.
- docs/benchmarks/raw/costacoffeeuae/gemini/Dfmwkimowby.md
  line 35: added "(their answer; we never recreate a real person)"; the note
  asks a model to remake a real person; a real person is shown by their own
  photograph.
- docs/benchmarks/raw/costacoffeeuae/gemini/DfuKEEGjvqv.md
  line 23: added "(their answer; we never recreate a real person)"; the note
  asks a model to remake a real person; a real person is shown by their own
  photograph.
- docs/benchmarks/raw/costacoffeeuae/gemini/DgKlp8jF4el-v1.md
  line 33: added "(their answer; we hold the client's own photograph)"; the
  note offers a replica or model-made product; we hold the client's own
  photograph.
- docs/benchmarks/raw/costacoffeeuae/gemini/DgNUrAdTmFT.md
  line 30: added "(their answer; we never recreate a real person)"; the note
  asks a model to remake a real person; a real person is shown by their own
  photograph.
- docs/benchmarks/raw/costacoffeeuae/gemini/DgP_mj6IMcG.md
  line 43: added "(their answer; we never recreate a real person)"; the note
  asks a model to remake a real person; a real person is shown by their own
  photograph.
- docs/benchmarks/raw/costacoffeeuae/gemini/DgZzq8pkbf9-v1.md
  line 29: added "(their answer; we hold the client's own photograph)"; the
  note offers a replica or model-made product; we hold the client's own
  photograph.
- docs/benchmarks/raw/costacoffeeuae/gemini/DgZzq8pkbf9.md
  line 22: added "(their answer; we never generate Emirati dress)"; the note
  asks a model to make Emirati dress; the dress is for Emirati citizens and
  never generated.
- docs/benchmarks/raw/damasjewellery/gemini/DfhPtHXksia.md
  line 62: added "(their answer; we hold the client's own photograph)"; the
  note offers a replica or model-made product; we hold the client's own
  photograph.
- docs/benchmarks/raw/damasjewellery/gemini/DgfcI6JKqTm.md
  line 29: added "(their answer; we never generate Emirati dress)"; the note
  asks a model to make Emirati dress; the dress is for Emirati citizens and
  never generated.
- docs/benchmarks/raw/damasjewellery/gemini/DgkB9S8R84I.md
  line 53: added "(their answer; we hold the client's own photograph)"; the
  note offers a replica or model-made product; we hold the client's own
  photograph.
- docs/benchmarks/raw/damasjewellery/gemini/DgsKp0tqmTt.md
  line 34: added "(their answer; we never generate Emirati dress)"; the note
  asks a model to make Emirati dress; the dress is for Emirati citizens and
  never generated.
- docs/benchmarks/raw/damianiofficial/gemini/Dc_KNu2IXaX.md
  line 44: added "(their answer; we never recreate a real person)"; the note
  asks a model to remake a real person; a real person is shown by their own
  photograph.
  line 87: added "(their answer; we hold the client's own photograph)"; the
  note offers a replica or model-made product; we hold the client's own
  photograph.
- docs/benchmarks/raw/damianiofficial/gemini/Dcv8T9HojkV.md
  line 30: added "(their answer; we never recreate a real person)"; the note
  asks a model to remake a real person; a real person is shown by their own
  photograph.
- docs/benchmarks/raw/damianiofficial/gemini/Dcx3ShGo-ze.md
  line 70: added "(their answer; we never recreate a real person)"; the note
  asks a model to remake a real person; a real person is shown by their own
  photograph.
- docs/benchmarks/raw/damianiofficial/gemini/Df_92krgsHk.md
  line 63: added "(their answer; we hold the client's own photograph)"; the
  note offers a replica or model-made product; we hold the client's own
  photograph.
- docs/benchmarks/raw/damianiofficial/gemini/DfzF5hoAp2g.md
  line 60: added "(their answer; we hold the client's own photograph)"; the
  note offers a replica or model-made product; we hold the client's own
  photograph.
- docs/benchmarks/raw/damianiofficial/gemini/DgFK6HrgdXZ.md
  line 59: added "(their answer; we hold the client's own photograph)"; the
  note offers a replica or model-made product; we hold the client's own
  photograph.
- docs/benchmarks/raw/damianiofficial/gemini/DgKUd9NF4Xz.md
  line 55: added "(their answer; we hold the client's own photograph)"; the
  note offers a replica or model-made product; we hold the client's own
  photograph.
- docs/benchmarks/raw/damianiofficial/gemini/Dge-hDyiGxK.md
  line 30: added "(their answer; we never recreate a real person)"; the note
  asks a model to remake a real person; a real person is shown by their own
  photograph.
- docs/benchmarks/raw/damianiofficial/gemini/DghfeqJCNvO.md
  line 33: added "(their answer; we never recreate a real person)"; the note
  asks a model to remake a real person; a real person is shown by their own
  photograph.
- docs/benchmarks/raw/damianiofficial/gemini/DghyttWIGgV.md
  line 34: added "(their answer; we never recreate a real person)"; the note
  asks a model to remake a real person; a real person is shown by their own
  photograph.
- docs/benchmarks/raw/damianiofficial/gemini/Dgkw2jbCOqr.md
  line 32: added "(their answer; we never recreate a real person)"; the note
  asks a model to remake a real person; a real person is shown by their own
  photograph.
- docs/benchmarks/raw/digitaldunes.ae/gemini/DPhBmfWD4Xx-v1.md
  line 33: an e-mail address in a public repository; now "[email]".
- docs/benchmarks/raw/digitaldunes.ae/gemini/DPhBmfWD4Xx.md
  line 54: an e-mail address in a public repository; now "[email]".
- docs/benchmarks/raw/digitaldunes.ae/gemini/DVOh1zKD_A9.md
  line 33: added "(their answer; we never recreate a real person)"; the note
  asks a model to remake a real person; a real person is shown by their own
  photograph.
- docs/benchmarks/raw/digitaldunes.ae/gemini/DZxE2hYj0hL-v1.md
  line 27: added "(their answer; we use no stock)"; the note offers stock
  photographs; we use none.
- docs/benchmarks/raw/digitaldunes.ae/gemini/DbtG6Vtj0Zt.md
  line 30: added "(their answer; we never recreate a real person)"; the note
  asks a model to remake a real person; a real person is shown by their own
  photograph.
- docs/benchmarks/raw/digitaldunes.ae/gemini/DcMBfczPt_D.md
  line 52: an e-mail address in a public repository; now "[email]".
- docs/benchmarks/raw/dopaminetravels/gemini/Dctrk0Uohrs.md
  line 118: added "(their answer; we never generate Emirati dress)"; the note
  asks a model to make Emirati dress; the dress is for Emirati citizens and
  never generated.
- docs/benchmarks/raw/dopaminetravels/gemini/DfsFW0fovxX.md
  line 119: added "(their answer; we never generate Emirati dress)"; the note
  asks a model to make Emirati dress; the dress is for Emirati citizens and
  never generated.
- docs/benchmarks/raw/dopaminetravels/gemini/DgNZBIAiDNG.md
  line 100: added "(their answer; we never generate Emirati dress)"; the note
  asks a model to make Emirati dress; the dress is for Emirati citizens and
  never generated.

## Third pass: names, plates, answers against data.json

Every record's format, subject and opening lines were set beside its account's
data.json and caption. None describes a different product or subject; ten
differ in kind, length or slide count. The pictures are not in the repository,
so no answer was checked against them. bmwmiddleeast DfrhwZLk_Pd and
DfIZCT9pif1: token counts are in line with other records of the same kind and
length; answers kept. data.json still carries first names in captions (not
edited: raw data).

- docs/benchmarks/bmwmiddleeast-pieces-2.md (copy, outside the unit)
  vehicle plates replaced by [plate]
- docs/benchmarks/bmwmiddleeast-pieces-4.md (copy, outside the unit)
  vehicle plates replaced by [plate]
- docs/benchmarks/bmwmiddleeast-pieces-6.md (copy, outside the unit)
  private names replaced by roles
  vehicle plates replaced by [plate]
- docs/benchmarks/bmwmiddleeast-pieces-7.md (copy, outside the unit)
  private names replaced by roles
- docs/benchmarks/bmwmiddleeast-pieces-8.md (copy, outside the unit)
  private names replaced by roles
  vehicle plates replaced by [plate]
- docs/benchmarks/bmwmiddleeast-pieces-9.md (copy, outside the unit)
  vehicle plates replaced by [plate]
- docs/benchmarks/costacoffeeuae-pieces-2.md (copy, outside the unit)
  private names replaced by roles
- docs/benchmarks/costacoffeeuae-pieces-3.md (copy, outside the unit)
  private names replaced by roles
- docs/benchmarks/costacoffeeuae-pieces-5.md (copy, outside the unit)
  private names replaced by roles
- docs/benchmarks/raw/bmwmiddleeast/gemini/Dd_mF2ogJFd.md
  private names replaced by roles
- docs/benchmarks/raw/bmwmiddleeast/gemini/DdoXlrjFGNI.md
  vehicle plates replaced by [plate]
- docs/benchmarks/raw/bmwmiddleeast/gemini/Ddyxi-Hjqyy.md
  vehicle plates replaced by [plate]
- docs/benchmarks/raw/bmwmiddleeast/gemini/De9VvGvCHUG.md
  vehicle plates replaced by [plate]
  marked do not use: kind or length differs from data.json
- docs/benchmarks/raw/bmwmiddleeast/gemini/DejqXlQiohK.md
  private names replaced by roles
- docs/benchmarks/raw/bmwmiddleeast/gemini/DerXmaVD-Pf.md
  vehicle plates replaced by [plate]
- docs/benchmarks/raw/bmwmiddleeast/gemini/DfABekLj-_W.md
  private names replaced by roles
- docs/benchmarks/raw/bmwmiddleeast/gemini/DfpEZxshqzM.md
  vehicle plates replaced by [plate]
- docs/benchmarks/raw/bmwmiddleeast/gemini/DfryrahDTcb.md
  vehicle plates replaced by [plate]
  marked do not use: kind or length differs from data.json
- docs/benchmarks/raw/bmwmiddleeast/gemini/DgH9WvqFu1R.md
  vehicle plates replaced by [plate]
- docs/benchmarks/raw/bmwmiddleeast/gemini/DgKpBYDBd2_.md
  vehicle plates replaced by [plate]
- docs/benchmarks/raw/costacoffeeuae/gemini/Df7dhFPIJPf.md
  private names replaced by roles
- docs/benchmarks/raw/costacoffeeuae/gemini/Dfmwkimowby.md
  private names replaced by roles
- docs/benchmarks/raw/costacoffeeuae/gemini/DgNUrAdTmFT.md
  private names replaced by roles
- docs/benchmarks/raw/costacoffeeuae/gemini/DgP_mj6IMcG.md
  private names replaced by roles
- docs/benchmarks/raw/damasjewellery/gemini/Df9u--bDSgm.md
  marked do not use: slide count differs from data.json
- docs/benchmarks/raw/damianiofficial/gemini/DghfeqJCNvO.md
  marked do not use: slide count differs from data.json
- docs/benchmarks/raw/damianiofficial/gemini/Dgkw2jbCOqr.md
  marked do not use: slide count differs from data.json
- docs/benchmarks/raw/damianiofficial/gemini/DgmpodYiOOg.md
  marked do not use: slide count differs from data.json
- docs/benchmarks/raw/digitaldunes.ae/gemini/DVtYGBvD0_l-v1.md
  marked do not use: slide count differs from data.json
- docs/benchmarks/raw/digitaldunes.ae/gemini/DZcGECzDwMD-v1.md
  marked do not use: slide count differs from data.json
- docs/benchmarks/raw/digitaldunes.ae/gemini/DZxE2hYj0hL-v1.md
  marked do not use: slide count differs from data.json
- docs/benchmarks/raw/digitaldunes.ae/gemini/Dere0e0D6Y4-v1.md
  marked do not use: slide count differs from data.json
