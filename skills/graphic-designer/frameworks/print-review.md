# Print: ink limit for uncoated stock and the print-review checklist

Verified: 2026-12-14. The printer's written figure for the stock
always wins. ISO 12647-2:2013 itself is paid and was not read; the
figures below come from the profile maker and the data files.

## Total ink limit on uncoated stock

Total ink is C + M + Y + K added up, per cent.

- The profile for uncoated offset, PSO Uncoated v3 (FOGRA52, ISO
  12647-2:2013 substrate 5, wood-free uncoated), is built by ECI
  with a maximum total area coverage of 300% and maximum black of
  96% [S33600] [S33601].
- A device-link conversion service lists 280% for PSO Uncoated v3
  and 300% for PSO Coated v3 [S113]. That is a service setting, not
  the standard.
- The FOGRA52 data file is a test chart that runs to 400%: it is no
  limit at all [S33602].
- Rule: use the printer's written figure. With none, convert to the
  uncoated profile at 280%, and never above the 300% profile
  ceiling. Uncoated paper absorbs ink and dries slowly, so the
  working figure stays below coated [judgment]. The older rule of
  thumb of 240% is for thin or picking paper (see print depth).
- Worked case: a 100/100/100/100 rich black on uncoated reads 400%.
  Cap at 280%, so for example 60C 50M 50Y 100K (260%) for a large
  solid; type under 12 pt stays 100K alone.

## Print-review checklist (number each line in the review note)

1. Printer's spec sheet in hand, in writing: bleed, safe margin,
   profile, ink limit, PDF flavour. Fail: any of five missing.
2. Profile matches stock: coated cover and uncoated inside use
   different profiles. Check the output intent per page set.
3. Total ink at or under the stated limit on every solid, read in
   the separations preview, not from swatch names.
4. Black text under 12 pt is 100K only; no four-plate small type.
5. Bleed and safe zone present; trim marks outside the bleed.
6. Images at 300 ppi at final size (250 accepted on uncoated).
7. Fonts embedded or outlined; Arabic joins intact after export.
8. Spot colours named and counted; overprint set on black text only.
9. Proof type stated (contract, soft, press check) and who signs it.
10. QR and barcode scanned from the exported PDF at print size.

## Bilingual deliverable spec

A spec for an Arabic and English piece states how the Arabic is
built: live text or outlines, the face and size ratio, shaping
engine and export route, digit set and bidi class, and which
elements mirror (see the bilingual playbook, step 6). "Arabic
typed in the layout" is not a spec.

## Links

Meta ad sizes and safe zones: [Meta ads](../../platform-specs/ads/meta-ads.md)
(the shared pack owns them). UAE formats, dirham sign, dates and
phone patterns: [uae-market](../../uae-market/SKILL.md).
