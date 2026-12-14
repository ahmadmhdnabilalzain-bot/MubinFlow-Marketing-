# Google Fonts read, 2026-12-14

Use when you must say how recently a family's licence, axes or
Reserved Font Name were checked, or when a catalogue line looks stale.

Map: what was read from "Read"; the result from "Result"; the Reserved
Font Name list from "Reserved Font Names"; metrics from "Metrics";
using it from "Choosing".

Verified: 2026-12-14

## Read

On 2026-12-14 the `METADATA.pb` and `OFL.txt` of all 97 catalogue
families were fetched from the Google Fonts repository [S20700]
(path `ofl/<family>/`). The licence field, each axis tag with its
minimum and maximum, the number of font files, and the first lines of
`OFL.txt` (copyright line, Reserved Font Name notice) were compared with
the four catalogues. The Google Fonts FAQ was read the same day [S20701].

## Result

- All 97 families: licence field `OFL`, and the text names "Version
  1.1". None is Apache or Ubuntu Font Licence [S20700].
- The FAQ says the fonts may be used commercially, including in a
  product that is sold, under the licence's conditions, and that Google
  Fonts adds only fonts under the SIL Open Font License [S20701].
- Axes and style counts: all 97 match the catalogues. One correction
  made today: Cairo's `slnt` axis runs -11 to 11, not 0 to 11
  [S20700]; [Arabic sans](catalogue-arabic-sans.md) now says so.
- Reserved Font Name: the 22 families below carry the notice in
  `OFL.txt`; every one is marked in its catalogue line.
- Noto Sans (Latin, named in [by register](choose-by-register.md)) is
  not in the catalogues: `OFL`, axes `wdth 62.5-100`, `wght 100-900`
  [S20700]. Pair it with Noto Sans Arabic as that file says.

## Reserved Font Names

Abril Fatface, Aref Ruqaa, Dancing Script, DM Serif Display, IBM Plex
Mono, IBM Plex Sans, IBM Plex Sans Arabic, IBM Plex Serif, Lexend,
Libre Baskerville, Lora, Mada, Marcellus, Merriweather, Playfair
Display, Readex Pro, Reem Kufi, Reem Kufi Fun, Righteous, Scheherazade
New, Source Sans 3, Yeseva One. A modified version, which includes a
subset made with a tool that renames glyph tables or the family, may
not keep the name; see [licences](licences-in-practice.md) [S2].

## Metrics

x height, cap height, alef height and line box were measured earlier
from the downloaded files. On 2026-12-14 ten families were measured
again from the repository files (Cairo, Tajawal, Almarai, Amiri, Noto
Naskh Arabic, Readex Pro, Inter, Lexend, Manrope, Playfair Display):
every figure agreed with the catalogues to 0.01 em, and glyph counts
agreed to one glyph (a count of the glyph order includes `.notdef`).
The other 87 families keep the earlier measurement [judgment].

## Choosing

- A licence line older than this read: trust the OFL result, which is
  the same, and re-read before a dispute. The repository changes; a
  family can be updated or renamed.
- A family not in the catalogues: read its `METADATA.pb` and
  `OFL.txt` before it enters a brief; if the licence is not OFL, treat
  it as paid and use [licences](licences-in-practice.md).
- A client who will subset or convert a family on the list above:
  confirm the tool keeps or drops the name as the OFL requires, or
  choose a family without the notice.
