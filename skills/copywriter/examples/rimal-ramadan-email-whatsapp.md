# Copy deliverable (`copy-deliverable`)

- Client: Rimal Roastery (fictional)
- Version: v1, 2026-12-06
- Author: `copywriter`
- Status: in review
- Built from: `creative-brief` v1, `creative-direction` v1; also useful:
  `lifecycle-map` v1
- Reviews: `crm-email-specialist`: agree, 2026-12-06
- Sign-off: `creative-director`, Not known: date, after review
- Client approval: Not known: Layla (founder), requested with this deliverable
- Release: Not known: a person releases after sign-off, at level 1


Verified: 2026-12-06

A finished `copy-deliverable` extract: a three-message sequence for the
email list (9,400 addresses, 6,100 with consent on record) and two
WhatsApp templates for opted-in customers. Dates are given as "Ramadan"
and "Eid": the `uae-market` calendar holds the estimates, and the dates
are set after the announcement [S75].

## Brief

- **Deliverable**: rimal-ramadan-sequence-v1.
- **Job**: email and WhatsApp copy.
- **Inputs**: `lifecycle-map` (campaign flow: announce, mid-month,
  Eid gifting), `creative-brief`, voice guide.
- **Reader**: past buyers, English first, Arabic segment tagged in
  Klaviyo.
- **Stage**: 4 to 5 (they know us).
- **Single action**: order the Ramadan evening box (email 1), reorder
  (email 2), choose an Eid gift box (email 3).
- **Permission**: send only to the 6,100 addresses with consent on
  record; the other 3,300 are not mailed until consent is recorded.
  WhatsApp goes to customers who gave their number and agreed to
  messages [S15]. Layla confirms the records before any send.
- **Tracking**: links carry `utm_source=klaviyo`, `utm_medium=email`,
  `utm_campaign=rim_flow_ramadan` (the first three fields of the
  email name) and `utm_content` as position, hyphen, link (`e1-hero`,
  `e2-cta`), per the measurement pack's UTM convention; WhatsApp links use
  `utm_source=whatsapp`, `utm_medium=whatsapp`.

## Voice of customer

- "I drink coffee after iftar, not before" (two reviews and a DM).
- "Need a gift that isn't chocolates" (reviews).

## Assets

### Asset register
- Asset ids: `rim_flow_ramadan_e1_en`, `rim_flow_ramadan_e2_en`,
  `rim_flow_ramadan_e3_en` and WhatsApp `rim_flow_ramadan_wa1_en`,
  `rim_flow_ramadan_wa2_en`; each Arabic twin shares the name with `_ar`.
- Placement: Klaviyo email flow and WhatsApp Business templates.
- Language: en and ar for every message.
- Headline: the subject line of each email and the opening line of each
  template.
- Body: the message texts below, with preheaders.
- Call to action: Order the Ramadan evening box; Reorder my box; Choose
  a box; reply BOXES on WhatsApp.
- Form text: Not applicable: no form; unsubscribe line in every email.
- Title and description: Not applicable: not video.
- Variant: email 1 subject control versus challenger.

### Email 1: announce (sent the evening Ramadan is announced)

- **Subject (control)**: Ramadan Kareem from Rimal
- **Subject (challenger)**: Coffee for after iftar, roasted this week
- **Variable**: the subject line, specific versus greeting.
- **Preheader**: A smooth roast for the evening, at your door in five
  days.

English body:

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

Arabic body:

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

Gloss: Ramadan Kareem. Many of you told us you drink coffee after
iftar, so this month we roasted for the evenings: smooth, low in
bitterness, suited to dates. A box of two bags, roasted in the week you
order, with the roast date on each bag. Order the Ramadan evening box.
Delivery across the UAE, at your door within five days of the roast date.

Register: warm MSA with a Gulf feel; plural address ("اطلبوا") for a
list of mixed gender [unverified as a convention]. Greeting before
the month starts [S77].

### Email 2: mid-month reorder (day 12 after announcement, trigger-based
for buyers of email 1)

- **Subject**: Running low on the evening roast?
- **Preheader**: Same roast, roasted this week, one tap to reorder.

English body:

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

