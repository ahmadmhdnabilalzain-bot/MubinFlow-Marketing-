# Copy deliverable (`copy-deliverable`)

- Client: Rimal Roastery (fictional)
- Version: v1, 2026-12-06
- Author: `copywriter`
- Status: in review
- Built from: `creative-brief` v1, `creative-direction` v1,
  `lifecycle-map` v1
- Reviews: `crm-email-specialist`: agree, 2026-12-06
- Sign-off: `creative-director`, Not known: date, set when the creative
  director signs off after review
- Client approval: Not known: Layla, founder, requested with this
  deliverable; the reply is filed with the claims log
- Release: Not known: a person releases after sign-off, at level 1

## Brief
- Job: WhatsApp copy, the two Business templates of the Ramadan and Eid
  flow; the emails are the separate deliverable `rim_flow_ramadan_e`. Dates are
  written as "Ramadan" and "Eid":
  the `uae-market` calendar holds the estimates, and the dates are set
  after the announcement [S75].
- Reader: past buyers, English first, the Arabic segment tagged in
  Klaviyo.
- Awareness stage: most aware; they know Rimal and have bought.
- Single action: order the Ramadan evening box (email 1), reorder
  (email 2), choose an Eid gift box (email 3).
- Language and address: English and Arabic for every message; Arabic
  uses the plural address fixed once in Rimal's voice guide, as in the
  captions.
- UTM: utm_source=klaviyo, utm_medium=email, utm_campaign=rim_flow_ramadan,
  utm_content as position, hyphen, link (`e1-hero`, `e2-cta`); WhatsApp
  links use utm_source=whatsapp, utm_medium=whatsapp.
- Names: `rim_flow_ramadan_e1_en` and the others in the assets below.
  Send only to the 6,100 addresses with consent on record; the other
  3,300 are not mailed until consent is recorded. WhatsApp goes to
  customers who gave their number and agreed to messages [S15].

## Voice of customer
- Phrases used: "I drink coffee after iftar, not before" (two Google
  reviews, 2026-02 and 2026-03, and a direct message, 2026-03-02);
  "Need a gift that isn't chocolates" (Google reviews, 2025-12-14).
- Gaps: Not known: Arabic review phrases; Omar, operations, exports the
  Arabic messages for the next flow.

## Assets

### rim_flow_ramadan_wa1_en
- Asset id: `rim_flow_ramadan_wa1_en`
- Placement: WhatsApp Business template, utility category (order shipped); no
  promotion inside, else it counts as marketing [S16]; field limits in
  `platform-specs`.
- Language: en.
- Headline: "Hi {{1}}, your Rimal order {{2}} has shipped."
- Body:
  > Hi {{1}}, your Rimal order {{2}} has shipped. Roast date: {{3}}.
  > Track it here: {{4}}.
- Arabic register, digits and route: Not applicable: English.
- Call to action: track the order at {{4}}
- Form text: Not applicable: a template has no form; variables {{1}} to {{4}}
  take the order data.
- Title and description: Not applicable: not a video or an article.
- Variant: `rim_flow_ramadan_wa1`; control.

### rim_flow_ramadan_wa1_ar
- Asset id: `rim_flow_ramadan_wa1_ar`
- Placement: WhatsApp Business template, utility category; field limits in
  `platform-specs`.
- Language: ar.
- Headline: "أهلاً {{1}}، تم شحن طلبك رقم {{2}} من رمال."
- Body:
  > أهلاً {{1}}، تم شحن طلبك رقم {{2}} من رمال. تاريخ التحميص: {{3}}.
  > لمتابعته: {{4}}.
  Gloss: Hello, your Rimal order has shipped. Roast date and tracking.
- Arabic register, digits and route: MSA; Western digits; original.
- Call to action: لمتابعته: {{4}}, "to track it"
- Form text: Not applicable: a template has no form; variables {{1}} to {{4}}
  take the order data.
- Title and description: Not applicable: not a video or an article.
- Variant: `rim_flow_ramadan_wa1`; control.

### rim_flow_ramadan_wa2_en
- Asset id: `rim_flow_ramadan_wa2_en`
- Placement: WhatsApp Business template, marketing category; submitted for
  approval, and only approved templates send [S17]; field limits in
  `platform-specs`.
- Language: en.
- Headline: "Eid Mubarak {{1}}. The Rimal Eid gift boxes are open."
- Body:
  > Eid Mubarak {{1}}. The Rimal Eid gift boxes are open: three boxes
  > from AED {{2}}. Reply BOXES and we'll suggest one, or visit {{3}}.
  > Reply STOP to opt out.
