# Localisation: Arabic and English variants, not translations

## When to use

Use when one idea runs in Arabic and English, or for different Gulf
markets. Which language goes where is decided in
[bilingual posting](bilingual-posting.md); this file is how to make
the variants. The Arabic craft belongs to the arabic-editor and
copywriter packs; this agent briefs the variants and judges that they
differ where they should.

## Method

1. Brief the idea, not the sentence: the message, the feeling, the
   action. Give the copywriter one line for each language: "same
   promise, new words".
2. Decide per element what is localised:
   - Hook: rewritten, never calqued. Arabic hooks often open by
     addressing the viewer or with a short question [judgment].
   - Humour and idioms: replaced by an equivalent that lands, or cut.
   - Register: Modern Standard Arabic warmed, or Gulf phrasing where
     the brand's voice asks for it and the gulf-reader's attested-usage check
     (`../../gulf-reader/frameworks/attested-usage.md`) attests it.
   - Names, places and units: local (Dh, km, Gulf place names).
   - Visual references: faces, clothes, settings, food and gestures
     shown fit the audience of each variant; test the Arabic cover
     with a reader on a phone. [S20]
   - Calendar: Ramadan, Eid, National Day and school holidays differ
     from the English-speaking source market; see [UAE](../uae.md).
3. Two variants, one asset: if the video has a voice, record each
   language rather than only subtitling when the audience is
   language-first; subtitle the other.
4. Review: the gulf-reader's attested-usage check
   (`../../gulf-reader/frameworks/attested-usage.md`) runs on each variant for
   meaning, tone and typography, and `packages/arabic-check` renders the
   text and reads it back by OCR with a glyph-by-glyph shaping check; the
   three-reader panel (`packages/reader-panel`) must all pass, with at most
   two rewrites, then the piece is refused. Risky Arabic (legal, religious,
   royal, national, health) is avoided, not escalated. Where the checks
   have not run, mark the piece "Arabic not checked" and hold it; the app
   holds pieces carrying Arabic for the client's look. The client sees
   "checked by automated readers".
5. Record the variant pair under one calendar id in the `publishing-log`.

## Another country

A task for another country as a market (a branch, a launch, a
creator, its dates or dialect) is outside the agency's scope: say so
and pass it to the Account Manager. Do not plan it.

## Failure modes

- A literal translation of a joke or pun.
- English hashtags on an Arabic post.
- A western visual (a dress, a gesture, an alcohol prop) on the Arabic
  variant.
- Mixed numerals, mixed direction punctuation. [S20]
- The Arabic version posted a day after, with different offer terms.

## Worked mini-example

Sahaab's summer reel. English hook: "You wear SPF and still get
pigmentation." Arabic variant is not a calque: it opens by addressing
the viewer with a question about "the habit nobody talks about". The
English cover shows a bottle; the Arabic cover shows the doctor
speaking. Both are doctor-approved and posted the same day.
