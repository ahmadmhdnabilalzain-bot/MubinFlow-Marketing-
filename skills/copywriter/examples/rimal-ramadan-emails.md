# Copy deliverable (`copy-deliverable`)

- Client: Rimal Roastery (fictional)
- Version: v1, 2026-12-06
- Author: `copywriter`
- Status: in review
- Built from: `creative-brief` v1, `creative-direction` v1, `lifecycle-map` v1
- Reviews: `crm-email-specialist`: agree, 2026-12-06
- Sign-off: `creative-director`, Not known: date, set when the creative director
  signs off after review
- Client approval: Not known: Layla, founder, requested with this deliverable;
  the reply is filed with the claims log
- Release: Not known: a person releases after sign-off, at level 1

## Brief
- Job: email copy, the three emails of a Ramadan and Eid flow; the WhatsApp
  templates are the separate deliverable `rim_flow_ramadan_wa`. Dates are
  written as "Ramadan" and "Eid": the `uae-market` calendar holds the estimates,
  and the dates are set after the announcement [S75].
- Reader: past buyers, English first, the Arabic segment tagged in Klaviyo.
- Awareness stage: most aware; they know Rimal and have bought.
- Single action: order the Ramadan evening box (email 1), reorder (email 2),
  choose an Eid gift box (email 3).
- Language and address: English and Arabic for every message; Arabic uses the
  plural address fixed once in Rimal's voice guide, as in the captions.
- UTM: utm_source=klaviyo, utm_medium=email, utm_campaign=rim_flow_ramadan,
  utm_content as position, hyphen, link (`e1-hero`, `e2-cta`); WhatsApp links
  use utm_source=whatsapp, utm_medium=whatsapp.
- Names: `rim_flow_ramadan_e1_en` and the others in the assets below. Send only
  to the 6,100 addresses with consent on record; the other 3,300 are not mailed
  until consent is recorded. WhatsApp goes to customers who gave their number
  and agreed to messages [S15].

## Voice of customer
- Phrases used: "I drink coffee after iftar, not before" (two Google reviews,
  2026-02 and 2026-03, and a direct message, 2026-03-02); "Need a gift that
  isn't chocolates" (Google reviews, 2025-12-14).
- Gaps: Not known: Arabic review phrases; Omar, operations, exports the Arabic
  messages for the next flow.

## Assets

### rim_flow_ramadan_e1_en
- Asset id: `rim_flow_ramadan_e1_en`
- Placement: Klaviyo email 1, sent the evening Ramadan is announced; field
  limits in `platform-specs`.
- Language: en.
- Headline: Subject (control) "Ramadan Kareem from Rimal"; challenger "Coffee
  for after iftar, roasted this week"; preheader "A smooth roast for the
  evening, at your door in five days."
- Body:
  > Ramadan Kareem.
  >
  > Many of you told us you drink your coffee after iftar. So this month
  > we've made a roast for the evening: smooth, low in bitterness, and
  > good with dates. It's in a box of two bags, roasted the week you
  > order, with the roast date on each bag.
  >
  > **Order the Ramadan evening box**
  >
  > Delivery across the UAE, at your door within five days of the roast
  > date. Unsubscribe any time with the link below.
- Arabic register, digits and route: Not applicable: English.
- Call to action: Order the Ramadan evening box
- Form text, title and description: Not applicable: no form; every email carries
  an unsubscribe line; not a video or an article.
- Variant: `rim_flow_ramadan_e1`; the subject, greeting against specific, is the
  one variable.

### rim_flow_ramadan_e1_ar
- Asset id: `rim_flow_ramadan_e1_ar`
- Placement: Klaviyo email 1; field limits in `platform-specs`.
- Language: ar.
- Headline: Subject "رمضان كريم من رمال" (control); preheader "تحميصة ناعمة
  للأمسيات تصلكم خلال خمسة أيام"
- Body:
  > رمضان كريم.
  >
  > أخبرنا كثيرون منكم أنهم يشربون القهوة بعد الإفطار، فحمّصنا هذا الشهر
  > تحميصة للأمسيات: ناعمة، قليلة المرارة، تناسب التمر. تجدونها في علبة
  > من كيسين، تُحمَّص في أسبوع طلبكم، وعلى كل كيس تاريخ التحميص.
  >
  > **اطلبوا علبة سهرة رمضان**
  >
  > التوصيل إلى جميع أنحاء الإمارات، ويصلكم خلال خمسة أيام من تاريخ
  > التحميص.
  Gloss: Ramadan Kareem. Many of you drink coffee after iftar, so we
  roasted for the evenings: smooth, low in bitterness, suited to dates.
  A box of two bags, roasted in the week you order, roast date on each
  bag. Order the Ramadan evening box.
- Arabic register, digits and route: MSA; Western digits; original.
- Call to action: اطلبوا علبة سهرة رمضان, "Order the Ramadan evening box"
- Form text, title and description: Not applicable: no form; every email carries
  an unsubscribe line; not a video or an article.
- Variant: `rim_flow_ramadan_e1`; control.