Arabic body:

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
choosing again: the same smooth roast, roasted this week, roast date on
each bag. Subscribers save 10% and can pause or skip a month. If you do
not want a subscription, a single box is available. Reorder my box.

Stop rule: leaves the flow on purchase or reply. Offer terms (10%,
pause or skip) confirmed by Layla before sending.

### Email 3: Eid gifting (sent after the Eid announcement)

- **Subject**: Eid gift boxes: order by the 12th, at the door before Eid
- **Preheader**: Pick a box, add a card in Arabic or English.

English body:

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

Arabic body:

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

Gloss: Eid Mubarak in advance. Three boxes are ready: the Morning Box
(two bags of house roast and a dripper), the Evening Box (two bags of
the Ramadan evening roast with dates), the Gift Box (three single-origin
bags with a handwritten card). Prices on each box page. Orders by the
12th arrive before Eid, subject to the delivery schedule confirmed daily.
Choose a box. Or message us on WhatsApp and we will suggest one.

Claims: the contents are the client's product list (Layla confirms
them); the delivery cut-off is confirmed by Omar and the date comes from
the announced Eid date, not assumed [S75]; "handwritten card" needs
Omar's confirmation that cards are written by hand.

### WhatsApp templates

Template A, utility (order shipped): "Hi {{1}}, your Rimal order
{{2}} has shipped. Roast date: {{3}}. Track it here: {{4}}." Category:
utility; no promotion inside. If a promotion is added, the template
counts as marketing [S16].

Arabic: "أهلاً {{1}}، تم شحن طلبك رقم {{2}} من رمال. تاريخ التحميص:
{{3}}. لمتابعته: {{4}}."

Template B, marketing (Eid boxes): "Eid Mubarak {{1}}. The Rimal Eid gift
boxes are open: three boxes from AED {{2}}. Reply BOXES and we'll
suggest one, or visit {{3}}. Reply STOP to opt out." Category:
marketing. Sample values supplied for review; the template is
submitted for approval, and only approved templates send [S17].

Arabic: "عيدكم مبارك {{1}}. صناديق عيدية رمال أصبحت متاحة: ثلاثة صناديق
تبدأ من {{2}} درهماً. أرسلوا لنا «صناديق» لنقترح لكم الأنسب، أو
زوروا {{3}}. للإلغاء أرسلوا «إيقاف»."

Gloss: Eid Mubarak. The Rimal Eid boxes are available, three boxes
from {{2}} dirhams. Send "boxes" and we will suggest the right one, or
visit the link. To unsubscribe send "stop".

## Claims log

- "Roasted the week you order": Omar confirms the roast schedule.
- "At your door within five days of the roast date": the fixture
  promise (roast-to-door within five days); Omar confirms the
  delivery data supports it in every emirate.
- "Saves 10%": subscription price; Layla confirms in the offer sheet.
- "Smooth, low in bitterness": a taste description, judgment from the
  roaster; Layla approves.
- Eid cut-off: date from the confirmed Eid announcement.

## Policy and compliance

- Unsubscribe link in each email; Gmail and Yahoo bulk-sender rules
  require one-click unsubscribe and low complaint rates [S21][S22];
  the CRM Specialist sets the headers.
- Subject lines do not promise what the body omits.
- No pressure or false scarcity: the Eid cut-off is real, not a
  countdown.

## Test plan
- Hypothesis: if the subject names the evening roast instead of the
  greeting, clicks rise because buyers asked for an after-iftar coffee.
- Metric and source: click-to-order rate, from the measurement pack;
  one variable, the subject; random split of the 6,100 with consent.

## Self-check

Checklist passed except Arabic native review and the confirms above.
Open question: send time on the announcement evening, to be set with
the CRM Specialist.

## Open items
| Item | Owner | Due |
|---|---|---|
| Send only to 6,100 with consent | Layla | pre-release |
| Confirm offer terms, delivery data | Layla, Omar | pre-release |
| Native Arabic review | Acct Mgr | pre-release |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `crm-email-specialist` | Build flow: fallbacks, stops, UTMs | on sign-off |
| `social-media-manager` | Reuse greeting wording | on sign-off |
