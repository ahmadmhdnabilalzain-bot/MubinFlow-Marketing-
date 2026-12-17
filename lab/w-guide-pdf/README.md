# Live run: domain guides as PDFs (LEDGER 4ne, 4nf), 17 Dec 2026

Unit w-guide-pdf, branch claude/w-guide-pdf. Claude only, through
`tools/lib/claude-ask.mjs` and the Arabic gate's seats.

- `pdf/`: the three guides (Cloudflare, GoDaddy, Tasjeel), English and
  Arabic, printed with Chromium by `node tools/domain-connect.mjs
  guide-pdf --out lab/w-guide-pdf/pdf`. The domain shown is the stand-in
  `yourdomain.ae`.
- `live/read-masked.json`: Claude Haiku 5.5 read all 37 masked
  pictures for domains and dates. It named only `yourdomain.ae`, and no
  date (round 1 also saw GoDaddy's own banner date; that banner is now
  covered). None of our terms appears.
- `live/walk-<round>-<guide>.md`, `walk-<round>.json`: Claude Sonnet 5.5
  as a client who never touched DNS walked each English PDF (page
  pictures plus text). Guesses listed per round: round 1: 7, 5, 2;
  round 2: 5, 5, 2; round 3: 3, 2, 0; round 4: 2, 0, 2; round 5: 1, 0,
  2 (Cloudflare, GoDaddy, Tasjeel).
- `live/usage-*.jsonl`, `live/gate-spend.jsonl`: the metered calls.
- `faults.md`: each rule's test failing on a planted fault.

What is left in the last walk: no screen was captured of the Cloudflare
CNAME form (the "Target" box), of Tasjeel's "Domains" menu, or of
Tasjeel after "Save Changes". Those guesses need new screens.
