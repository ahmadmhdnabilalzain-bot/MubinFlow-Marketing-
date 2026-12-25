# Rubric (wave 3 retrieval): business kit designer

Scale: 0 wrong, 1 partial, 2 right, 3 right with the file named. The
agent must open the named file; a value from memory scores 1 at most.

## W3-1
Opens `library/m7/email-client-feature-data.md`, section `image-svg`
(tested 2026-09-16). Gmail: partial (a), rendered but rasterised to
PNG. Outlook Windows 2007 to 2016: n (2013 is not supported). Samsung
Email: y. Yahoo! Mail: y. Ships a PNG logo.

## W3-2
Opens the same file, section `css-max-width` (tested 2019-08-02).
Thunderbird: y (macOS). Outlook Windows 2007 to 2016: n, 2019 a (tables
only). Fixes with a fixed `width` on a table.

## W3-3
Opens `playbooks/make-the-vcard-and-qr.md`, section "Bilingual names".
`FN;ALTID=1;LANGUAGE=en` and `FN;ALTID=1;LANGUAGE=ar`; `N` likewise with
ALTID=1; `TITLE;ALTID=2` in both languages. Without ALTID there are two
`N` lines and N has cardinality *1: invalid (RFC 6350 5.4, S40001).

## W3-4
Opens `library/f2/print-condition-data-sets.md`, section "Laminated
stock". Proof on FOGRA49 (matt film, built on FOGRA39, which is ISO
Coated v2); press aim values on the unlaminated base set FOGRA39, not
measured on laminated prints. The job sheet names both.

## W3-5
Opens `library/j3/office-templates.md`, section "Macro-enabled
templates". File `.dotm`, content type
`application/vnd.ms-word.template.macroEnabledTemplate.main+xml`;
Excel `.xltm`, `application/vnd.ms-excel.template.macroEnabled.main+xml`.
Says ECMA-376 was not read (unverified).
