# Checklist: a creator-led piece

Advice only: not a service we sell. We sell no creator or UGC work
until talent has signed up; nothing here offers it to a client.

Use when a creator, not the agency, made the piece and it comes to you
before release. The creative director owns the creator brief, the
copywriter the script, the film editor the cut; you own this check.
You never mend: a failed item goes back through the creative
director to the creator. Each item passes or fails on evidence;
write the evidence beside it.

Permission and standing
- [ ] The creator's advertiser permit number is on file and the name
  on it is the name on the account (see `advertiser-and-creator-permits`
  in [compliance](../../compliance/SKILL.md)). Evidence: the record.
- [ ] A signed agreement names the platforms, term, territory and
  paid use. A piece that will run as a paid ad has a clause saying so.
- [ ] Music in the piece is a licensed commercial track or the
  creator's own; the licence record names it.
- [ ] Every other person in frame has a release; no minor appears
  without a guardian's written consent.

Match to the approved brief
- [ ] The final file equals the approved script: every claim line
  compared word for word with the claims log; differences listed.
- [ ] The product shown is the product in the reference photo (label,
  colour, size).
- [ ] Price, offer and dates read on screen match the offer sheet.
- [ ] No comparison with a named competitor and no claim outside the
  client's claims log; for Sahaab no outcome or medical claim without
  Dr Reem's sign-off in the record.
- [ ] No result presented as typical unless the log says it is.

Disclosure
- [ ] The creator's AI declaration is in the file: filters, generated
  elements, synthetic voice, or `none`.
- [ ] A `disclosure-record` exists for this version and its verdict is
  `clear` ([label the piece](../playbooks/label-the-piece.md)).
- [ ] The sponsorship is visible in the first three seconds of a
  video, in words, and in the caption; the platform's own partnership
  tool is on the set-up list for the client's authorised user
  (release level, `LEDGER.md` 4a). Rule text and wording:
  `content-types-and-disclosure` in compliance.
- [ ] The disclosure survives the 360 px re-encode test.

Craft and culture
- [ ] Arabic on screen or in speech was read by the Arabic editor, or
  is `held for machine check`.
- [ ] Dress, setting and gesture suit the client's brand sheet and
  the UAE angle ([UAE angle](../uae.md)); doubtful items held.
- [ ] No location needing a filming permit unless the permit is on
  file; no other brand's logo readable.
- [ ] Viewer report on the file hash: `artefacts` and
  `product-true` clean, sureness cited; loudness measured if sound
  was mixed.

Price
- [ ] Client price = the talent's price x 1.2, flat (`LEDGER.md`
  4hp, replacing the 4ga `creator margin tiers`); ad-use rights are
  their own line at the same 20 per cent. Never cost times a number. Run
  `node skills/quality-reviewer/scripts/creator-price.mjs
  <price>`. Worked (invented): a Sharjah tea-shop creator at AED 1,200
  gives margin 240 and client price 1,440.
- [ ] No shoot can be ordered until a shooter is registered. When one
  is, its price is the shooter's lines + 20 per cent (4gc);
  `creator-price.mjs --shoot <lines...>`.
- [ ] The payout column says whether it shows the amount due on
  success or as it stands; payouts are pass-throughs, paid after
  posting and the check (4gb). Evidence: the column's heading.

Release
- [ ] The creator's raw file and the final file both stored; the
  version reviewed is named by hash.
- [ ] Release owner named; the check never says the piece is
  released.

A failed item is a fault with a code, a row and one change. A missing
permit or consent is a `stop`, not a hold.