- Arabic register, digits and route: Not applicable: English.
- Call to action: reply BOXES or visit {{3}}
- Form text: Not applicable: a template has no form; variables {{1}} to {{4}}
  take the order data.
- Title and description: Not applicable: not a video or an article.
- Variant: `rim_flow_ramadan_wa2`; control.

### rim_flow_ramadan_wa2_ar
- Asset id: `rim_flow_ramadan_wa2_ar`
- Placement: WhatsApp Business template, marketing category; field limits in
  `platform-specs`.
- Language: ar.
- Headline: "عيدكم مبارك {{1}}. صناديق عيدية رمال أصبحت متاحة."
- Body:
  > عيدكم مبارك {{1}}. صناديق عيدية رمال أصبحت متاحة: ثلاثة صناديق
  > تبدأ من {{2}} درهماً. أرسلوا لنا «صناديق» لنقترح لكم الأنسب، أو
  > زوروا {{3}}. للإلغاء أرسلوا «إيقاف».
  Gloss: Eid Mubarak. The Eid boxes are available from {{2}} dirhams.
  Send "boxes" and we will suggest one. Send "stop" to unsubscribe.
- Arabic register, digits and route: MSA; Western digits; original.
- Call to action: أرسلوا «صناديق», "send boxes"
- Form text: Not applicable: a template has no form; variables {{1}} to {{4}}
  take the order data.
- Title and description: Not applicable: not a video or an article.
- Variant: `rim_flow_ramadan_wa2`; control.

## Attention case

One block per piece; its language twins share it.

- `rim_flow_ramadan_wa1_en`, `rim_flow_ramadan_wa1_ar`
  - Hook, in full: "Hi {{1}}, your Rimal order {{2}} has shipped."
  - Who stops, and why: a buyer waiting for their order. It opens a use: it is
    their order, with its roast date and tracking
  - Why they stay: the message gives the roast date and the tracking link. They
    take away: the date it was roasted, and where the parcel is.
  - Share: none: it is a private order message.
  - Save: none: the tracking link serves until delivery.
  - Comment: none: a utility message asks for no reply.
  - Idea from: five days from roast to door is the promise; the date proves it
    (`marketing-strategy` v1, message hierarchy). Competitors post order
    messages with no roast date. This is not a message that only says shipped
  - Pattern: Named audience (hooks.md). Brand asset: the roast date in the order
    message
- `rim_flow_ramadan_wa2_en`, `rim_flow_ramadan_wa2_ar`
  - Hook, in full: "Eid Mubarak {{1}}. The Rimal Eid gift boxes are open."
  - Who stops, and why: past buyers who agreed to WhatsApp messages. It opens a
    use: the boxes are open now, with three prices
  - Why they stay: three boxes start from {{2}} dirhams; one word gets a
    suggestion. They take away: which box suits, and how to ask.
  - Share: to the person who gives the gift.
  - Save: the prices stay in the chat.
  - Comment: reply 'boxes' for a suggestion; that is the action.
  - Idea from: gifting is the action pillar and the peak of the quarter
    (`marketing-strategy` v1, actions). Competitors post broadcast messages with
    a banner and no suggestion. This is not a banner broadcast
  - Pattern: Named audience (hooks.md). Brand asset: the Rimal box and the
    one-word reply

## Claims log
| Claim | Type | Proof held | Status | Approver |
|---|---|---|---|---|
| Roast date shown | fact | order record | supported | Omar, operations |
| Three boxes from AED {{2}} | price | price list | supported | Layla, founder |

### Claim checks
- Roast date shown: order record shows the roast date field; 2026-12-06;
  confirmed; use.
- Three boxes from AED {{2}}: price list, current sheet; 2026-12-06;
  confirmed; use.

## Policy and compliance
- Platform rules: marketing and utility templates are categorised by
  content; utility judged to be marketing is approved as marketing
  [S16]; only approved templates send [S17]. Opt-in and an opt-out line
  are required [S15]. The Ramadan greeting is used from the day the
  month is announced [S77].
- Sector rules: Not applicable: roast coffee has no sector advertising
  rule here; consent rules are in the compliance pack.
- Client must hold: WhatsApp numbers with opt-in on record.

## Test plan
- Not applicable: two templates, each sent once; the CRM Specialist
  reads reply and opt-out rates after the first send.

## Self-check
- Pre-handoff checklist: passed except the native Arabic review.

## Open items
| Item | Owner | Due |
|---|---|---|
| Confirm WhatsApp opt-in records | Layla, founder | 2026-12-13 |
| Native Arabic review of both templates | `account-manager` | - |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `crm-email-specialist` | Submit the templates; build the reply flow | - |
| `creative-director` | Sign off or return | - |
