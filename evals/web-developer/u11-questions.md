# Questions (site pictures, U11): web-developer

Answer from the pack alone. Each shows the expected answer and file.

### Q1
Which model makes a site picture, which one makes a site picture with
people, and what setting chooses each?
Expected: Nano Banana 3 for both: site pictures through `need:
  site-imagery` (their layers are lifted out), people through
  `need: people`. The studio GPU model is neither: it is only the
  fallback.

File: library/craft/art-ordering.md

### Q2 [Expert]
The first adapter is not connected. When is the studio model used, and
what happens when the plan does not list it?
Expected: Only when the first route's adapter is not connected, found
  before anything is spent, and only if the generation plan lists the
  fallback model. Otherwise the call is refused in words naming both
  models; it never switches silently, and never falls back after a
  paid call failed.

File: library/craft/art-ordering.md
