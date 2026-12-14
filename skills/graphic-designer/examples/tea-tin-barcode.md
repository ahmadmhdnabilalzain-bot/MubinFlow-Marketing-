# Worked example: a tea tin with a bad check digit (Wadi Leaf, invented)

A tea brand (fictional) supplies label art for a cylindrical 100 g
tin, a 62 mm wrap, with the number 6294001234567.

1. Check digit: `gtin-check.mjs 6294001234567` prints
   `NUMBER HELD 6294001234567: check digit 7 fails`. The weighted sum
   of the data digits is 78, so a correct digit would complete 80; we
   do not put that number on the tin.
2. Held: the box stays at full size on the back panel, reads
   "NUMBER HELD" in both the bars' space and the human-readable line,
   and the client is asked in one question: "Please send the number
   from your registration certificate; the one supplied fails its
   check digit."
3. Curved face: the tin's axis is vertical, so the bars run as a
   ladder (the bars lie across the axis, stacked up the tin) and the
   curve shortens bar height, not width. Printed at 100 per cent, on
   the back panel, 8 mm from the seam.
4. After printing: the tins are heat-sealed with a foil liner and
   sleeved. Asked: does the sleeve cover the code? Does the pass over
   the seamer change the surface? Scan test requested on a finished
   tin before the run.
5. Conflict register: the brief says 100 g, the Arabic panel says
   "١٠٠ غرام" but the English says 125 g. Both held as "CONFLICT:
   100 g or 125 g"; neither language was changed to match.
