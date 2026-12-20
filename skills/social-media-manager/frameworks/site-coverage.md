# Site coverage for an assessment

Verified: 2026-12-20

The one source for how an assessment reads the client's site. Other
files link here and do not restate it.

The host reads the client's site once, at intake, and gives the same
reading to every assessment: the pages its own map lists, by language
and kind, and a cheap read of each. Open it first with `site_survey`
(`coverage`, then `pages` by kind and language, then `reading` of each
page you judge from). Do not look again at a page the host holds; use
`site_look` only for what a reading cannot show: a picture, the phone
view.

State "read N of M pages" for each kind in `coverage`, with the host's
numbers; the host refuses numbers that are not its own. Judge from
every service page. Where the bound cut some, read the rest with
`site_look` and count them, or say in `notAssessed` which you did not
read. A signer returns an assessment that judged the site from fewer
than every service page.
