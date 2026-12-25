# Words pages: where each thing comes from

Written 2026-12-24. No model made a picture, film or sound; no paid call.

| Page | Sources opened |
|---|---|
| one-thing, sections | copywriter `website-copy-kit`, `concept/` |
| first-screen, length | `headlines-hooks-ctas`, `website-copy-kit`, R19 |
| product-pages | `website-copy-kit` (cards), blacklist |
| buttons-forms, small-print | `website-system-copy`, `build/` states, enquire |
| beside-pictures | `website-system-copy` (alt text), concept/pictures (T5) |
| voice | `website-copy-kit` (tone by page) |
| arabic | `arabic-craft`, `web-ui-and-insurance-terms`, |
| | `machine-and-translated-arabic` |
| machine-marks | `taste/ai-tells`, `taste/slop-english`, |
| | `machine-text-marks` |
| machine-marks-arabic | `machine-made-phrasing`, `ai-tells` |
| case-words | the case files named in its table |

Packs are under `skills/copywriter`, `skills/arabic-editor`,
`skills/taste`. Title and description figures: house limits in
`docs/standards/seo-geo-bans.md` item 87.

## What was tried

- `node tools/arabic-check.mjs clean-pool/websites/words/*.md` with
  `hunspell`: first run 30 findings (quotes, one brand in Arabic letters,
  one place name); after the mends, 0.
- Not tried: the Arabic gate (4me), a second Arabic reader, any client.
  The before-and-after pieces are our own writing, not a live test.

## The fresh reader

A Sonnet 5.6 sub-agent given only the `words/` folder and one invented
business: a family date shop in Madinat Zayed (own farm, date syrup,
three box sizes, WhatsApp orders, 9 to 9, sends across the UAE). It
wrote a first screen, a product page and an order form in English and
Arabic without asking anything, marked missing facts [CLIENT] and
invented none. Its first screen:

- "Our farm's dates" / "Date boxes and date syrup from our family shop in
  Madinat Zayed; we send boxes anywhere in the UAE." / "Order on
  WhatsApp" / "Open 9 am to 9 pm".
- «تمر من مزرعتنا» / «الطلب عبر WhatsApp» / «ساعات العمل من 9 صباحًا إلى
  9 مساءً».

It reported five gaps: headline length against two examples; a masculine
Arabic button against the address rule; no "sent" wording for a WhatsApp
hand-off; [CLIENT] "never shown" against the worked pieces; no Arabic
title limits. All five mended; the reader was not run again. Its Arabic
was not run through the checker.

## Second fresh reader, on the pages in `words/`

A new Sonnet 5.6 sub-agent read all sixteen pages of
`clean-pool/websites/words/` (index, one-thing, voice, first-screen,
sections, product-pages, buttons-forms, small-print, beside-pictures,
length, arabic, machine-marks, machine-marks-arabic, case-words, worked-1,
worked-2), with one invented business: a bicycle repair workshop in Al
Ain. It wrote all the copy without asking. It reported: no default Arabic
address form; the order of work missed four pages; blanks on a live page
not covered; descriptions hard to fill from few facts. All mended after
it read; not run again. Its copy, as written:

    # English

    ## 1. First screen

    Bike repair, home pickup

    Two mechanics fix punctures, brakes and gears, and we collect your bike
    from home anywhere in Al Ain.

    [Ask for pickup]

    Al Ain, 4 pm to 10 pm. Closed on [CLIENT].

    ## 2. Service page

    Title: Bicycle puncture repair in Al Ain, with home pickup
    Description: Flat tyre on your bicycle? We fix punctures and collect the
    bike from your home in Al Ain. Order by phone or WhatsApp, 4 pm to 10 pm.

    ### Puncture repair

    For a bicycle with a flat tyre.

    **What we do**
    [CLIENT: the steps of the repair, and whether a new tube is included]

    **What it costs**
    AED [CLIENT]. Pickup from home: [CLIENT: free, or the fee].

    **How long it takes**
    [CLIENT]

    **How it works**
    Call or message us between 4 pm and 10 pm. We collect the bike from your
    home in Al Ain. How it gets back to you: [CLIENT].

    [Ask for pickup]

    Phone [CLIENT]. Closed on [CLIENT].

    ## 3. Pickup form

    Your name
    Mobile (050 123 4567)
    Your area in Al Ain, so we know where to collect
    Home address
    What needs fixing? Puncture / Brakes / Gears / Not sure
    Anything else we should know? (optional)

    [Send on WhatsApp]

    Error: Enter a UAE mobile, such as 050 123 4567.

    Sent: Your message is ready in WhatsApp. Press send there.

    # العربية

    ## ١

    نصلح دراجتك الهوائية

    ميكانيكيان لإصلاح الثقوب والمكابح وناقل السرعات، ونستلم الدراجة من
    المنزل في أي مكان داخل مدينة العين.

    [طلب استلام الدراجة]

    العين، من 4 عصرًا إلى 10 مساءً. يوم الإغلاق: [CLIENT].

    ## ٢

    العنوان: إصلاح ثقوب الدراجات الهوائية في العين مع الاستلام
    الوصف: إطار دراجتك مثقوب؟ نصلح الثقب ونستلم الدراجة من منزلك داخل
    العين. الطلب بالهاتف أو عبر WhatsApp من 4 عصرًا إلى 10 مساءً.

    ### إصلاح ثقب الإطار

    للدراجة الهوائية ذات الإطار المثقوب.

    **ما نقوم به**
    [CLIENT]

    **السعر**
    [CLIENT] درهم. رسوم الاستلام من المنزل: [CLIENT].

    **مدة الإصلاح**
    [CLIENT]

    **خطوات الطلب**
    الاتصال أو المراسلة بين 4 عصرًا و10 مساءً، ثم نستلم الدراجة من المنزل
    داخل العين. طريقة إعادتها: [CLIENT].

    [طلب استلام الدراجة]

    الهاتف: [CLIENT]. يوم الإغلاق: [CLIENT].

    ## ٣

    الاسم
    رقم الهاتف المتحرك (050 123 4567)
    المنطقة في العين، لمعرفة مكان الاستلام
    عنوان المنزل
    ما العطل؟ ثقب في الإطار / المكابح / ناقل السرعات / غير معروف
    ملاحظات أخرى (اختياري)

    [الإرسال عبر WhatsApp]

    الخطأ: يرجى إدخال رقم هاتف متحرك إماراتي، مثل 050 123 4567.

    بعد الإرسال: رسالتكم جاهزة في WhatsApp. يرجى الضغط على زر الإرسال هناك.

