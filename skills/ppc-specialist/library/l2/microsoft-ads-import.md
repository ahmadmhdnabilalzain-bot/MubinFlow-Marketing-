# Microsoft Advertising: import from Google Ads, settings and reach

Use when a client wants Bing, Edge and partner reach with little
extra work, or when a Google Ads build must be copied to a second
search engine. Specs for Apple and Microsoft formats are in the
platform-specs pack; this file is the import and settings guide.

Decision rule: import, then review before any spend; keep a
separate budget line and read it on its own, because the audience is
smaller and behaves differently.

Map: why from "When it earns a place"; import from "Import";
review from "After the import"; reach from "UAE reach".

## When it earns a place

Microsoft Advertising lets you import Google Ads campaigns and run
the same ads on Bing [S9127]. It earns a place when Google search
is already healthy, the client has desktop-heavy B2B or finance
searchers, or the Google cost per lead is near the ceiling. It does
not earn one for a start-up on a small budget, where one search
engine learned well beats two learned badly [judgment].

## Import

Steps in the interface: Import menu, Import from Google Ads, sign in
to Google, pick account, campaigns and options, set a schedule
[S9127] [unverified: interface labels not read live].

Through the API, an import credential ID links the Google and
Microsoft users; it is valid only for that pair of users and only
for accounts under one Microsoft manager account; revoking the
import app's access in Google invalidates it [S9127].

Options [S9127]:
- DeleteRemovedEntities: delete items removed from Google. Starting
  point: false, so a mistaken deletion in Google does not wipe Bing.
- AdjustmentForCampaignBudgets: raise or lower imported budgets by a
  percentage (the guide's example is 25).
- UpdateCampaignBudgets false: keep budgets already set in Microsoft.
- Schedule: Auto, Now, Once, Daily, Weekly or Monthly [S9127].

Trap: a Daily scheduled import silently overwrites bids, ads and
budgets you tuned in Microsoft. Rule: import once, then turn the
schedule off for the campaigns you manage by hand; keep Auto only for
a mirror you never touch [judgment].

## After the import

Microsoft says not all information imports, so review targeting,
bids and settings and add what is missing [S9127]. Reported
differences, read from Microsoft's help summary rather than the page
itself [unverified]: political campaigns are skipped; Performance Max
arrives as Performance Max or Search; unsupported bid strategies
become Enhanced CPC; broad match negatives are treated as phrase
negatives; some location targeting such as radius or zip code may not
come across.

Review list: 1. locations and language. 2. bid strategy. 3. budgets
(Microsoft's volume is lower; do not copy a Google budget).
4. negatives. 5. final URLs with the Microsoft click ID and your
UTMs. 6. conversion tracking: install the Microsoft tag (UET) and
create the conversion goals; Google conversions do not carry over
[judgment]. 7. ad copy check in Arabic.

## UAE reach

The share of UAE searches on Bing was not shown by a source read;
size it from the account's own traffic estimates before promising
volume, and tell the client it is a supplement. Settings to confirm
in the account: country and language options for the UAE, and the
currency. Billing: [UAE angle](../../uae.md) covers AED billing for the
pack's platforms; Microsoft's billing in AED was not checked.

## Choosing

- Import with a one-off run: fits a healthy Google account and a
  small test budget.
- Scheduled mirror: fits an agency that wants parity and will not
  tune Bing by hand.
- Manual build: fits a client with unusual structure, or when imported
  Performance Max would change shape.
- Skip: fits a start-up, a retail brand with no Bing audience in its
  data, or a restricted sector.

Failure modes: scheduled import overwriting tuned bids; no UET tag,
so conversions read zero; copying Google budgets; promising volume.
