# Unit 7 faults
- docs/benchmarks/raw/drivenproperties/gemini/DghuGgCAGQl.md
  lines 14-23, 54: named a rival's
  adviser although line 7 and 28 redact it to "[Adviser]", in a public
  repository. Now "[Adviser]" everywhere (one line rewrapped). The same name
  stands in `docs/benchmarks/drivenproperties-pieces-2.md` lines 17, 20, 22,
  23, 57 (unit 3's file): redact there too.

- docs/benchmarks/raw/etihadarena.ae/gemini/DgS4qD0x1gr.md lines 47, 53:
  said a named man in a thobe and a vehicle plate number; now says
  [Man in thobe] and plate [redacted]. Why: the repository is public and
  neither is needed to study the piece. The same two stand in
  docs/benchmarks/etihadarena.ae-pieces-6.md lines 33 and 36 (not unit 7,
  not edited).

- docs/benchmarks/raw/fitnglamgym/gemini/De631l5FMQy.md line 11: said a
  coach's first name beside their health history; now says [Coach]. Why:
  public repository, health detail about a named person; the neighbouring
  DehH3LEFO6_ record already redacts its doctor. The same name stands in
  docs/benchmarks/fitnglamgym-pieces-5.md line 112 (not unit 7, not edited).

- docs/benchmarks/raw/fitnglamgym/gemini/DgsQouyTZY4.md line 36: said a
  trainer's name, and the record also gives their health history; now says
  [Trainer]. Why: public repository, health detail about a named person. The
  same name stands in docs/benchmarks/fitnglamgym-pieces-1.md line 39 (not
  unit 7, not edited).

- docs/benchmarks/raw/fitnglamgym/gemini/De9X1CASS54.md whole answer: said
  what a 71 s reel shows (a man on a city bridge); 212 input tokens, the
  prompt alone, so the reel was never seen. Warning added under the header.
  Same text stands in docs/benchmarks/fitnglamgym-pieces-5.md from line 50
  (not unit 7): it must be removed or marked, or the reel viewed again.
- docs/benchmarks/raw/nike/gemini/Df0U_JQP8Y3.md whole answer: the same
  fault on a 157 s reel (213 input tokens, a kitchen cooking clip). Warning
  added. Same text in docs/benchmarks/nike-pieces-1.md from line 177.
  docs/benchmarks/standard.md line 109 and nike.md line 62 cite the reel for
  its length and plays only, which stand.
- Code: the viewing step saved an answer although no video was attached. It
  should refuse an answer whose input tokens show no media.
- docs/benchmarks/raw/reference-realtor/cost.md
- docs/benchmarks/raw/reference-realtor/pending.md
  Said (the files above): a source address or title that spells a
  person's name.
  Now: a neutral name for the source, with the post code.
  Why: the repository is public.

Renamed sources in this unit: the rows carry the hash after a scripted
name substitution on the text audited earlier; they were not reread.
