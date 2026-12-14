ROLE: WORKER

# Unit FU: exam 2 fix-wave follow-ups

Branch: `claude/fix-e2-fu`. Base: `claude/adoring-franklin-htqrwx`.
Time limit: 120 minutes. Report to the lead session with send_message,
as rule 11 of "Rules for every unit" in `docs/briefs/u-fix-e2.md` says.

## Goal

Close the small gaps the fix wave left. Each item names its files. Do
the items in order; if one cannot be done, say why in the report and go
on to the next.

## Rules

Read "Rules for every unit" in `docs/briefs/u-fix-e2.md` first and
follow all of it. New sources take the range S36600 to S36699. You may
edit only the files named below and the `sources.md` of a pack you
touch.

## Items

1. **Dirham sign in the Arabic editor.** In
   `skills/arabic-editor/` find the numerals, dates and currency file.
   Name `uae-market` pack file `dirham-sign.md` in plain text (role and
   shared packs link only at SKILL.md roots; follow validate-pack).
   Make its numeric date rule agree with `skills/uae-market/`; if they
   disagree, the uae-market rule wins, unless it cites no source.
2. **TikTok paid-partnership disclosure.** In
   `skills/film-producer/`, add the TikTok branded-content
   disclosure (the content disclosure setting and its paid-partnership
   label) next to the existing Meta and YouTube disclosure lines. Open
   TikTok's own help page today and cite it.
3. **Stale example output.** In
   `skills/client-onboarding/examples/g1-setup-zaitoon-bakery.md`
   around line 28, the DMARC line still shows old `pct=25` output.
   Run the checker script the example uses on the same input and paste
   its current output. If the script no longer prints a pct line,
   remove it and say why in one sentence.
4. **Photosensitivity pointer.** In `skills/quality-reviewer/`, where
   flashing or video checks are listed, name the colourist pack file
   `frameworks/photosensitivity-flash-tests.md` in plain text.
5. **Loudness pointer.** In
   `skills/creative-director/frameworks/short-form-loudness.md`, name
   sound-designer's `broadcast-loudness-documents.md` in plain text as
   the full source of broadcast levels.
6. **Compositor evals.** Add `evals/compositor/f-exr-questions.md`
   with 8 questions and expected answers on OpenEXR compression choice,
   colour header fields and ACES gamut compression, each pointing to
   the compositor file that answers it. Use only what those files say.
7. **Compliance evals.** Add `evals/compliance/f5-questions.md` with
   10 questions on SMS sender IDs and hours, performers' and recording
   rights, trade mark opposition, minors, content provenance labels and
   bank-client outsourcing, each pointing to its compliance file.
8. **Change watch.** In the compliance pack's change-watch file, add
   the dated items the compliance files carry: the 1 June 2026 change
   to the age of capacity, the 14 Sep 2026 operational-risk circular
   and the under-15 social media resolution. Copy dates and their
   [unverified] tags exactly as the compliance files hold them.
9. **Pricing of statutory fees.** The lead rules: permits, licences
   and other government fees are priced at the issuer's published
   figure; printing and other bought-in services use the three-source
   rule. Make `field-work-card` and `pass-through-lines` in
   `skills/costing-analyst/` say this the same way, with one worked
   line each.
10. **Funnel definitions.** `skills/marketing-strategist/` file
    `funnel-conversion-diagnosis.md` and `skills/marketing-analyst/`
    file `frameworks/cohort-ltv-funnel.md` describe open and closed
    funnels. Make them agree with the cro-specialist funnel-analysis
    playbook, and name that playbook in plain text.
11. **Craft map.** Add the six new business-kit-designer library files
    (library/m7 vCard registry, email client support tables, Office
    cloud fonts, Word direction elements, Ghostscript PDF/X switches;
    library/f2 print condition data sets) to
    `docs/assessment/craft-map/business-kit-designer.md`.
12. **Pin-rule source.** The RSA pin rule now reads "headline 1 or
    description 1; headline 2 is Search only". Google's RSA help page
    behind S30220 in `skills/platform-specs/sources.md` states it. Open
    that page today, add it as a new row in your S36600 range to
    `skills/copywriter/sources.md` and `skills/ppc-specialist/
    sources.md`, and tag the pin lines in those packs with it.

## Done when

Every item is done or reported as not doable with the reason; the
checks in rule 8 of the shared rules pass; the branch is pushed.