### rim_flow_ramadan_e2_en
- Asset id: `rim_flow_ramadan_e2_en`
- Placement: Klaviyo email 2, day 12, to buyers of email 1; leaves the flow on
  purchase or reply; field limits in `platform-specs`.
- Language: en.
- Headline: Subject "Running low on the evening roast?"; preheader "Same roast,
  roasted this week, one tap to reorder."
- Body:
  > Hello {{first name | there}},
  >
  > If the first Ramadan evening box is nearly gone, you can reorder
  > without choosing again. It is the same smooth evening roast, roasted
  > this week, with the roast date on each bag.
  >
  > Subscribers save 10% and can pause or skip any month. Not ready to
  > subscribe? A single box works too.
  >
  > **Reorder my box**
  >
  > You are receiving this because you bought from Rimal. Unsubscribe
  > with the link below.
- Arabic register, digits and route: Not applicable: English.
- Call to action: Reorder my box
- Form text, title and description: Not applicable: no form; every email carries
  an unsubscribe line; not a video or an article.
- Variant: `rim_flow_ramadan_e2`; control.

### rim_flow_ramadan_e2_ar
- Asset id: `rim_flow_ramadan_e2_ar`
- Placement: Klaviyo email 2; field limits in `platform-specs`.
- Language: ar.
- Headline: Subject "تنتهي تحميصة السهرة؟", "Running out of the evening roast?";
  preheader "التحميصة نفسها، محمّصة هذا الأسبوع".
- Body:
  > أهلاً {{first name | بكم}}،
  >
  > إذا قارب صندوق سهرة رمضان الأول على الانتهاء، يمكنكم إعادة الطلب دون
  > اختيار جديد: التحميصة الناعمة نفسها، محمّصة هذا الأسبوع، وعلى كل كيس
  > تاريخ التحميص.
  >
  > المشتركون يوفّرون 10% ويمكنهم إيقاف الاشتراك أو تخطي شهر متى شاؤوا.
  > وإن لم تحبوا الاشتراك، فالصندوق الواحد متاح أيضاً.
  >
  > **أعيدوا طلب صندوقي**
  >
  > وصلتكم هذه الرسالة لأنكم اشتريتم من رمال. يمكنكم إلغاء الاشتراك من
  > الرابط أدناه.
  Gloss: If the first evening box is nearly gone, reorder without
  choosing again; subscribers save 10% and can pause or skip a month; a
  single box is also available.
- Arabic register, digits and route: MSA; Western digits; original.
- Call to action: أعيدوا طلب صندوقي, "Reorder my box"
- Form text, title and description: Not applicable: no form; every email carries
  an unsubscribe line; not a video or an article.
- Variant: `rim_flow_ramadan_e2`; control.

### rim_flow_ramadan_e3_en
- Asset id: `rim_flow_ramadan_e3_en`
- Placement: Klaviyo email 3, sent after the Eid announcement; field limits in
  `platform-specs`.
- Language: en.
- Headline: Subject "Eid gift boxes: order by the 12th, at the door before Eid";
  preheader "Pick a box, add a card in Arabic or English."
- Body:
  > Eid Mubarak in advance.
  >
  > If a coffee lover is on your Eid list, these three boxes are ready:
  >
  > - **The Morning Box**: two bags of our house roast and a dripper.
  > - **The Evening Box**: two bags of the Ramadan evening roast and
  >   dates.
  > - **The Gift Box**: three single-origin bags with a handwritten card.
  >
  > Prices are on each box page. Orders placed by the 12th reach you
  > before Eid, subject to the delivery schedule we confirm each day.
  >
  > **Choose a box**
  >
  > Prefer to tell us about the person? Message us on WhatsApp and we will
  > suggest a box.
- Arabic register, digits and route: Not applicable: English.
- Call to action: Choose a box
- Form text, title and description: Not applicable: no form; every email carries
  an unsubscribe line; not a video or an article.
- Variant: `rim_flow_ramadan_e3`; control.

### rim_flow_ramadan_e3_ar
- Asset id: `rim_flow_ramadan_e3_ar`
- Placement: Klaviyo email 3; field limits in `platform-specs`.
- Language: ar.
- Headline: Subject "صناديق هدايا العيد: اطلبوا قبل الثاني عشر", "Eid gift
  boxes: order before the 12th"; preheader "اختاروا صندوقاً وأضيفوا بطاقة
  بالعربية أو الإنجليزية".
- Body:
  > عيدكم مبارك مقدماً.
  >
  > إن كان في قائمة هدايا العيد من يحب القهوة، فهذه ثلاثة صناديق جاهزة:
  >
  > - **صندوق الصباح**: كيسان من تحميصة البيت ومحضّرة تقطير.
  > - **صندوق السهرة**: كيسان من تحميصة رمضان للأمسيات مع تمر.
  > - **صندوق الهدية**: ثلاثة أكياس من مصادر منفردة مع بطاقة بخط اليد.
  >
  > الأسعار على صفحة كل صندوق. الطلبات حتى الثاني عشر تصلكم قبل العيد
  > بحسب جدول التوصيل الذي نؤكده كل يوم.
  >
  > **اختاروا صندوقاً**
  >
  > تفضلون أن تخبرونا عن صاحب الهدية؟ راسلونا على واتساب ونقترح لكم
  > الأنسب.
  Gloss: Three boxes are ready: the Morning Box (two bags of house roast
  and a dripper), the Evening Box (two bags of the Ramadan roast with
  dates), the Gift Box (three single-origin bags with a handwritten
  card). Orders by the 12th arrive before Eid, subject to the delivery
  schedule confirmed daily.
