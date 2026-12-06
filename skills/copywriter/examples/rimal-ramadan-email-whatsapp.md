# Example: Ramadan email and WhatsApp, Rimal Roastery (fictional)

Verified: 2026-12-06

A finished `copy-deliverable` extract: a three-message sequence for the
email list (9,400 contacts) and two WhatsApp templates for opted-in
customers. Dates are given as "Ramadan" and set after the moon-sighting
announcement [S75].

## Header

- **Deliverable**: rimal-ramadan-sequence-v1.
- **Job**: email and WhatsApp copy.
- **Inputs**: `lifecycle-map` (campaign flow: announce, mid-month,
  Eid gifting), `creative-brief`, voice guide.
- **Reader**: past buyers, English first, Arabic segment tagged in
  Klaviyo.
- **Stage**: 4 to 5 (they know us).
- **Single action**: order the Ramadan evening box (email 1), reorder
  (email 2), choose an Eid gift box (email 3).
- **Permission**: list built from checkout opt-in and sign-up forms;
  WhatsApp to customers who gave their number and agreed to messages
  [S15]. Layla confirms the consent records before sending.

## Voice-of-customer evidence

- "I drink coffee after iftar, not before" (two reviews and a DM).
- "Need a gift that isn't chocolates" (reviews).

## Email 1: announce (sent the evening Ramadan is announced)

- **Subject (control)**: Ramadan Kareem from Rimal
- **Subject (challenger)**: Coffee for after iftar, roasted this week
- **Variable**: the subject line, specific versus greeting.
- **Preheader**: A smooth roast for the evening, delivered in 3 days.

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
> Delivery across the UAE, usually within three days of roasting.
> Unsubscribe any time with the link below.

Arabic body:

> رمضان كريم.
>
> أخبرنا كثيرون منكم أنهم يشربون القهوة بعد الإفطار، فحمّصنا هذا الشهر
> تحميصة للأمسيات: ناعمة، قليلة المرارة، تناسب التمر. تجدونها في علبة
> من كيسين، تُحمَّص في أسبوع طلبكم، وعلى كل كيس تاريخ التحميص.
>
> **اطلبوا علبة سهرة رمضان**
>
> التوصيل إلى جميع أنحاء الإمارات، وغالباً خلال ثلاثة أيام من التحميص.

Gloss: Ramadan Kareem. Many of you told us you drink coffee after
iftar, so this month we roasted for the evenings: smooth, low in
bitterness, suited to dates. A box of two bags, roasted in the week you
order, with the roast date on each bag. Order the Ramadan evening box.
Delivery across the UAE, usually within three days of roasting.

Register: warm MSA with a Gulf feel; plural address ("اطلبوا") for a
list of mixed gender [unverified as a convention]. Greeting before
the month starts [S77].

## Email 2: mid-month reorder (day 12 after announcement, trigger-
based for buyers of email 1)

- **Subject**: Running low on the evening roast?
- **Preheader**: Reorder in one tap; same roast, fresh this week.
- **Body (English)**: "If the first box is nearly gone, you can reorder
  without choosing again. Same evening roast, roasted this week. Your
  subscription saves 10% and you can pause it at any time." (Offer terms
  confirmed by Layla before sending.)
- **CTA**: Reorder my box.
- **Stop rule**: leaves the flow on purchase or reply.

## Email 3: Eid gifting (sent after the Eid announcement)

- **Subject**: Eid gift boxes, ordered by the 12th arrive by Eid
- **Preheader**: Choose the box, add a card in Arabic or English.
- **Body**: Short. Three boxes with contents and price each; "Orders
  placed by the 12th arrive before Eid, subject to the delivery
  schedule Omar confirms"; one button. A line for customers who
  prefer to gift by WhatsApp: "Message us your recipient and we'll
  suggest a box."
- **Claims**: delivery cut-off must be confirmed by Omar; the date
  comes from the confirmed Eid date, not assumed [S75].

## WhatsApp templates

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
submitted for approval, and only approved templates send [S16].

Arabic: "عيدكم مبارك {{1}}. صناديق عيدية رمال أصبحت متاحة: ثلاثة صناديق
تبدأ من {{2}} درهماً. أرسلوا لنا «صناديق» لنقترح لكم الأنسب، أو
زوروا {{3}}. للإلغاء أرسلوا «إيقاف»."

Gloss: Eid Mubarak. The Rimal Eid boxes are available, three boxes
from {{2}} dirhams. Send "boxes" and we will suggest the right one, or
visit the link. To unsubscribe send "stop".

## Claims log

- "Roasted the week you order": Omar confirms the roast schedule.
- "Usually within three days": ops delivery data; Omar supplies the
  average and range.
- "Saves 10%": subscription price; Layla confirms in the offer sheet.
- "Smooth, low in bitterness": a taste description, judgment from the
  roaster; Layla approves.
- Eid cut-off: date from the confirmed Eid announcement.

## Policy and compliance notes

- Unsubscribe link in each email; Gmail and Yahoo bulk-sender rules
  require one-click unsubscribe and low complaint rates [S21][S22];
  the CRM Specialist sets the headers.
- Subject lines do not promise what the body omits.
- No pressure or false scarcity: the Eid cut-off is real, not a
  countdown.

## Self-check result

Checklist passed except Arabic native review and the confirms above.
Open question: send time on the announcement evening, to be set with
the CRM Specialist.

## Hand-off notes

- CRM Specialist: fallback for blank first names ("Hi there"); Arabic
  segment gets the Arabic version; stop rules as listed.
- Social Media Manager: reuse the Ramadan greeting wording in posts.