## Third fresh reader, on the final text

The pages changed after the second reader, so the register refused three.
A new Sonnet 5.6 sub-agent read the sixteen pages as they are filed, with
one invented business (a laundry in Ras Al Khaimah), also mended one weak
line, and wrote everything without asking. No page was edited after it.
Still open, as it reported: the rules it is sent to lie outside `words/`;
`worked-1.md` uses the plural imperative where `arabic.md` prefers neutral
until the client chooses; `length.md` says an error is one sentence and an
example has two; no sample labels for a form that opens WhatsApp. Its
copy, as written (wrapped to fit):

    # English

    ## First screen
    Headline: Back tomorrow evening
    Line: We collect your laundry from home in the morning, then wash, iron
    and fold it, here in Ras Al Khaimah.
    Button: Order on WhatsApp
    Cue: Priced by item

    ## Service page
    Page title: Laundry collection in Ras Al Khaimah | [CLIENT]
    Description: We collect your laundry from home in the morning, wash,
    iron
    and fold it, and return it the next evening. Order on WhatsApp.

    # Collect-and-return wash
    For homes in Ras Al Khaimah that want laundry washed, ironed and folded
    without taking it anywhere.

    ## What you get
    - Collection from your home in the morning
    - Washing
    - Ironing
    - Folding
    - Return the next evening

    ## What it costs
    We price by item. Price list: [CLIENT]

    ## Before you order
    Areas we collect from: [CLIENT]
    Days and times: [CLIENT]
    What to have ready: [CLIENT]

    Button: Order on WhatsApp
    First message: Hello, I would like a laundry collection from my home in
    [area].

    ## Pickup form
    - Your name
    - Mobile (050 123 4567)
    - Area, so we know where to collect
    - Home address
    - Collection day
    - Note about your laundry (optional)

    Button: Prepare my WhatsApp order
    Consent: By sending this you let us contact you about this request.

    Error: Enter a UAE mobile, such as 050 123 4567.

    Sent: Your message is ready in WhatsApp. Press send there.

    ## Mended line
    Weak: "Elevate your wardrobe with our seamless, premium care — because
    you
    deserve the best."
    Mended: Collected in the morning, washed, ironed and folded, back the
    next
    evening.

    # العربية

    ## الشاشة الأولى
    العنوان: غسيلكم مساء الغد
    السطر: نستلم غسيلكم من المنزل صباحًا في رأس الخيمة، ثم نغسله ونكويه
    ونطويه.
    الزر: الطلب عبر WhatsApp
    المعلومة: السعر حسب القطعة

    ## صفحة الخدمة
    عنوان الصفحة: استلام الغسيل في رأس الخيمة | [CLIENT]
    الوصف: نستلم الغسيل من المنزل صباحًا، ونغسله ونكويه ونطويه، ثم نعيده
    مساء اليوم التالي. الطلب عبر WhatsApp.

    # غسيل مع الاستلام والتوصيل
    لمنازل رأس الخيمة: غسيل وكي وطي، من دون الحاجة إلى الخروج.

    ## ما تشمله الخدمة
    - الاستلام من المنزل صباحًا
    - الغسيل
    - الكي
    - الطي
    - الإعادة مساء اليوم التالي

    ## السعر
    حسب القطعة. قائمة الأسعار: [CLIENT]

    ## قبل الطلب
    مناطق الاستلام: [CLIENT]
    الأيام والمواعيد: [CLIENT]
    المطلوب تجهيزه: [CLIENT]

    الزر: الطلب عبر WhatsApp
    الرسالة الأولى: مرحبًا، أرغب في استلام الغسيل من منزلي في [المنطقة].

    ## نموذج الاستلام
    - الاسم
    - رقم الهاتف المتحرك (050 123 4567)
    - المنطقة، لنعرف مكان الاستلام
    - عنوان المنزل
    - يوم الاستلام
    - ملاحظة عن الغسيل (اختياري)

    الزر: تجهيز الطلب في WhatsApp
    الموافقة: بإرسال هذا الطلب توافقون على تواصلنا معكم بشأنه.

    الخطأ: يرجى إدخال رقم هاتف متحرك إماراتي، مثل 050 123 4567.

    بعد الإرسال: رسالتكم جاهزة في WhatsApp. يرجى الضغط على زر الإرسال هناك.

    ## السطر المعدّل
    نستلم الغسيل صباحًا، ونغسله ونكويه ونطويه، ثم نعيده مساء اليوم التالي.
