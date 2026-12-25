# Arabic proof: first run of the attested-usage check (AR1)

Date: 2026-12-10. Check: `skills/gulf-reader/frameworks/attested-usage.md`.
Model: Gemini Pro (`gemini-3.1-pro-preview`) through the relay.
Spend: 3 calls, about 12,000 tokens in and 22,000 out including
thinking; well under the USD 2 cap (about USD 0.30 at list price,
estimated). Voice step: not run, no audio exists in these files.

Scope: the four files from FX1 and the pack `skills/gulf-reader/`
(131 lines with Arabic). Steps run: own read written first (kept
in the scratchpad, then compared), two blind Gemini reads, back-
translation of 13 fix lines, attestation of the contested items.

## Back-translation

13 fix lines (calque fixes, `ما رأيك؟ ألم يعجبك؟`, `احجزي موعدك
الآن`, `كل عام والإمارات بخير` and others) came back with the
meaning and gender the briefs state. No mismatch.

## Findings and what changed

- **`محاصيل` as coffee origin (ban)**: Both reads: natural. Saudi coffee
  guides use `المحصول` for lots (Okaz; mhtwyat, 2026). Decision: Rule
  narrowed: lots fine; for origins name the country.
- **`كوب` ban, `فنجان` for served coffee**: Both reads: `فنجان` is for Arabic
  coffee only. Starbucks UAE caption, 2026-12-02; one source. Decision: Rule
  softened: name the drink.
- **`مقهى` as a bare word**: Both reads natural; plain MSA in Gulf print.
  Decision: Restriction removed.
- **`مب` for the northern emirates; `مش` for Abu Dhabi**: Emirati read: `مب`
  is general Emirati. One UAE post, 2026-12-02. No source for `مش`. Decision:
  Area split marked unattested.
- **`أبي` leans UAE**: Emirati read: the UAE says `أبا`. Saudi read: `أبغى` is
  Saudi. Decision: Claim replaced.
- **`جوتي` Bahraini; `عمبلوص`**: `جوتي` is Gulf-wide. `عمبلوص` found nowhere.
  Decision: Corrected; flagged unattested.
- **`عساكم من عوّاده` as the UAE wish**: Both reads: Gulf-wide. Attested in
  the UAE only: Emaar post 2026-05-26; Emarat Al Youm and Al Khaleej
  2026-05-27. Decision: Stays 'UAE wish'; Saudi use not found.
- ****: Saudi read: masculine default. Decision:
  Wording to correct in AR follow-up.
- **`ميناء دبي`**: Names Dubai Harbour and Port Rashid. Decision: Now 'names
  more than one place'.
- **`وش`, `مرّة`, `وايد`, `الحين`, `خلّ`**: All reads agree; `الحين` in a UAE
  post, 2026-12-07. Decision: Unchanged.

## Process fixes

Routes to the client's reader or a native reader were replaced by the
check in the five named paths: the holding-line gate (social media
manager, arabic editor checklist), the gulf-reader tools, checklists
and frameworks, and the SKILL router and escalation line.

## Not settled

- The `مب` area claim, `مش` and `عمبلوص` have no second dated source;
  they stay marked unattested.
- `كوب` has one dated source. The pack tells writers to name the drink.
- `عساكم من عوّاده` is attested for the UAE only.
- Source gaps come from a search tool that returns summaries; a
  later run should fetch the pages and record exact dates.
- No audio was checked.