- Arabic register, digits and route: MSA; Western digits; original.
- Call to action: اختاروا صندوقاً, "Choose a box"
- Form text, title and description: Not applicable: no form; every email carries
  an unsubscribe line; not a video or an article.
- Variant: `rim_flow_ramadan_e3`; control.


## Attention case

- `rim_flow_ramadan_e1_en`, `rim_flow_ramadan_e1_ar`
  - Hook: "Coffee for after iftar, roasted this week" (subject). Stops:
    buyers opening in the evening (use: a roast for that hour). Stays for
    the five-day delivery; takes away: a fresh evening roast.
  - Share: to whoever orders the coffee. Save: the order link stays in the
    inbox. Comment: none: an email is answered by an order.
  - From: Ramadan moves coffee to the evening (`content-calendar` v1);
    rivals send greetings with no reason to open, not this. Named audience;
    asset: the roast date.
- `rim_flow_ramadan_e2_en`, `rim_flow_ramadan_e2_ar`
  - Hook: "Running low on the evening roast?" Stops: buyers whose bag is
    nearly empty (question). Stays for one tap to the same roast; takes
    away: reorder is one tap, roasted this week.
  - Share: none: a reorder is private. Save: the link stays in the inbox.
    Comment: none: the action is the reorder.
  - From: first to second order is the weakest step (`marketing-strategy`
    v1); rivals send discount reminders, not this. Question; asset: the tap.
- `rim_flow_ramadan_e3_en`, `rim_flow_ramadan_e3_ar`
  - Hook: "Eid gift boxes: order by the 12th, at the door before Eid".
    Stops: gifters (stake: a real order date). Stays for three boxes,
    prices and a card in either language; takes away: the gift arrives.
  - Share: to whoever buys the family gift. Save: the prices stay in the
    inbox. Comment: none: the action is the order.
  - From: gifting is the action pillar (`marketing-strategy` v1); rivals
    send sale banners, not this. Specific number; asset: the bilingual card.

## Claims log
| Claim | Type | Proof held | Status | Approver |
|---|---|---|---|---|
| Same week | fact | Not known: Open items | needs document | Omar, operations |
| Five days | fact | Not known: Open items | needs document | Omar, operations |
| Subscribers save 10% | price | offer sheet | supported | Layla, founder |
| Smooth, low bitterness | fact | roaster | supported | Layla, founder |
| Cut-off | offer | Not known: Open items | needs document | Omar, operations |

### Claim checks
- Same week: none held; operations not yet asked; 2026-12-06; uncertain; ask for
  approval.
- Five days: none held; operations not yet asked; 2026-12-06; uncertain; ask for
  approval.
- Subscribers save 10%: offer sheet, valid dates on page 1; 2026-12-06;
  confirmed; use.
- Smooth, low bitterness: roaster's tasting note; taste is opinion; 2026-12-06;
  qualified; qualify; qualifier: our roaster's tasting note.
- Cut-off: none held; operations not yet asked; 2026-12-06; uncertain; ask for
  approval.

## Policy and compliance
- Platform rules: an unsubscribe link in every email; Gmail and Yahoo
  bulk-sender rules require one-click unsubscribe and low complaint rates
  [S21][S22], which the `crm-email-specialist` sets in the headers. Subject
  lines promise nothing the body omits. No false scarcity: the Eid cut-off is
  real, not a countdown, and comes from the announced Eid date [S75]. The
  Ramadan greeting is used from the day the month is announced [S77].
- Sector rules: Not applicable: roast coffee has no sector advertising rule
  here; consent and sender rules are in the compliance pack.
- Client must hold: consent on record for the 6,100 addresses.

## Test plan
- Hypothesis: if the subject names the evening roast instead of the greeting,
  clicks rise, because buyers asked for an after-iftar coffee.
- Metric and source: click-to-order rate, from the measurement pack; one
  variable, the subject of email 1; random split of the 6,100 with consent.

## Self-check
- Pre-handoff checklist: passed except the native Arabic review and the claims
  marked needs document.

## Open items
| Item | Owner | Due |
|---|---|---|
| Send to the 6,100; confirm consent records | Layla, founder | 2026-12-13 |
| Confirm offer terms, delivery data, cut-off | Omar, operations | 2026-12-13 |
| Native Arabic review of the six emails | `account-manager` | - |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `crm-email-specialist` | Build the flow: fallbacks, stops, UTMs | - |
| `social-media-manager` | Reuse the greeting wording in posts | - |
| `creative-director` | Sign off or return | - |
