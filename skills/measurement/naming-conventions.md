# Naming conventions

Use when naming anything that will appear in a report: campaigns, ad
sets or ad groups, ads, creative files and emails. Names are the join
key between platforms, analytics and the client's sales data. One broken
convention costs hours of manual clean-up every month.

Verified: 2026-12-14 (platform name rules re-read).

## Map

- Lines 19-35: naming principles.
- Lines 36-57: campaign names.
- Lines 58-69: ad set names.
- Lines 70-83: ad names.
- Lines 84-103: creative file names.
- Lines 104-118: email and message names.
- Lines 119-132: what breaks reports.
- Lines 133-139: quality gate.

## Principles

1. Machine first, human second: lowercase, ASCII, no spaces. Fields are
   joined with underscores; words inside a field with hyphens
   [judgment].
2. Every field is chosen from a controlled list kept in the client's
   measurement plan (`measurement-plan` artifact). A new value is added to
   the list first, then used.
3. The name carries only what stays true for the life of the object.
   Anything that changes (budget, bid strategy, status) stays out.
4. The campaign name equals the `utm_campaign` value for that campaign
   (see [UTM convention](utm-convention.md)). One name, two places.
5. Names are short enough to read in a platform list. Aim for 60
   characters or fewer for campaign names [judgment].
6. Arabic text never appears in a name. Use the language code
   field (`ar`, `en`, `ur`, `hi`) so reports can split by language.

## Campaign name

Pattern: `<client>_<market>_<objective>_<channel>_<theme>_<yyyymm>`

- `client`: three to six letters from the client list: `sah`, `dal`,
  `rim`, `thw`.
- `market`: `uae`, `dxb`, `auh`, `aln`, `shj`.
- `objective`: `awr` awareness, `trf` traffic, `eng` engagement, `lgn`
  lead generation, `sal` sales, `app` app, `ret` retention.
- `channel`: `meta`, `goog`, `tt`, `li`, `yt`, `snap`, `x`, `wa`,
  `email`, `sms`, `seo`, `ooh`.
- `theme`: one to three hyphenated words: `laser-hair`, `ac-service`,
  `eid-gifting`.
- `yyyymm`: the month the campaign starts. An always-on campaign uses
  `always`.

Examples:
- `sah_dxb_lgn_meta_laser-hair_202701`
- `dal_auh_sal_goog_ac-service_always`
- `rim_uae_sal_meta_eid-gifting_202703`
- `thw_uae_lgn_li_vat-filing_202701`

## Ad set or ad group name

Pattern: `<audience>_<placement>_<language>_<geo>`

- `audience`: `broad`, `lal1`, `intr-coffee`, `rmk30`, `cust-list`,
  `kw-exact`, `kw-phrase`.
- `placement`: `auto`, `feed`, `reels`, `stories`, `search`, `pmax`.
- `language`: `en`, `ar`, `ur`, `hi`, `bi` (bilingual creative).
- `geo`: `dxb`, `auh`, `uae`.

Example: `rmk30_reels_ar_uae`.

## Ad name

Pattern: `<creative-id>_<format>_<hook>_<cta>_<version>`

- `creative-id`: matches the creative file name (below), so a spend
  report joins to the asset.
- `format`: `img`, `vid`, `car`, `ugc`, `rsa`, `story`.
- `hook`: one hyphenated word for the test variable: `price`,
  `proof`, `before`, `founder`.
- `cta`: `book`, `shop`, `learn`, `call`, `wa`.
- `version`: `v1`, `v2`.

Example: `c0142_vid_proof_book_v2`.

## Creative file name

Pattern: `<client>_<creative-id>_<format>_<ratio>_<language>_<version>`

- `format`: `img` image, `vid` video, `car` carousel, `doc` document
  (PDF or slide document), `ugc`, `story`. A carousel slide takes a
  two-digit suffix in the format field: `car01`, `car02`, one file per
  slide.
- `ratio`: `1x1`, `4x5`, `9x16`, `16x9`. A display banner has a pixel
  size and no ratio: put the size in the ratio field as width x height,
  `300x250`. A document has no ratio: use `a4` or `16x9` for a slide
  document.
