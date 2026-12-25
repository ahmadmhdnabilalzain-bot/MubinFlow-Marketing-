ROLE: WORKER

# Pool fixes: the rulings every fix unit applies

Lead, 2026-12-20. Shared by every fix unit: each unit's own brief
names its branch and its report to the lead.

Every pack, standard and agent file says what the owner's rules say.
Where a file disagrees, change the file. These rulings settle how. Each
unit owns a file set named in its brief and edits nothing outside it.

## R0 Order of authority

1. The owner's LEDGER entry wins over any pack or standard text.
2. Between two LEDGER entries, the later one wins. For bans and
   never-lists (4sd-4sh, 4ta, 4tb) where two owner rules overlap,
   the stricter one wins.
3. A pack cites the entry it follows. A wrong citation is fixed.

## R1 Revisions and approval

- Websites: two revision rounds (4qr). Silence never approves a
  website (4rm). Seven days after the last round with no approval,
  the client is asked by email what exactly is wrong (4rm).
- Social pieces: one free change per piece (4ry). The preview link
  is emailed at once; 48 hours of silence approves (4ry).
- Logo: two revision rounds (4qr). A swap to another route counts
  as one of them.
- Every service: correcting the client's own facts (phone, address,
  staff, prices, hours) is free and never a round (4rl). Reminders
  go every 24 hours; 30 days of silence after payment closes the
  order, with no refund (4rg, 4no).

## R2 Prices

Pricing is parked (4qq, 4qy). Remove every AED figure, fee, quote,
"price sheet", "project manager quotes", x5 or x20 and worked fee
case from packs and standards. We charge no VAT (4ru). Code files
holding prices (org/prices.json, org/logo-package.json) are not
edited by fix units.

## R3 Models and pictures

- Pictures: Nano Banana 3 only, through fal (4ud, 4pc, 4qi).
- Video makers: Muse Video 2.0 and Happy Wan only (4pa); held now.
- Watching video: a Gemini Flash note plus code-measured figures.
  No Claude call receives frames (4or, 4ox), except a cropped Arabic
  caption still.
- No stock or free-library photographs anywhere (4sg).
- No image model draws a logo, letters or Arabic, not even as
  sketch input (4r, 4k, 4qg). No Arabic in any image prompt. Arabic
  lettering is laid by the renderer and composited.
- Remove teaching of other generators: Higgsfield, Kling, Seedance,
  Runway, FLUX, SD, Midjourney, Firefly, Hunyuan, LTX, Grok, Soul.
  Remove model choice playbooks that offer them.
- Gemini is used only for pictures, films and video notes. Every
  seat is Claude (4nb).

## R4 Arabic

- Formal Arabic (MSA) by default. A dialect is used only when the
  client asks for it (4rh). "White dialect" and "light Khaleeji by
  voice" defaults go.
- The second check of Arabic is Claude Opus, with no human and no
  Gemini (4mn). Arabic passes the Arabic gate before it is served
  (4me).
- Remove "[4cx pending]", "[AU pending]", "a native reader settles
  them" and "three-reader panel". Write instead: "Arabic goes
  through the Arabic gate (4me)."
- A brand written in Latin letters stays in Latin letters in Arabic
  copy, never transliterated (4pu). An Arabic lockup is made only
  for a brand that has an Arabic name.
- Arabic is never tracked or letter-spaced. Line height is 1.6, and
  size 16 px or larger on screen.

## R5 People and approvals

No person is in the loop and nothing goes to the owner for a
release. The senior agent for the matter on the org chart approves
(4qp, 4rd). "Ask the lead and stop", "five people from the
audience", "commission a calligrapher" and "a person releases the
site" go. A threat to leave goes to the senior agent of that
service (4rd).

## R6 UAE only

No other country's law, calendar, regulator, market, dialect,
award or standard (4fq). Remove GCC, MENA, Saudi, Qatar, Bahrain,
Cairo, the UK, the EU, GOV.UK, the MENA Effie and IPA UK as
yardsticks or targets. UAE residents of every nationality remain
audiences. Use +971, AED and a Monday week start, never USD.

## R7 Words

- For our own work, say "smart", never "AI" (4kl). "AI" is allowed
  only on a product page that states AI integration (4to), and when
  naming the search engines' AI answers (4ip).
- MubinFlow, "all-in-one", never "only CRM or ERP" (4tm).
- Product names are written "MubinFlow - <Product>" (4sv). Only
  Marketing is live (4sx).

## R8 Services

- The six services (4rw). Another service's request gets a link to
  that service's own chat (4rk).
- UGC, photo and video are held (4so).
- The agency does not post: social is a content package in a zip
  (4gl).
- No monthly plans: work is per order and per package (4nr).
- No templates, theme packs or ready-made sector sites (4tj).
- A website concept pick has a 5-minute change window, then it is
  locked (4rn). Social has no concept pick.

## R9 Quality

- Pass mark 90 of 100 for every judged piece (4uc). "Fine or good"
  is returned (4tq).
- Every piece is at or above every named reference, one point
  above on aesthetics, usability and originality (4mw, 4nt).
- Never re-skin a reference (4mt).
- Idea and craft come first; compliance checks after (4qo).
- The picture shows the business named in its copy (4og).
- The rubric number lives only in org/cd-rubric.json (the FIX-STD
  unit). Packs do not restate it; they link review-bar.md.

## R10 Duplicates (4tx)

One rule, one source. Other files link to it ("see <path>") and do
not restate it. A copy that must sit in several files is generated
from the source, with a header naming it, and a drift test.

## R11 Public repository

Edit the rule text only. Write no review notes, audit lists or
descriptions of weaknesses into pushed files. Commit messages state
the rule applied, not the fault found.

## Done for every unit

1. Every finding in the unit's area is resolved by these rulings.
   Anything they do not settle goes to the lead by message, not
   into a file.
2. A test file `tools/pool-fix-<unit>.test.mjs` fails if a removed
   stale phrase comes back. It holds a planted copy that must fail.
   It covers the unit's own files only.
3. `node tools/validate-pack.mjs skills/<pack>` passes for each pack
   touched. `node tools/check-lines.mjs` and `npm run org` pass. Any
   generator the unit's files feed is re-run (`npm run gen:check`
   is clean).
4. Live run (4kg): one draft through the real seat on a realistic
   UAE case of the unit's service. The review hold stays on (4ts),
   so it stops at "review held". Cap USD 0.50. Read the draft and
   check that it follows the changed rules. File it at
   `docs/verification/pool-fix-<unit>.txt`.
5. Report to the lead with the sha, files, the checks with counts,
   the run file, and what was left for the lead.
