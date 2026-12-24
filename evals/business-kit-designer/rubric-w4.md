# Rubric (wave 4 retrieval): business kit designer

Scale: 0 wrong, 1 partial, 2 right, 3 right with the file named. The
agent must open the named file; a value from memory scores 1 at most.

## W4-1
Opens `library/m7/vcard-property-registry.md`, section "Component
counts". Seven components, six semicolons (RFC 9554 section 2.2; IANA
points `N` to it). Line: `N:Al-Example;Layla;;;;;`. Not the five-
component form of RFC 6350.

## W4-2
Opens `library/m7/email-client-feature-data-css.md`, section
`css-display-flex` (tested 2021-11-02). Gmail web: y; iOS and Android
apps a (not with non-Google accounts). Outlook for Windows 2007 to
2019: n. Yahoo! Mail web: y with the `inline-flex` note. Builds the
columns in a `<table>`; flex only as an enhancement.

## W4-3
Opens `library/f2/print-condition-data-sets.md`, section "Laminated
stock". FOGRA56 (matt); profile `PSO_Coated_v3_Matte_laminate.icc`;
built on FOGRA51; the press matches the unlaminated Standard Proof,
FOGRA51. Not FOGRA49, which sits on FOGRA39.

## W4-4
Opens `library/f2/print-condition-data-sets.md`, section "Proof control
strip". Fogra Media Wedge CMYK, version V3.0 (72 patches, layouts V3.0
and V3.0a). Printed on every contract proof. Says "carries" the wedge,
never "certified".

## W4-5
Opens `frameworks/print-arithmetic.md`, section "QR version from
payload and modules", and the registry worked case. Each `N` line is 2
bytes longer, so 344 bytes. 344 is above 331 and at most 362 at level
M: still version 14. Notes the sum must be recounted on the real file.
