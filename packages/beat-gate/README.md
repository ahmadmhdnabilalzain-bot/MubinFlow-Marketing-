# @payroll/marketing-beat-gate

Step 6 of the social workflow (LEDGER 4ez): what we make must beat the
client's own content and every rival's, per content kind.

- Bar per kind and dimension: the best of the client's median (upper
  median) and each rival's top quarter (75th percentile, nearest rank,
  always a real piece, so "the piece that set the bar" is named).
- Ours passes only if, on every dimension that applies to its kind, its
  measured score is strictly above the bar (a floor: at or under it the
  judge is not asked, so nothing is paid) and the blind `Judge` then
  prefers it in both orders. The judge decides above the floor and
  cannot lift a piece over it. Equal fails. A still is not judged on
  voice; a motion piece is judged on voice only if it has one.
- Technical: sharpness no worse than the best compared piece, size exactly
  the network's best upload size (`deliverFor("instagram.reel")` reads
  it from delivery-profiles; above it earns nothing, the network
  compresses it, and below it fails), loudness -14 to -9 LUFS for
  pieces with sound.
- Required: no client data, fewer than `minRivals` (default 5) rivals
  with data, or no pieces of the kind to compare means
  `cannotPass`, never a pass.
- `Judge.compare(first, second, dimension)` is async and takes each
  piece's evidence (its files and the stills of its dossier), never its
  owner. `recordedJudge(table)` answers from recordings, keyed with
  `pairKey`, and fails on a missing one. `liveJudge({ on, seams })`
  asks Claude through viewer-av (`askCompare`: stills and frames of each
  film, 4na) and refuses every call unless `on` is true; it is wired off
  until the host passes the model's door. A judge that fails means
  `cannotPass`, with the reason.
