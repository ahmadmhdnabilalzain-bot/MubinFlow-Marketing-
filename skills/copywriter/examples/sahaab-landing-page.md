# Copy deliverable (`copy-deliverable`)

- Client: Sahaab Skin Clinic (fictional)
- Version: v1, 2026-12-06
- Author: `copywriter`
- Status: in review
- Built from: `creative-brief` v1, `creative-direction` v1,
  `landing-page-spec` v1, `keyword-map` v1
- Reviews: `arabic-editor`: agree, 2026-12-06
- Sign-off: `creative-director`, Not known: date, set when the creative
  director signs off after review
- Client approval: Not known: Dr Reem, medical director, requested with
  this deliverable; her written approval and the regulator's
  advertising approval are filed with the claims log
- Release: Not known: after sign-off, at level 1; senior agent approves

## Brief
- Job: landing page copy, with the WhatsApp reminder template its
  confirmation promises; the client sends it from its own account.
- Reader: a woman of 24 to 45 in Dubai comparing clinics, worried about
  safety and price.
- Awareness stage: product; she searches the service with a place and a
  price word, and compares clinics.
- Single action: book a consultation on WhatsApp or the form.
- Language and address: English and Arabic, separate URLs; Arabic
  address is gender-neutral, built on nouns and impersonal forms ("حجز
  استشارة", "موعدك"), chosen once for Sahaab because a growing share
  of laser patients are men. A women-only campaign may call for a
  feminine page, stated in its brief.
- UTM: utm_source=google, utm_medium=cpc,
  utm_campaign=sah_dxb_lgn_goog_laser-hair_202701,
  utm_content=c0305_doc on links from ads.
- Names: files `sah_c0305_doc_en_v1`, `sah_c0305_doc_ar_v1`; templates
  `sah_trans_consult-reminder_en` and `_ar`.

## Voice of customer
- Phrases used: "Is it safe for my skin tone?" (the top direct message,
  counted 2026-11-30); "I don't want a surprise bill" (Google reviews
  and calls, 2026-10 to 2026-11); "Who is actually doing it, a doctor
  or a technician?" (recurring call question, 2026-11-30).
- Gaps: Not known: Arabic phrases; Faisal, operations manager, sends the
  Arabic messages for the next version.

## Assets

### sah_c0305_doc_en_v1
- Asset id: `sah_c0305_doc_en_v1`; a page has no ratio field.
- Placement: landing page, own URL for English; title tag, H1 and
  sections as below; counts in `platform-specs`.
- Language: en.
- Headline: H1 "Laser hair removal in Jumeirah, planned by a doctor".
  Wording rule: one claim about the doctor, a doctor assesses and sets
  the plan; who delivers each session is stated at booking.
- Body:
  Sub-headline: A doctor assesses your skin and hair, explains the plan
  and the price, and only then do we start.
  Trust line: Licensed healthcare facility, Jumeirah. Licence number in
  the footer.

  **How it works** (three steps)

  1. **Consultation.** A doctor looks at your skin and hair type, asks
     about your history and tells you whether laser is suitable.
  2. **Plan and price.** You get the number of sessions the doctor
     expects, the cost per session and the total in writing before you
     decide.
  3. **Treatment.** Sessions follow the plan the doctor set, with
     aftercare explained at each visit.

  **Questions we are asked**

  - **Is it suitable for my skin tone?** It depends on your skin and the
    device. The doctor checks this at the consultation and tells you if
    laser is not suitable for you.
  - **How much will it cost?** The consultation explains the number of
    sessions and the price before you book any treatment. Prices include
    VAT as stated at booking.
  - **Who treats me?** A Sahaab doctor assesses you and sets your plan.
    The team member who delivers each session is named when you book.
  - **Does it hurt?** Many people describe a snapping sensation; the
    doctor explains comfort options at the consultation.
  - **How many sessions will I need?** It varies by person; the doctor
    estimates this after assessing you and tells you the range.

  **Final CTA**: Book your consultation. A doctor's plan, a clear price.
- Arabic register, digits and route: Not applicable: English.
- Call to action: Book a consultation; secondary, Message us on
  WhatsApp.
- Form text: labels "Name", "Mobile number" (helper: "We call to confirm
  the time, nothing else."), "Preferred day"; error "Mobile number needs
  8 digits after 05, for example 0501234567"; confirmation "Thank you.
  We will WhatsApp you within 15 minutes, 8am to 8pm."
- Title and description: title tag "Laser Hair Removal in Jumeirah, Dubai
  | Sahaab Skin Clinic"; meta description "Laser hair removal in
  Jumeirah, planned by a doctor. Book a consultation to have your skin
  assessed, with the plan and price explained before you decide." (153)
- Variant: `sah_c0305`; control; single version.

### sah_c0305_doc_ar_v1
- Asset id: `sah_c0305_doc_ar_v1`, the Arabic of the same concept.
- Placement: landing page, own URL for Arabic, right to left.
- Language: ar.
- Arabic check: every Arabic line goes through the Arabic gate (4me).
- Headline: H1 "إزالة الشعر بالليزر في جميرا بخطة يضعها طبيب", "Laser hair
  removal in Jumeirah with a plan set by a doctor".
- Body:
  Sub-headline: يفحص الطبيب البشرة والشعر، ويشرح الخطة والتكلفة، وبعدها
  فقط تبدأ الجلسات. "The doctor examines skin and hair, explains the plan
  and cost, and only then do sessions begin."
  Trust line: منشأة صحية مرخّصة في جميرا. رقم الترخيص في أسفل الصفحة.

  **How it works**

  1. **الاستشارة.** يفحص الطبيب نوع البشرة والشعر، ويسأل عن التاريخ
     الصحي، ويوضح إن كان الليزر مناسباً.
  2. **الخطة والتكلفة.** عدد الجلسات المتوقع وسعر الجلسة والمجموع، كل ذلك
     مكتوب قبل اتخاذ القرار.
  3. **الجلسات.** تسير الجلسات وفق خطة الطبيب، مع شرح العناية بالبشرة بعد
     كل زيارة.

  **Q: هل يناسب لون بشرتي؟** يعتمد ذلك على البشرة والجهاز المستخدم. يتحقق
  الطبيب من هذا في الاستشارة ويوضح بصراحة إن لم يكن الليزر مناسباً.

  **Q: كم التكلفة؟** تشرح الاستشارة عدد الجلسات والسعر قبل حجز أي علاج.
  الأسعار تشمل ضريبة القيمة المضافة كما تُذكر عند الحجز.

  **Q: من يعالجني؟** يقيّمك طبيب من سحاب ويضع خطتك، ويُذكر اسم من ينفذ
  كل جلسة عند الحجز.

  **Q: هل هو مؤلم؟** يصف كثيرون الإحساس بلسعة خفيفة، ويشرح الطبيب خيارات
  الراحة في الاستشارة.

  **Q: كم جلسة أحتاج؟** يختلف ذلك من شخص لآخر، ويقدّر الطبيب العدد بعد
  تقييمك ويخبرك بالمدى.

  **Final CTA**: حجز استشارة. خطة من طبيب، وسعر واضح.
  Gloss: Step 1, the doctor checks skin and hair type, asks about health
  history and says whether laser suits. Step 2, expected sessions, price
  per session and total, in writing before deciding. Step 3, sessions
  follow the doctor's plan with aftercare explained each visit. Q: Is it
  suitable for my skin tone? It depends on skin and device; the doctor
  checks at the consultation and says so plainly if laser does not suit.
- Arabic register, digits and route: MSA; Western digits; original.
- Call to action: حجز استشارة, "Book a consultation"; secondary واتساب.
- Form text: labels "الاسم", "رقم الجوال" (helper: "نتصل لتأكيد الموعد
  فقط"), "اليوم المفضل"; confirmation "شكراً لكم. سنراسلكم عبر واتساب
  خلال 15 دقيقة، من 8 صباحاً إلى 8 مساءً." Gloss: name, mobile number
  (we call to confirm the time only), preferred day; thank you, we will
  WhatsApp you within 15 minutes, 8am to 8pm.
- Title and description: title tag "إزالة الشعر بالليزر في جميرا دبي |
  عيادة سحاب للبشرة"; meta description "إزالة الشعر بالليزر في جميرا
  بخطة يضعها طبيب. حجز استشارة لتقييم البشرة وشرح الخطة والتكلفة قبل
  البدء."
- Variant: `sah_c0305`; control; single version.

### sah_trans_consult-reminder_en
- Asset id: `sah_trans_consult-reminder_en`
- Placement: WhatsApp Business template, utility category, sent after a
  booking the patient made; no promotion inside, so it stays utility
  [S16]; submitted for approval, and only approved templates send [S17].
- Language: en.
- Headline: "Hello {{1}}, your Sahaab consultation is booked."
- Body:
  > Hello {{1}}, your Sahaab consultation is booked for {{2}} at
  > {{3}}. Reply 1 to confirm or 2 to change the time.
- Arabic register, digits and route: Not applicable: English.
- Call to action: reply 1 to confirm, 2 to change.
- Form text: Not applicable: a template has no form; {{1}} is the name,
  {{2}} the date, {{3}} the time.
- Title and description: Not applicable: not a video or an article.
- Variant: `sah_trans_consult-reminder`; control.

### sah_trans_consult-reminder_ar
- Asset id: `sah_trans_consult-reminder_ar`
- Placement: WhatsApp Business template, utility category, as English.
- Language: ar.
- Arabic check: every Arabic line goes through the Arabic gate (4me).
- Headline: "أهلاً {{1}}، تم حجز استشارتك في عيادة سحاب."
- Body:
  > أهلاً {{1}}، تم حجز استشارتك في عيادة سحاب يوم {{2}} الساعة
  > {{3}}. الرد بـ 1 للتأكيد أو بـ 2 لتغيير الموعد.
  Gloss: Hello, your Sahaab consultation is booked for date and time;
  reply 1 to confirm or 2 to change.
- Arabic register, digits and route: MSA; Western digits; original.
- Call to action: الرد بـ 1 للتأكيد أو بـ 2 للتغيير.
- Form text: Not applicable: a template has no form.
- Title and description: Not applicable: not a video or an article.
- Variant: `sah_trans_consult-reminder`; control.

## Attention case

The case is in the `creative-brief`; each row adds the hook as written.

Every Arabic hook below goes through the Arabic gate (4me).

- `sah_c0305_doc_en_v1`, `sah_c0305_doc_ar_v1`
  - Case of: `creative-brief` v1.
  - Hook as written: en "Laser hair removal in Jumeirah, planned by a doctor";
    ar "إزالة الشعر بالليزر في جميرا بخطة يضعها طبيب"
  - Changed from the brief's hook, and why: nothing: the hook is the brief's.
- `sah_trans_consult-reminder_en`, `sah_trans_consult-reminder_ar`
  - Case of: `creative-brief` v1.
  - Hook as written: en "Hello {{1}}, your Sahaab consultation is booked."; ar
    "أهلاً {{1}}، تم حجز استشارتك في عيادة سحاب."
  - Changed from the brief's hook, and why: nothing: the hook is the brief's.

## Claims log
| Claim | Type | Proof held | Status | Approver |
|---|---|---|---|---|
| Doctor | fact | Not known: Open items | needs document | Dr Reem, director |
| Licence | fact | Not known: Open items | needs document | Dr Reem, director |
| 15 min | fact | Not known: Open items | needs document | Faisal, operations |
| VAT | price | Not known: Open items | needs document | Faisal, operations |

### Claim checks
- Doctor: none held; licence listing not yet seen; 2026-12-06; uncertain; ask
  for approval.
- Licence: none held; number not yet supplied; 2026-12-06; uncertain; ask for
  approval.
- 15 min: none held; clinic timing not yet asked; 2026-12-06; uncertain; ask
  for approval.
- VAT in price: none held; price sheet not seen; 2026-12-06; uncertain; ask
  for approval.

## Policy and compliance
- Platform rules: ads sending traffic here keep to the personal
  attribute and health rules [S12][S13][S9]. Language versions sit on
  separate URLs with reciprocal hreflang and a fallback [S6]. Under the
  how-it-works block: "Results and suitability vary; a doctor decides
  after assessment."
- Sector rules: Dubai medical advertising standard; the medical
  director approves content naming the facility and the advertising
  licence number is shown [S67]. No outcome, safety guarantee,
  "painless", "permanent" or "no side effects" wording, which the
  standard's list of banned absolute terms covers [S67]. No
  before-and-after images on this page.
- Client must hold: the regulator's advertising approval and licence
  number, and Dr Reem's written approval, before any ad or page runs.

## Test plan
- Not applicable: a single page for a single placement; a test needs
  traffic the clinic's budget cannot reach on one page. The
  `cro-specialist` plans page tests from the `landing-page-spec`.

## Self-check
- Pre-handoff checklist: passed except the licence number and doctor names to
  insert from the client, and the Arabic gate (4me).

## Open items
| Item | Owner | Due |
|---|---|---|
| Confirm doctor workflow and licence number | Dr Reem, director | 2026-12-13 |
| Confirm the regulator's ad approval | Faisal, operations | 2026-12-13 |
| Confirm the 15-minute reply time | Faisal, operations | 2026-12-13 |
| Does the male laser segment need its own page? | `creative-director` | - |
| Arabic gate of page and template | `account-manager` | - |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `web-developer` | Set lang, direction and hreflang per page | - |
| `seo-specialist` | Check title, description and headings | - |
| `crm-email-specialist` | Advise the client, who submits the template | - |
| `graphic-designer` | Mirror the Arabic order; button text | - |
| `creative-director` | Sign off or return | - |
