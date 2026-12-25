# UTM convention

Verified: 2026-12-14 (Meta, TikTok, the client's mail tool macros and settings
read).

Use when tagging any link, when auditing tracking, or when traffic shows
as direct, unassigned or split across spellings. The campaign value
comes from [naming conventions](naming-conventions.md).

## Map

- Lines 19-38: what the parameters mean.
- Lines 39-61: agency rules.
- Lines 62-130: the allowed values.
- Lines 131-196: examples.
- Lines 197-244: platform tagging mechanics.
- Lines 245-266: what breaks reports.
- Lines 267-274: quality gate.

## What the parameters mean

From the analytics documentation [S38]:
- `utm_source`: where the traffic comes from (the referrer).
- `utm_medium`: the marketing medium (cpc, email and so on).
- `utm_campaign`: the campaign name, product or promotion.
- `utm_term`: the paid keyword.
- `utm_content`: tells apart creatives or links in the same campaign.
- `utm_id`: the campaign id. `utm_source_platform`: the platform that
  sent the traffic. Adding both reduces `(not set)` values [S38].
- `utm_creative_format` and `utm_marketing_tactic` exist but are not
  currently reported [S38]; do not use them.
- Source, medium and campaign are the minimum set [S38].

Values are case sensitive: `google` and `Google` are two sources, and
lowercase is the advice [S38]. This single fact causes most split
reports.
Row-splitting, the import join and the fix: [UTM case rules](
utm-case-normalisation.md).

## Agency rules

1. Lowercase everything; letters, digits, hyphens and underscores
   only. Underscores are field separators in `utm_campaign` and
   `utm_content` values (for example `rim_uae_sal_meta_eid-gifting_202703`);
   hyphens join words inside a field. No spaces, no Arabic or other
   non-ASCII text, no percent-encoding [judgment].
2. Every paid or owned link that the platform does not tag itself gets
   all of source, medium, campaign; paid links also get content, and
   search links get term.
3. Values come from the controlled lists below. Add to the list in the
   measurement plan first.
4. Never put personal data (name, email, phone, order number) in a
   URL parameter. It is stored in analytics and sent to third parties
   [judgment; see [consent and privacy](consent-and-privacy.md)].
5. Do not tag internal links on your own site: a tagged internal click
   starts a new session and overwrites the true source [judgment:
   practitioner rule; no Google page confirmed].
6. Do not tag links from organic search, and let Google Ads
   auto-tagging run alongside UTMs rather than replacing it (below).
7. Test every new link type by clicking it and checking that the session
   appears in the realtime report with the right source and medium.

## Controlled values

`utm_source` (the platform or sender, lowercase, one word):
`google`, `bing`, `facebook`, `instagram`, `tiktok`, `linkedin`,
`youtube`, `snapchat`, `x`, `klaviyo` (or the ESP name), `whatsapp`,
`sms`, `newsletter`, `qr`, `gbp` (Google Business Profile),
`partner-<name>`. Use the site's own name for Meta traffic (`facebook`
or `instagram`): Google's page names Facebook as a social site; whether
`meta` is on its list of social sites was not confirmed, so do not use
it [unverified].

`utm_medium` (the type of channel), checked on 2026-12-06 against the
analytics default channel group rules, which are not case sensitive
[S66]:
- `cpc` paid search and shopping clicks: Paid Search needs a search
  site as source and a medium matching `cp`, `ppc`, `retargeting` or
  starting `paid` [S66].
- `paid-social`: Paid Social needs a social site as source and a
  medium matching the same pattern; `paid-social` starts with `paid`,
  so it groups; `paid_social` also groups [S66]. Keep the hyphen.
- `paid-video` for paid video: a source on the video-site list (YouTube,
  TikTok) with a paid-pattern medium is Paid Video [S66]. Do not use the
  bare medium `video`: any medium containing "video" is Organic Video
  [S66].
- `display` (also `banner`, `cpm`) is Display [S66].
- `email` is Email; `sms` is SMS; `affiliate` is Affiliates;
  `referral` is Referral; `organic` is Organic Search [S66].
- `social` for unpaid posts and link-in-bio: Organic Social takes a
  social-site source or one of the media `social`, `social-network`,
  `social-media`, `sm` [S66]. The medium `organic-social` is not on
  that list, so do not use it; with a social source such as
  `instagram` it would group only through the source.
