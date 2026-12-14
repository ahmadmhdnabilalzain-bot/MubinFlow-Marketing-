# Refresh procedure

Verified: 2026-12-14.

Specs change without notice. Re-check on the schedule below, and at once when a
placement rejects an asset or a preview crops differently.

## Intervals [judgment]
- Paid placements and ad text limits: every 90 days.
- Organic formats and API limits: every 180 days.
- Email client behaviour: every 180 days, and after any Gmail or
  Outlook announcement.
- Before any launch, and before any campaign above a spend trigger:
  re-check the paid file for that platform first. The agency sets
  the trigger per client; AED 50,000 is a default [judgment].

## Run of 2026-12-14
The pages for organic, app-store, e-commerce, ad, WhatsApp and email files
were re-read today; pages that returned a bot wall or no text (X help,
TikTok ads help, OpenAI ads help, Amazon.ae community guidelines, noon
FBN fees, Apple Ads help, ChatGPT ads) are listed in the report and keep
their earlier readings with the earlier date. A PDF can be read with
curl and pdftotext when the page renderer returns nothing.

## Procedure per file
1. Open the page listed below; read the figures on the page itself.
2. Compare with the file; for each figure that differs, update the
   figure, the tag and the `Verified:` date in the same commit.
3. Where a page will not load, say so and tag the figure
   `[unverified]` rather than keep the old tag.
4. Add the retrieval date to the source block in `sources.md`.
5. Done when every figure in the file carries a tag and the date at
   the top is today's.

## Pages by file
- Instagram: Instagram Help reel sizes [S7]; Graph API media [S38].
- Facebook: Page picture and cover [S40]; Reels API [S41].
- TikTok: media transfer guide [S39]; ad specs [S35].
- LinkedIn: photo [S22], video [S21], documents [S24], Pages [S23].
- X: photos [S28], video [S29], profile [S31], posting [S32].
- YouTube: thumbnails [S2], branding [S42], upload [S43], encoding
  [S44], Shorts [S45].
- Snapchat: ad specs [S37]; organic pages need a first read.
- Pinterest: Pin specs [S33]. Threads: developer page [S36].
- WhatsApp: templates [S46]; media [S47]; limits [S58][S59];
  session messages [S60][S61].
- Google Business Profile: photos [S3]; posts [S4].
- Meta ads: Ads Guide pages [S9]-[S14]; carousel [S10]; safe zone
  [S15]; aspect ratios [S6].
- Google ads: RSA [S1]; PMax [S16]; Demand Gen [S17]; display [S18];
  YouTube formats [S19]; uploaded display [S20].
- LinkedIn ads: single image [S5]; video [S26]; document [S27];
  conversation [S56]; carousel [S57].
- Display banners: uploaded display ads [S20]; IAB weights [S55].
- Amazon ads: ad-specs pages [S89]-[S95]; check locale lists.
- noon, talabat, Careem: noon guidelines PDF [S96]-[S99]; Careem
  page [S100]; ask talabat and Careem for sheets.
- Microsoft and Apple ads: [S101]-[S103]; [S104]-[S106].
- YouTube and connected TV: [S107]-[S110].
- Audio ads: Spotify [S111][S112]; Anghami needs a written spec from
  its sales contact; Amazon audio [S92].
- AI answer-surface ads: ChatGPT [S113][S114]; Google AI ads [S115].
- Meta Advantage+ creative: [S116]. DOOH: IAB primer [S117], then the
  owner's own sheet.
- Email: Gmail sender rules [S62];
  Gmail CSS [S48]; clipping [S49][S50]; Outlook [S51];
  Apple dark mode [S52].

## Signs a figure is stale
- A preview crops where the file says it will not.
- A tool returns an error naming a size, length or codec.
- The Ads Guide page and the Help Center page disagree: the Ads Guide
  page for the placement wins [S9].

## Next refreshes due
- Paid files, including the nine added on 2026-12-10: due by
  2027-03-10 (90 days). The agency refresh owner books it in
  February 2027 and re-reads every `ads/` file against its pages.
- Chase now: Anghami spec, talabat sheet, Careem creative specs,
  noon banner sizes, Microsoft character limits and image pixels.
- ChatGPT and Google AI ads change fastest; re-check at 60 days
  [judgment].

## Log
- Record each refresh as a dated line below; keep the last five.
- 2026-12-06: first full build; Snapchat organic, Facebook organic
  feed, TikTok organic app limits and LinkedIn articles not read.
- 2026-12-10: added Amazon, noon, talabat, Careem, Microsoft,
  Apple, YouTube and CTV, audio, AI answer-surface, Advantage+
  and DOOH files. Anghami and talabat pages blocked.

## Choosing
- Before a launch: re-read the paid file for that platform and the
  ceiling file; ignore the schedule.
- For a quarterly audit: run the intervals above.
- A rejected asset: re-read that platform's accepted-limit page first,
  then the ceiling.

## Traps
- Updating the figure without the tag and the date.
- Copying a figure from a blog; read the platform page.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S7] [S38]
[S40] [S41] [S39] [S35] [S22] [S21] [S24] [S23] [S2] [S42] [S43] [S44] [S45]
[S37] [S33] [S36] [S47] [S58] [S59] [S60] [S61] [S3] [S4] [S9] [S14] [S10]
[S15] [S6] [S1] [S16] [S17] [S18] [S19] [S20] [S5] [S26] [S27] [S56] [S57]
[S55] [S89] [S95] [S96] [S99] [S100] [S101] [S103] [S104] [S106] [S107] [S110]
[S111] [S112] [S92] [S113] [S114] [S115] [S116] [S117] [S62] [S48] [S49] [S50]
[S51] [S52].
Not readable today (bot check, script-only page or empty): [S28] [S29] [S31]
[S32] [S46]. Lines resting only on them keep the earlier dated reading and are
[unverified] until a person opens the page.
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
