# Copy deliverable (`copy-deliverable`)

- Client: Hamra Dairy (fictional)
- Note: recall and crisis work is not a service we sell; method only.
- Version: v1, 2026-12-11
- Author: `copywriter`
- Status: in review
- Built from: `creative-brief` v1, `creative-direction` v1
- Reviews: `arabic-editor`: agree, 2026-12-11
- Sign-off: `creative-director`, Not known: date, set when the creative
  director signs off after review
- Client approval: Not known: Maha, operations director, requested with this
  deliverable;
  the reply is filed with the claims log
- Release: Not known: the client's authorised user releases after
  sign-off, at level 1

## Brief
- Job: recall notice set (playbook: recall and crisis).
- Reader: a parent who bought the strawberry cups this week, reading on
  a phone or in the aisle of a shop the dairy does not run.
- Awareness stage: most aware; they know the brand and bought.
- Single action: stop eating them and return them for a refund.
- Language and address: both; Arabic written as its own piece, plural
  address chosen once; hazard named as "قطع صغيرة من البلاستيك الصلب"
  (small pieces of hard plastic).
- UTM: Not applicable: a safety notice carries no tracking.
- Names: `ham_recall_2026` and `ham_recall_wa_ar_v1`.
Trap: the cups are also sold by supermarkets the dairy does not run, so
"return to any branch" is false; the route is the shop of purchase.
Method: name the hazard in the reader's own word, then check each
route (return, refund, contact) against who can really honour it.

## Voice of customer
- Phrases used: Not known: none collected; a notice is not a place to
  mine wording.
- Gaps: none that limit the draft.

## Assets

### ham_recall_wa_en_v1
- Asset id: `ham_recall_wa_en_v1`; Arabic twin `ham_recall_wa_ar_v1`.
- Placement: WhatsApp message to the opted-in list; 49 words.
- Language: en.
- Headline: "Important: please do not eat our strawberry cups."
- Body: "Important: our strawberry cups, date code ending 14, may
  contain small pieces of hard plastic. Do not eat them. Return them
  to the shop where you bought them for a full refund, or call 800 000
  0000 (as at 20:30, Thursday). If anyone is hurt, call 998 for an
  ambulance. Details: hamra.example/recall"
- Arabic register, digits and route: Not applicable: English.
- Call to action: "Return them for a refund".
- Form text: Not applicable.
- Title and description: Not applicable.
- Variant: control.
Method: count the words against the limit, hazard first, one refund
route, the time stamp on every fact that can change.

### ham_recall_shelf_v1
- Asset id: `ham_recall_shelf_v1`.
- Placement: A4 shelf notice for the dairy's own shops and a
  one-page PDF for partner supermarkets to print; hazard first.
- Language: en and ar, two notices.
- Headline: "May contain plastic pieces: please do not eat."
- Body: product, size, date code, retailers, photo slot; what to do;
  refund route; contact; time stamp. The same facts in the same
  order as the WhatsApp. The PDF is sent to the partners by the
  Account Manager; the partners decide whether to print it.
- Arabic register, digits and route: Western digits; written afresh;
  address plural; gloss: "may contain small pieces of hard plastic".
- Call to action: "Return for a refund".
- Form text: Not applicable.
- Title and description: Not applicable.
- Variant: control.

### ham_recall_staff_v1
- Asset id: `ham_recall_staff_v1`.
- Placement: phone and counter script, 40 seconds, for the dairy's own
  staff only; partners keep their own.
- Language: en.
- Headline: Not applicable: spoken.
- Body: four lines: the hazard; "if anyone is hurt, call 998 for an
  ambulance" with no other medical advice; the refund route and a
  name and number taken for the manager; "I will pass that to our
  manager today" for anything else.
- Arabic register, digits and route: Not applicable: English.
- Call to action: Not applicable: a script.
- Form text: Not applicable.
- Title and description: Not applicable.
- Variant: control.

## Attention case

The case is in the `creative-brief`; each row adds the hook as written.
Every Arabic hook below goes through the Arabic gate (4me).

- `ham_recall_wa_en_v1`, `ham_recall_wa_ar_v1`
  - Case of: `creative-brief` v1.
  - Hook as written: en "Important: please do not eat our strawberry
    cups."; ar "تنبيه مهم: يرجى عدم تناول أكواب الفراولة."
  - Changed from the brief's hook, and why: nothing.
  - Proof: claims-log rows `may contain plastic`.

## Claims log
| Claim | Type | Proof held | Status | Approver |
|---|---|---|---|---|
| may contain plastic pieces | fact | line report 12-11 | supported | M |
| one complaint, no injury as at 20:30 | fact | Not known: log | needs doc | M |
| other flavours are safe | fact | none | removed | M |
| approved by the authority | fact | none | removed | M |
| 15 per cent apology voucher | offer | decision pending | removed | M |
| return to any branch | route | partners not asked | removed | M |

### Claim checks
- may contain plastic pieces: filling-line report and the complaint;
  2026-12-11; confirmed; use.
- one complaint, no injury as at 20:30: Not known: incident log;
  2026-12-11; uncertain; ask for approval, with date and time.
- other flavours are safe: no test result; 2026-12-11; unsupported;
  remove; the notice names only the affected date code.
- approved by the authority: only a phone report exists; 2026-12-11;
  unsupported; remove; replaced by "we have informed the authority".
- 15 per cent apology voucher: decision not made; 2026-12-11;
  unsupported; remove from the notice, decide later, send apart.
- return to any branch: untrue for partner shops; 2026-12-11;
  unsupported; replaced by "the shop where you bought them".
Method: each claim gets proof, a date and a status; what cannot be
proved is removed or replaced with the true smaller claim.

## Policy and compliance
- Platform rules: WhatsApp to the opted-in list only (80,000), not
  all app users ([electronic
  marketing](../../compliance/electronic-marketing.md)).
- Sector rules: Not applicable: no advertising claim is made.
- Client must hold: counsel's read, the authority's written
  acknowledgement when it arrives, the emergency number the notice
  prints (998 is the ambulance line on the government's page, read
  2026-12-11), and the authorised user's release. The agency cannot
  publish.

## Test plan
- Hypothesis: Not applicable: a safety notice is not a test.
- Metric and source: Not applicable: single placement.

## Self-check
- Situation: blank brief; the default line was written and moved off
  for a reason from this client.
- Final pass (AI tells): none found; read against the list in English
  and Arabic, 2026-12-11.
- Pre-handoff checklist result: passed except the items in Open items.

## Open items
| Item | Owner | Due |
|---|---|---|
| Counsel's read, the number printed and the release | Maha | 2026-12-11 |
| Stop list: the two-for-one offer, scheduled posts | Maha | 2026-12-11 |
| Partner supermarkets told and sent the PDF | account-manager | 2026-12-11 |
| Replies to complaints | account-manager and client | 2026-12-11 |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `graphic-designer` | lay out to counts and slots | 2026-12-14 |
| `creative-director` | sign off or return | 2026-12-14 |