- No rule matches `whatsapp`, `qr`, `offline`, `gbp`, `listing` or
  `influencer`: such sessions show as Unassigned [S66]. Create a custom
  channel group that maps them (the default group cannot be edited
  [S66]), for example Messaging, Offline and Listings.

After tagging any new medium, check in the realtime report that the
session lands in the intended channel.

**Traffic from AI assistants.** Opened on 2026-12-06, Google's default
channel group has an AI Assistant channel: the medium is exactly
`ai-assistant`, or the visit's referrer matches Google's own list of
assistants (named there: ChatGPT, Gemini, Deepseek, Copilot, Grok); it
excludes Google's AI Overviews and AI Mode, which count as Organic
Search [S66]. So the default group does cover assistants whose referrer
is on that list, and the list is Google's to change. A visit with no
referrer and no tag falls into Direct [S87]. For assistants not on the
list, for stricter reporting, or to keep the history stable if the
default changes, create a custom channel group with a rule on the
source values you see in the realtime and source reports. Known source
values: `chatgpt.com` is reported by trade press as set by one
assistant itself; treat it as reported, not confirmed, and check your
own source report before building a rule on it [unverified]. Never tag
your own links with these values. Tag paid ChatGPT visits apart from
organic AI referrals, as in ai-search paid-in-answers.md.

`utm_campaign`: the campaign name from the naming convention, for
example `rim_uae_sal_meta_eid-gifting_202703`.

`utm_content`: the ad or link name: `c0142_vid_proof_book_v2`; for email,
the position (`hero`, `footer`, `e2-cta`); for a button on a poster,
`poster-door`.

`utm_term`: the keyword, search campaigns only, and only if auto-tagging
is not already supplying it.

`utm_id`: the platform campaign id when it is known.

## Examples (fictional clients)

Meta ad for Rimal Roastery, Ramadan gifting:
```
https://rimalroastery.example/collections/gifts
?utm_source=facebook
&utm_medium=paid-social
&utm_campaign=rim_uae_sal_meta_eid-gifting_202703
&utm_content=c0142_vid_proof_shop_v2
```

the client's mail tool welcome flow, second email (the client's own; we sell no
email campaigns):
```
https://rimalroastery.example/products/house-blend
?utm_source=klaviyo
&utm_medium=email
&utm_campaign=rim_flow_welcome
&utm_content=e2-cta
```

LinkedIn lead ad landing page for Tharwa Advisory:
```
https://tharwaadvisory.example/vat-registration
?utm_source=linkedin
&utm_medium=paid-social
&utm_campaign=thw_uae_lgn_li_vat-filing_202701
&utm_content=c0310_img_proof_book_v1
```

Google Search for Daleel Home Care (auto-tagging on plus UTMs in the
tracking template):
```
https://daleelhome.example/ac-repair
?utm_source=google
&utm_medium=cpc
&utm_campaign=dal_auh_sal_goog_ac-service_always
&utm_term=ac-repair-abu-dhabi
```

QR code on a vehicle wrap (use a redirect URL that you control so the
destination can change without reprinting):
```
https://daleelhome.example/go/van
?utm_source=qr&utm_medium=qr
&utm_campaign=dal_auh_awr_ooh_van-wrap_always
```

WhatsApp broadcast for Sahaab Skin Clinic (the client's own, to an
opted-in list; we run no bulk sends):
```
https://sahaab.example/book
?utm_source=whatsapp&utm_medium=whatsapp
&utm_campaign=sah_dxb_ret_wa_review-request_202701
```

Instagram bio link:
```
https://sahaab.example/book
?utm_source=instagram&utm_medium=social
&utm_campaign=sah_dxb_eng_meta_always-on_always
```

TikTok and YouTube ads: source `tiktok` or `youtube`, medium
`paid-video`, which groups as Paid Video [S66]. Paid TikTok ads
therefore do not appear under Paid Social in the default groups.

## Platform tagging mechanics

- **Google Ads**: auto-tagging adds a click id (gclid) to the landing
  URL [S39]. In GA4, auto-tagged values win for source, medium and
  related fields; manual `utm_content` and `utm_term` still fill their
  own dimensions [S65]. Exception: if the gclid cannot be used and any
  UTM is present, all values come from the UTMs, and missing ones show
  as `(not set)` [S65]. So keep full UTMs on every Google link too.