- Examples: `rim_c0142_vid_9x16_ar_v2.mp4` (reel);
  `rim_c0150_car02_4x5_en_v1.png` (slide 2 of a carousel);
  `rim_c0151_img_300x250_en_v1.png` (display banner);
  `thw_c0310_doc_a4_en_v1.pdf` (document).
- The creative id is assigned once from a running number kept in the
  creative log; one id per concept, a new version number per edit,
  and a new id only for a new idea.

## Email and message names

Advice only: not a service we sell. The client runs these itself.

Pattern: `<client>_<type>_<name>_<position-or-date>_<language>`

- `type`: `camp` one-off campaign, `flow` automation, `trans`
  transactional.
- `position-or-date`: a flow email's position (`e2`) or a campaign
  send's date (`20270305`).
- Examples: `rim_flow_welcome_e2_ar` (welcome flow, email 2, Arabic);
  `rim_camp_eid-gift_20270305_en` (campaign send).
- One rule for tracking: `utm_campaign` = the first three fields
  (`rim_flow_welcome`, `rim_camp_eid-gift`); `utm_content` = the
  position or date, a hyphen and the link name (`e2-cta`,
  `20270305-hero`). Language and date stay out of `utm_campaign`.

## What breaks reports

- Free-text names typed by hand: `Eid Sale!`, `eid sale`, `eid-sale`
  become three campaigns in a pivot. Detect by listing distinct names
  and looking for near-duplicates.
- Renaming a live campaign mid-flight. Platforms keep the id but export
  the new name, splitting history. Clone and retire, or log the rename
  with the date in the change log.
- Reusing a name for a new campaign in a later year: add the month.
- Missing fields on old objects: back-fill names in the platform export
  with a mapping table, do not edit live objects to fix history.
- Names over a platform's length limit are truncated, losing the end
  fields. Keep the order of fields so the least important sit last.

## Quality gate

- Every live object parses against the pattern with a script: split on
  underscore, count fields, check each against its list.
- No two live campaigns share a name.
- The name in the platform equals the UTM value used in its links,
  except emails, which follow the email rule above.

## Platform rules that constrain a name, read 2026-12-14

- Google Ads: a campaign name must not hold a null character, a line
  feed or a carriage return [S14346]. Paste from a spreadsheet cell
  with a line break and the create call fails.
- GA4 default channel group, read today [S14347][S31400]: a manual
  campaign is Paid Search, Paid Social or Paid Video only when the
  source is on the platform's list of sites and the medium matches
  `^(.*cp.*|ppc|retargeting|paid.*)$`; Paid Shopping needs that
  medium and either a shopping-site source or a campaign name
  matching the "shop" or "shopping" regex; a campaign name
  containing "cross-network" is Cross-network. Full rules in
  [GA4 default channel group](ga4-default-channel-group.md). So the
  words in a name can move traffic between channels. Keep "shop" out
  of non-shopping names and "cross-network" out of everything except
  cross-network campaigns [S14347][judgment from the rule].
- Re-read 2026-12-14: Google's campaign reference repeats the rule
  and gives no length [S19508]; Meta's campaign reference lists the
  name as a string with no length stated [S19509]; TikTok's pages gave
  no readable limit [unverified]. Keep names under 100 characters and
  test an upload before a bulk build [judgment].

## Choosing

- One client, one channel: still the full campaign pattern; the
  quality gate counts its fields.
- Many markets or languages (UAE Arabic and English): use the
  language field of the ad set and file names, `ar` or `en`; the
  campaign pattern takes no extra field.
- Agency with 20 clients: client code first, so a sorted list groups.
- Campaigns that will be cloned each month: no month inside the ad
  name, only in the campaign name.

## Traps

- A name field copied from a brief with a line break [S14346].
- "Shop" in a lead-generation campaign name: Paid Shopping bucket
  [S14347].
- Free-text audience labels that differ by one letter: two rows in a
  report.