- **Meta**: use the ad's URL-parameters field. Read 2026-12-14
  [S16509]: the dynamic parameters are `{{ad.id}}`, `{{adset.id}}`,
  `{{campaign.id}}`, `{{ad.name}}`, `{{adset.name}}`,
  `{{campaign.name}}`, `{{placement}}`, `{{site_source_name}}` and
  `{{media_type}}` (Advantage+ catalog ads only). Name macros return
  the name at first publish: later renames do not change them, and
  changing the parameter text after publishing can send the ad set
  back into the learning phase. Not supported on Instagram collection
  format. Meta adds source, medium (paid) and ad, ad set and campaign
  ids on its own in some cases, so check what lands before adding
  your own [S16509]. Test each macro in the preview URL.
- **TikTok**: macros read 2026-12-14 [S16510]: `__CAMPAIGN_NAME__`,
  `__CAMPAIGN_ID__`, `__AID_NAME__` and `__AID__` (ad group),
  `__CID_NAME__` and `__CID__` (creative), `__PLACEMENT__`, and for
  upgraded Smart+ campaigns `__ADID_V2_NAME__` and `__ADID_V2__`.
  An option adds `utm_source` and `utm_medium` automatically; turn it
  on, then check nothing doubles [S16510].
- **the client's mail tool**, read 2026-12-14 [S19510]: set under Settings,
  Other,
  UTM tracking. `utm_source` and `utm_medium` are required once
  tracking is on; `utm_campaign`, `utm_id` and `utm_term` are
  optional, plus up to five fully custom parameters. Since 2 June
  2025 the default `utm_medium` is "Message type", which gives
  `email`, `sms`, `whatsapp` or `push` per link; accounts that saved
  their settings earlier keep the old campaign and flow values, so
  check yours. "Automatically add UTM parameters" is not
  retroactive. Links with click tracking off get no UTMs. When a
  list or segment value is used and a person sits in several
  selected audiences, only the one chosen first in the campaign
  wizard is written. "Track links separately in each variation" adds
  a, b, c letters (email only); to report them in GA4, send the value
  as an event parameter and register an event-scoped custom
  dimension first [S19510].
- **Other email and messaging tools**: many add UTMs automatically;
  check what yours adds so that nothing is overwritten or doubled.
  Mailchimp's help pages for this returned "page not found" on
  2026-12-14, so its settings are [unverified]. Read the tool's own
  page before relying on it.
- **Link shorteners and bio tools**: some drop parameters or add their
  own redirect. Click the live link, never trust the builder preview.

## What breaks reports and how to detect it

- **Mixed case** (`Facebook`, `facebook`, `FB`): sources split. Detect:
  list distinct source and medium values; any pair that differs only
  by case or spelling.
- **Missing medium**: traffic falls into Unassigned or (not set) [S88].
  Detect: filter sessions where medium is (not set).
- **Stripped parameters** by redirects, shorteners, in-app browsers and
  tracking-protection features: sessions fall to Direct [S87].
  Detect: a rise in direct and a fall in tagged campaigns on the
  same day a link or redirect changed.
- **Tagging internal links** (see rule 5): self-referral and lost
  attribution.
- **Reusing a campaign name** across years or products: merged rows.
  The month suffix prevents it.
- **UTM on a destination that rejects unknown parameters**: the page
  errors. Click the link once before launch; Google notes some sites
  reject unrecognised parameters [S39].
- **Dark social**: shares in private messages carry no source; WhatsApp
  shares of a clean link appear as Direct. Add a tagged "share" button
  for key pages [judgment].

## Quality gate

- Every live link parses: three minimum parameters, all lowercase,
  values on the lists.
- The campaign value equals the platform campaign name.
- A sample of 20 live links per channel is clicked and verified each
  quarter ([data-quality checklist](data-quality-checklist.md), item 8).

## Choosing

- Platform with a macro list (Meta, TikTok): put macros in the
  platform's own parameter field, so a renamed campaign cannot break
  the link; keep `utm_campaign` from the naming convention where the
  name must stay stable, because name macros freeze at first publish
  [S16509].
- Google Ads: keep auto-tagging on and still add full UTMs [S65].
- Email and bio-link tools: tag by hand and click the live link.
- Many ads, one landing page: use `utm_content` for the creative, not
  a new campaign value.

## Traps

- Editing Meta URL parameters on a live ad set to fix a typo: it can
  restart learning [S16509]. Fix in a new ad.
- Trusting a renamed Meta campaign to rename the report row: the macro
  still returns the first name [S16509].
- Turning on TikTok's automatic UTMs and also typing your own: check
  the final URL for doubles [S16510].
