# Arabic gate queue

Every client-facing Arabic text that has no passing gate record
(LEDGER 4me), grouped, with the English beside it. Written by
`node tools/arabic-queue.mjs`; the paid gate is NOT run here.

## A. In the gated store (org/client-arabic/)

Run: `node tools/arabic-gate.mjs run client:<group> --job <job>`
then add the group to `org/client-arabic/gated.json`.

### rounds (3 lines, waiting)

- `rounds.included`
  EN: Two rounds of changes are included.
  AR: تشمل خدمتك جولتين من التعديلات.
- `rounds.used`
  EN: Both included rounds of changes are used, so we cannot take another
  change round on this order. Thank you for your understanding.
  AR: تم استخدام جولتَي التعديلات المشمولتين، لذلك لا يمكننا قبول جولة تعديل
  أخرى على هذا الطلب. شكرًا لتفهمك.
- `rounds.round`
  EN: Round {n} of {total}
  AR: الجولة {n} من {total}

### zip (8 lines, waiting)

- `zip.line`
  EN: This is your website. When you get a host, tell us and we will connect
  it for you.
  AR: هذا هو موقعك. عندما تحصل على استضافة، أخبرنا وسنربطه لك.
- `zip.inside`
  EN: What is inside:
  AR: محتويات الملف:
- `zip.index`
  EN: index.html and the pages: your website, ready to upload
  AR: index.html وبقية الصفحات: موقعك جاهز للرفع
- `zip.assets`
  EN: assets/: the pictures, fonts and scripts the pages use
  AR: assets/: الصور والخطوط والملفات التي تستخدمها الصفحات
- `zip.readme`
  EN: README.txt: this note
  AR: README.txt: هذه الملاحظة
- `zip.upload`
  EN: To put it online, upload every file to your host, keeping the folders as
  they are.
  AR: لنشره على الإنترنت، ارفع كل الملفات إلى استضافتك مع الإبقاء على المجلدات
  كما هي.
- `zip.delivery`
  EN: Your website {name} is finished. Download it from your order page.
  {line}
  AR: موقعك {name} جاهز. حمّله من صفحة طلبك. {line}
- `zip.reminder`
  EN: It has been {days} days since we delivered your website ({name}).
  Whenever you have a host, tell us and we will help you connect it. There is
  nothing else to do until then.
  AR: مرّت {days} يومًا على تسليم موقعك ({name}). متى حصلت على استضافة، أخبرنا
  وسنساعدك في ربط الموقع. لا شيء مطلوب منك قبل ذلك.

### live (2 lines, waiting)

- `live.live`
  EN: Your website is live at {domain}.
  AR: موقعك الإلكتروني متاح الآن على {domain}.
- `live.waiting`
  EN: We are still waiting for {domain} to point at your site. We keep
  checking and will tell you when it is live.
  AR: ما زلنا ننتظر أن يشير {domain} إلى موقعك. نواصل الفحص وسنخبرك عند ظهوره.

### hosting (3 lines, waiting)

- `hosting.access-title`
  EN: Give us access to your hosting
  AR: امنحنا صلاحية الوصول إلى الاستضافة
- `hosting.zip`
  EN: We deliver your finished website as a zip file, with a note in English
  and Arabic.
  AR: نسلّم موقعك الجاهز في ملف مضغوط (zip) مع ملاحظة بالعربية والإنجليزية.
- `hosting.link-up`
  EN: This is your website. When you get a host, tell us and we will connect
  it for you.
  AR: هذا هو موقعك. عندما تحصل على استضافة، أخبرنا وسنربطه لك.

### outside (1 line, waiting)

- `outside.line`
  EN: This is outside your order; it can be added as a new order.
  AR: هذا خارج نطاق طلبك؛ ويمكن إضافته كطلب جديد.

### delay (4 lines, waiting)

- `delay.website`
  EN: your website
  AR: موقعك الإلكتروني
- `delay.report`
  EN: your results report
  AR: تقرير نتائجك
- `delay.work`
  EN: your marketing work
  AR: أعمالك التسويقية
- `delay.message`
  EN: There is a short delay with {what}. We are on it and expect to be back
  on track by {by}.
  AR: هناك تأخير بسيط في {what}. نعمل على حله ونتوقع العودة إلى المسار الصحيح
  بحلول {by}.

### refusal (15 lines, waiting)

- `refusal.council.core-hash`
  EN: We are checking your brief once more before we begin.
  AR: نراجع ملخص مشروعكم مرة أخرى قبل أن نبدأ.
- `refusal.council.statements-few`
  EN: We need a few more ideas before we start.
  AR: نحتاج إلى بضع أفكار إضافية قبل أن نبدأ العمل.
- `refusal.council.cheap-seat`
  EN: We are lining up our strongest team. It starts shortly.
  AR: نعدّ أقوى فريق لدينا، وسيبدأ العمل قريبًا.
- `refusal.council.scope`
  EN: One part of the brief needs a small fix. We will sort it.
  AR: يحتاج جزء من الطلب إلى تعديل بسيط، وسنتولى الأمر.
- `refusal.council.members-few`
  EN: Your work is waiting for the full team. It starts shortly.
  AR: يتطلب عملكم اكتمال الفريق، وسيبدأ قريبًا.
- `refusal.council.models-few`
  EN: We are lining up the right experts. It starts shortly.
  AR: نعدّ الخبراء المناسبين، وسيبدأ العمل قريبًا.
- `refusal.council.brand`
  EN: We need to confirm your logo and colours first.
  AR: نحتاج أولًا إلى تأكيد الشعار والألوان لديكم.
- `refusal.send.clean-original`
  EN: Until you pay and approve, you see a marked preview.
  AR: قبل السداد والاعتماد، ستشاهدون نسخة معاينة عليها علامتنا.
- `refusal.send.not-paid`
  EN: Your order is not paid yet. The final file follows.
  AR: لم يتم سداد الطلب بعد، وسيصلكم الملف النهائي بعد ذلك.
- `refusal.send.not-approved`
  EN: Please approve the picture first. Then you get the file.
  AR: يُرجى اعتماد الصورة أولًا، ثم يصلكم الملف.
- `refusal.signoff.signed`
  EN: This is already approved. Thank you.
  AR: تم اعتماده من قبل. شكرًا لكم.
- `refusal.signoff.not-awaiting`
  EN: This is not waiting for your approval right now.
  AR: هذا ما ينتظر اعتمادكم حاليًا.
- `refusal.signoff.no-word`
  EN: To approve, please type the confirming word.
  AR: للاعتماد، اكتبوا كلمة التأكيد.
- `refusal.signoff.wrong-word`
  EN: That is not the confirming word. Please try again.
  AR: هذه ليست كلمة التأكيد، يُرجى المحاولة مرة أخرى.
- `refusal.signoff.self-signed`
  EN: Only you can approve this.
  AR: الاعتماد منكم أنتم فقط.

### order (26 lines, waiting)

- `order.step.intake`
  EN: tell us about your business in the short chat
  AR: أخبرنا عن عملك في المحادثة القصيرة
- `order.step.logo-job`
  EN: approve your logo
  AR: اعتمد شعارك
- `order.step.owner-go`
  EN: choose the website concept you like best
  AR: اختر تصميم الموقع الذي يعجبك أكثر
- `order.step.pick`
  EN: choose the website concept you like best
  AR: اختر تصميم الموقع الذي يعجبك أكثر
- `order.step.website-motion-choice`
  EN: choose how much movement the site has
  AR: اختر مقدار الحركة في الموقع
- `order.step.payment`
  EN: complete the payment so we can build your site
  AR: أكمل الدفع لنبدأ ببناء موقعك
- `order.step.approve`
  EN: check the site and give your final approval
  AR: راجع الموقع واعتمده نهائيًا
- `order.step.hosting`
  EN: share your hosting details so we can publish
  AR: شاركنا تفاصيل الاستضافة لننشر الموقع
- `order.step.launch`
  EN: confirm the date you want the site to go live
  AR: أكد موعد إطلاق الموقع
- `order.auto.floor-guidelines`
  EN: the design groundwork
  AR: أساس التصميم
- `order.auto.council-record`
  EN: the design direction
  AR: اتجاه التصميم
- `order.auto.website-concept`
  EN: your website concepts
  AR: تصاميم موقعك
- `order.auto.concept-preview`
  EN: the concept previews
  AR: معاينات التصاميم
- `order.auto.website-concept-pictures`
  EN: the concept pictures
  AR: صور التصاميم
- `order.auto.website-visuals`
  EN: your site visuals
  AR: عناصر موقعك المرئية
- `order.auto.website-design`
  EN: your site design
  AR: تصميم موقعك
- `order.auto.website-motion`
  EN: the movement on your site
  AR: الحركة في موقعك
- `order.auto.website-build`
  EN: your website
  AR: موقعك
- `order.ask-default`
  EN: take the next step
  AR: نحتاج منك الخطوة التالية
- `order.what-default`
  EN: your website
  AR: موقعك
- `order.working`
  EN: We are now working on {what}. Expect it by {by}.
  AR: نعمل الآن على {what}. موعد التسليم المتوقع: {by}.
- `order.needs-you`
  EN: Your turn: please {step}. We carry on within a day of your reply, and
  expect to finish by {by}.
  AR: دورك الآن: {step}. نكمل خلال يوم من ردك، ونتوقع الانتهاء بحلول {by}.
- `order.remind`
  EN: A friendly reminder: we are waiting for you to {step}.
  AR: تذكير لطيف: ننتظر منك: {step}.
- `order.remind-second`
  EN: A friendly reminder (our second): we are waiting for you to {step}.
  AR: تذكير لطيف (الثاني): ننتظر منك: {step}.
- `order.parked`
  EN: We have paused your website order because we have not heard from you.
  Reply whenever you are ready and we will pick up where we left off.
  AR: أوقفنا طلب موقعك مؤقتًا لأننا لم نسمع منك. ردّ علينا متى كنت جاهزًا
  وسنكمل من حيث توقفنا.
- `order.finished`
  EN: Your website is complete. Thank you for working with us.
  AR: اكتمل موقعك. شكرًا لتعاونك معنا.

## B. In the app messages (apps/web/src/messages/)

161 lines sit in gated parts; 954 lines sit in parts with no gate record at
all and are served as they are. Lines per part:

- app: 42
- appBrief: 15
- appConcepts: 27
- client: 2
- costs: 38
- docKeys: 5
- firstShot: 24
- health: 73
- me.account: 6
- me.agent: 2
- me.ask: 6
- me.chat: 18
- me.connect: 13
- me.figures: 117
- me.home: 12
- me.jobProgress: 33
- me.kept: 1
- me.money: 26
- me.orders: 16
- me.piece: 30
- me.plan: 13
- me.questions: 14
- me.revise: 20
- me.setup: 84
- me.tabs: 8
- me.thread: 25
- me.tier: 9
- me.waiting: 11
- operator: 84
- refusal: 32
- services: 3
- shell: 8
- signIn: 26
- signup: 58
- standing: 12
- states: 8
- titles: 25
- unsubscribe: 8

### B1. Named in apps/web/arabic-attest.md as awaiting the gate

- `me.waiting.otherTitle`
  EN: An approval waits for you
  AR: اعتماد ينتظرك
- `me.figures.posts.title`
  EN: Each post
  AR: كل منشور
- `me.figures.posts.lead`
  EN: Each post, its figures, and how it compares with usual.
  AR: كل منشور بأرقامه ومقارنته بالمعتاد لديك.
- `me.figures.posts.none`
  EN: No posts yet. They appear here after the first post is out.
  AR: لا منشورات بعد. تظهر هنا بعد نشر أول منشور.
- `me.figures.heroPath`
  EN: the path is {low} to {high}
  AR: المسار من {low} إلى {high}
- `me.chat.agent`
  EN: Onboarding agent
  AR: وكيل الاستقبال
- `me.chat.you`
  EN: You
  AR: أنت
- `me.chat.attach`
  EN: Attach photos or files
  AR: أرفق صوراً أو ملفات
- `me.questions.groups.business`
  EN: Your business
  AR: عملك
- `me.questions.groups.people`
  EN: People and roles
  AR: الأشخاص والأدوار
- `me.questions.groups.money`
  EN: Money and budget
  AR: المال والميزانية
- `me.questions.groups.customers`
  EN: Your customers
  AR: عملاؤك
- `me.questions.groups.access`
  EN: Access and accounts
  AR: الوصول والحسابات
- `me.money.line.present.picture post`
  EN: Picture post
  AR: منشور بصورة
- `me.money.line.present.carousel post`
  EN: Carousel post
  AR: منشور متعدد الصور
- `me.money.line.present.reel`
  EN: Reel
  AR: فيديو قصير (ريلز)
- `me.money.line.present.short film`
  EN: Short film
  AR: فيلم قصير
- `me.money.line.present.story`
  EN: Story
  AR: ستوري
- `me.money.line.present.creator-style film`
  EN: Creator-style film
  AR: فيلم بأسلوب صنّاع المحتوى
- `me.money.line.piece`
  EN: {present} on {platform}
  AR: {present} على {platform}
- `me.money.line.pieceSeconds`
  EN: {present} on {platform}, {n} seconds
  AR: {present} على {platform}، {n} ثانية
- `me.money.line.boosting`
  EN: Boosting of published pieces
  AR: ترويج المنشورات المنشورة
- `me.money.line.study`
  EN: Study of your business and its recommendation
  AR: دراسة عملك وتوصيتها
- `me.plan.yours`
  EN: Your tier
  AR: باقتك
- `me.plan.perPackage`
  EN: for one package
  AR: للباقة الواحدة
- `me.jobProgress.title`
  EN: Where your site is
  AR: أين وصل موقعك
- `me.jobProgress.done`
  EN: done
  AR: تم
- `me.jobProgress.expected`
  EN: Expected by {date}
  AR: المتوقع بحلول {date}
- `me.jobProgress.stage.paid`
  EN: Paid
  AR: تم الدفع
- `me.jobProgress.stage.designing`
  EN: Designing
  AR: التصميم
- `me.jobProgress.stage.building`
  EN: Building
  AR: البناء
- `me.jobProgress.stage.checking`
  EN: Checking
  AR: الفحص
- `me.jobProgress.stage.ready`
  EN: Ready for you
  AR: جاهز لك
- `me.jobProgress.stage.live`
  EN: Live
  AR: منشور
- `me.jobProgress.note.paid`
  EN: Your order is paid. Thank you.
  AR: تم دفع طلبك. شكرًا لك.
- `me.jobProgress.note.designing`
  EN: We are planning the pages, words and pictures.
  AR: نخطط للصفحات والنصوص والصور.
- `me.jobProgress.note.building`
  EN: We are building your site now.
  AR: نبني موقعك الآن.
- `me.jobProgress.note.checking`
  EN: We are testing your site on phones and computers.
  AR: نختبر موقعك على الهواتف والحواسيب.
- `me.jobProgress.note.ready`
  EN: Your site is ready. Look at it, then ask for changes.
  AR: موقعك جاهز. شاهده، ثم اطلب تعديلًا أو وافق.
- `me.jobProgress.note.live`
  EN: Your site is live.
  AR: موقعك منشور.
- `me.jobProgress.staging.title`
  EN: Your site on a private link
  AR: موقعك على رابط خاص
- `me.jobProgress.staging.lead`
  EN: Only you can open this copy. It is not your live site.
  AR: أنت وحدك تفتح هذه النسخة. ليست موقعك المنشور.
- `me.jobProgress.staging.open`
  EN: Open your site in a new tab
  AR: افتح موقعك في تبويب جديد
- `me.jobProgress.staging.phone`
  EN: Phone
  AR: الهاتف
- `me.jobProgress.staging.desktop`
  EN: Computer
  AR: الحاسوب
- `me.jobProgress.staging.english`
  EN: English
  AR: الإنجليزية
- `me.jobProgress.staging.arabic`
  EN: Arabic
  AR: العربية
- `me.jobProgress.staging.frame`
  EN: Preview of your site
  AR: معاينة موقعك
- `me.jobProgress.staging.note`
  EN: You may be asked for the review login. Or open the link.
  AR: قد يُطلب منك دخول المعاينة. أو افتح الرابط.
- `me.jobProgress.quality.title`
  EN: Quality check
  AR: فحص الجودة
- `me.jobProgress.quality.lead`
  EN: What we tested before showing you your site.
  AR: ما اختبرناه قبل أن نعرض عليك موقعك.
- `me.jobProgress.quality.check.devices`
  EN: Looks right on phones, tablets and computers
  AR: يظهر بشكل صحيح على الهواتف واللوحات والحواسيب
- `me.jobProgress.quality.check.arabic`
  EN: Arabic and English pages read in the right direction
  AR: الصفحات العربية والإنجليزية تُقرأ بالاتجاه الصحيح
- `me.jobProgress.quality.check.forms`
  EN: Forms send and reach us
  AR: النماذج تُرسل وتصلنا
- `me.jobProgress.quality.check.speed`
  EN: Pages load quickly
  AR: الصفحات تُحمَّل بسرعة
- `me.jobProgress.quality.check.links`
  EN: Links, phone and WhatsApp buttons work
  AR: الروابط وأزرار الهاتف وواتساب تعمل
- `me.jobProgress.quality.check.mail`
  EN: Email records are set up
  AR: سجلات البريد الإلكتروني مضبوطة
- `me.jobProgress.quality.check.access`
  EN: Works with a keyboard, zoom and screen readers
  AR: يعمل بلوحة المفاتيح والتكبير وقارئات الشاشة
- `titles.operator`
  EN: Clients
  AR: العملاء
- `titles.operatorOrders`
  EN: Orders
  AR: الطلبات
- `titles.operatorCosts`
  EN: Costs
  AR: التكاليف
- `titles.operatorStanding`
  EN: Standing
  AR: الوضع
- `titles.operatorStandingClient`
  EN: Client figures
  AR: أرقام العميل
- `titles.operatorHealth`
  EN: Health
  AR: السلامة
- `titles.operatorHealthClient`
  EN: Health of a client
  AR: سلامة عميل
- `titles.invoicesClient`
  EN: Invoices
  AR: الفواتير
- `titles.signUp`
  EN: Sign up
  AR: إنشاء حساب
- `titles.unsubscribeId`
  EN: Unsubscribe
  AR: إلغاء الاشتراك
- `titles.signIn`
  EN: Sign in
  AR: تسجيل الدخول
- `titles.checkoutClient`
  EN: Choose and pay
  AR: الاختيار والدفع
- `titles.checkoutHostedSession`
  EN: Payment page
  AR: صفحة الدفع
- `titles.clientOrders`
  EN: Orders and invoices
  AR: الطلبات والفواتير
- `titles.clientJob`
  EN: Your website job
  AR: مهمة موقعك
- `titles.clientPlan`
  EN: Your plan
  AR: خطتك
- `titles.clientConnectId`
  EN: Connect
  AR: الربط
- `titles.clientFigures`
  EN: My figures
  AR: أرقامي
- `titles.clientWaiting`
  EN: What waits for me
  AR: ما ينتظرني
- `titles.clientChat`
  EN: Chat about your website
  AR: محادثة عن موقعك
- `titles.clientQuestions`
  EN: Questions
  AR: الأسئلة
- `titles.clientSetup`
  EN: Set-up
  AR: الإعداد
- `titles.operatorFirstShot`
  EN: First shot
  AR: المحاولة الأولى
- `titles.operatorChanges`
  EN: Orders for change
  AR: أوامر التغيير
- `titles.clientAccount`
  EN: Your account
  AR: حسابك

### B2. A gated part whose record is stale

signup.checkout: the record (filed 2026-12-17) has 50 lines; the
text now has 52. `signup.checkout.days` and `.start` (labels of
the checkout form) were added after it. Run the gate on
`messages:ar:signup.checkout` again; nothing else changed.

- `signup.checkout.days`
  EN: How many days it runs
  AR: عدد أيام التنفيذ
- `signup.checkout.start`
  EN: The day your plan starts
  AR: اليوم الذي تبدأ فيه خطتك

## C. Still written in code

Each group is moved into org/client-arabic/ and then gated.
Queued by tools/lib/arabic-scope.mjs. The English is the nearest
English text in the same file (a reading aid, not a guarantee).
Large site sets are gated per site, not per string.

### app pages and labels (not edited here) (94 strings in 6 files)

- `apps/web/src/app/client/setup/page.tsx`: 4 strings
    What to expect | اختياراتك
    What to expect | حفظ الاختيارات
    What to expect | ما نطلب ربطه أو تسليمه
    What to expect | ما يمكن توقعه
- `apps/web/src/app/gallery/copy.ts`: 85 strings
    We will tell you when it is ready. | Aisha Rahman, Omar, نورة العلي
    We will tell you when it is ready. | معرض المكوّنات
    We will tell you when it is ready. | كل مكوّنات التطبيق في مكان واحد. بدّل
    اللغة من الأعلى.
    We will tell you when it is ready. | الخطوط
    We will tell you when it is ready. | الألوان
    We will tell you when it is ready. | الأزرار
    We will tell you when it is ready. | الحقول
    We will tell you when it is ready. | البطاقات والحالات
    We will tell you when it is ready. | التقدّم والسجل
    (none) | الفارغ والتحميل
    (none) | التبويبات
    (none) | النافذة والتنبيه
    (none) | الصور الرمزية
    (none) | اللغة
    (none) | تسويقك، في حركة
    (none) | شهرك الأول
    (none) | منشورات هذا الأسبوع
    (none) | إنستغرام، ثلاثة منشورات
    (none) | منشورات وفيديوهات وإعلانات تُصمَّم لنشاطك ولمدينتك.
    (none) | توافق على كل قطعة قبل نشرها. التعديلات مجانية مرّتين.
    (none) | أُرسل يوم الثلاثاء الساعة ٩:٣٠.
    (none) | المسودة ٢ من ٣
    (none) | موافقة
    (none) | طلب تعديل
    (none) | تخطّي
    (none) | إلغاء الطلب
    (none) | جارٍ الإرسال
    (none) | صغير
    (none) | متابعة
    (none) | اسم النشاط
    (none) | كما سيظهر على منشوراتك.
    (none) | البريد الإلكتروني
    (none) | اكتب عنوان بريد إلكتروني.
    (none) | ما الذي نحتاج أن نعرفه؟
    (none) | حدّثنا عن عملائك
    (none) | عرض الربيع
    (none) | ٣ منشورات، فيديو واحد
    (none) | جاهز لمراجعتك.
    (none) | تم التسليم
    (none) | بانتظارك
    (none) | متأخر
    (none) | قيد المراجعة
    (none) | جديد
    (none) | مسودة
    (none) | قيد العمل
    (none) | تقدّم الطلب
    (none) | الآن
    (none) | استلمنا الملخّص
    (none) | الإثنين
    (none) | المسودات الأولى
    (none) | نكتب منشوراتك الآن
    (none) | مراجعتك
    (none) | تشمل جولتين من التعديل
    (none) | التسليم
    (none) | جدولة المنشورات
    (none) | السجل
    (none) | أُرسلت المسودة ١ للمراجعة
    (none) | ٣ منشورات، فيديو واحد
    (none) | طلبتَ تعديلاً
    (none) | نبرة أخفّ في المنشور الثاني
    (none) | استلمنا الملخّص
    (none) | لا طلبات بعد
    (none) | ابدأ بملخّص وتصلك أولى المسودات خلال يوم.
    (none) | ابدأ طلباً
    (none) | جارٍ التحميل
    (none) | المنشورات
    (none) | الفيديوهات
    (none) | الإعلانات
    (none) | نوع المحتوى
    (none) | ثلاثة منشورات جاهزة.
    (none) | فيديو واحد قيد العمل.
    (none) | لا إعلانات في هذا الطلب.
    (none) | فتح النافذة
    (none) | طلب تعديل
    (none) | اكتب ما تريد تغييره. جولتان مشمولتان.
    (none) | إغلاق
    (none) | إرسال
    (none) | إلغاء
    (none) | إظهار تنبيه
    (none) | أُرسل للمراجعة
    (none) | سنخبرك عندما يصبح جاهزاً.
    (none) | تراجع
    (none) | إخفاء
    (none) | عائشة الرحمن، Omar، نورة العلي
    (none) | اللغة
- `apps/web/src/app/owner/reports/page.tsx`: 1 strings
    text-2xl font-semibold tracking-tight | التقارير
- `apps/web/src/components/app/language-switch.tsx`: 1 strings
    (none) | العربية
- `apps/web/src/components/lang-switch.tsx`: 1 strings
    hidden sm:inline | العربية
- `apps/web/src/lib/pwa.ts`: 2 strings
    MubinFlow - Marketing | مبين فلو - التسويق
    MubinFlow - Marketing | مبين فلو

### intake questions and options (520 strings in 14 files)

- `org/intake/conversion.json`: 43 strings
- `org/intake/email-and-messaging.json`: 44 strings
- `org/intake/logo-identity.json`: 49 strings
- `org/intake/organic-social.json`: 46 strings
- `org/intake/paid-search.json`: 44 strings
- `org/intake/paid-social.json`: 47 strings
- `org/intake/paid.json`: 47 strings
- `org/intake/search-keywords.json`: 43 strings
- `org/intake/search-optimisation.json`: 49 strings
- `org/intake/website.json`: 53 strings
- `org/services.json`: 13 strings
- `packages/contract/src/marketing-product-client.ts`: 25 strings
- `packages/contract/src/marketing-product.ts`: 13 strings
- `packages/engine/src/marketing/expectation.ts`: 4 strings

### messages the flow tools write (6 strings in 2 files)

- `tools/lib/client-questions.mjs`: 5 strings
    \nSome of our work waits for your answer. | \nيتوقف جزء من عملنا على
    إجابتكم.
    Gentle reminder, still waiting for you.\n | تذكير لطيف: لا يزال هذا السؤال
    بانتظار ردكم.\n
    Reply in your own words. | اختاروا إجابة بنقرة واحدة، أو اكتبوا ردكم 
    Reply in your own words. | بكلماتكم.
    Reply in your own words. | اكتبوا ردكم بكلماتكم.
- `tools/lib/watermark.mjs`: 1 strings
    (none) | مبين فلو · معاينة

### notices and reminders to clients (32 strings in 2 files)

- `apps/web/src/lib/notify-words.ts`: 24 strings
    Something is still waiting for you. | تصاميمك جاهزة
    Something is still waiting for you. | ألقِ نظرة واختر التصميم الذي يعجبك.
    Something is still waiting for you. | نحتاج إجابة واحدة منك
    Something is still waiting for you. | هناك سؤال ينتظرك حتى يستمر العمل.
    Something is still waiting for you. | ملخص مشروعك جاهز للاعتماد
    (none) | اقرأه وأكّد، ثم نبدأ العمل.
    (none) | اكتملت جولة التعديلات
    (none) | اطّلع على ما تغيّر وأخبرنا إن كان مناسباً.
    (none) | موقعك جاهز للتحميل
    (none) | يصلك ملفاً مضغوطاً مع خطوات بسيطة لنشره.
    (none) | موقعك أصبح مباشراً
    (none) | الموقع متاح الآن للجميع. تفضّل بزيارته.
    (none) | تذكير بسيط
    (none) | ما زال هناك أمر ينتظرك.
    Mark all read | أخبرني عندما يحتاج أمر إلى انتباهي
    Mark all read | الإشعارات مفعّلة
    Mark all read | تفعيل الإشعارات
    Mark all read | جارٍ التفعيل...
    Mark all read | الإشعارات محظورة في هذا المتصفح. 
    Mark all read | اسمح بها من إعدادات الموقع.
    Mark all read | هذا المتصفح لا يعرض الإشعارات.
    Mark all read | الإشعارات
    Mark all read | لا جديد.
    Mark all read | تعليم الكل كمقروء
- `packages/site-deploy/src/scheduler-words.ts`: 8 strings
    reply to our last question | الرد على سؤالنا الأخير
    reply to our last question | مرة كل يوم إلى أن يتم ذلك.
    To go ahead, please place a new order. | تم إغلاق طلبك: لم نتلقَّ ردًّا
    منك منذ 30 يومًا من تاريخ الدفع. 
    To go ahead, please place a new order. | وكما تنص الشروط، لا يوجد استرداد
    للمبلغ. للمتابعة، يرجى تقديم 
    To go ahead, please place a new order. | طلب جديد.
    and tell us. A senior member of our team will read your answer. | لقد
    استخدمتَ جولتَي التعديل ولم يصلنا اعتمادك. ما المشكلة 
    and tell us. A senior member of our team will read your answer. |
    بالتحديد؟ نرجو أن تردّ علينا وتخبرنا بها. سيقرأ ردَّك أحد كبار 
    and tell us. A senior member of our team will read your answer. | العاملين
    في فريقنا.

### printed deliverables (200 strings in 8 files)

- `packages/brand-kit/src/guide-ar.ts`: 106 strings
- `packages/business-kit/src/forms-commercial.ts`: 3 strings
- `packages/business-kit/src/forms-labels.ts`: 18 strings
- `packages/business-kit/src/forms-letter.ts`: 1 strings
- `packages/business-kit/src/labels.ts`: 30 strings
- `packages/email-build/src/footer.ts`: 1 strings
- `packages/signup/src/invoice.ts`: 17 strings
- `packages/signup/src/terms-plain.ts`: 24 strings

### sector, city and occasion names (329 strings in 9 files)

- `packages/engine/src/marketing/gulf-calendar-data.ts`: 12 strings
- `packages/field-library/src/cities.ts`: 15 strings
- `packages/field-library/src/grade.ts`: 4 strings
- `packages/field-library/src/map/food.ts`: 37 strings
- `packages/field-library/src/map/health.ts`: 59 strings
- `packages/field-library/src/map/kinds.ts`: 51 strings
- `packages/field-library/src/map/property-auto.ts`: 42 strings
- `packages/field-library/src/map/retail.ts`: 36 strings
- `packages/field-library/src/map/services.ts`: 73 strings

### site templates and samples (1270 strings in 27 files)

- `packages/page-templates/src/copy-ai.ts`: 90 strings
- `packages/page-templates/src/copy-clinic.ts`: 97 strings
- `packages/page-templates/src/copy-heads.ts`: 28 strings
- `packages/page-templates/src/copy-shop.ts`: 89 strings
- `packages/page-templates/src/copy-trade.ts`: 80 strings
- `packages/proof-cafe/src/content.ts`: 120 strings
- `packages/proof-clinic/src/content-core.ts`: 20 strings
- `packages/proof-clinic/src/content-data.ts`: 32 strings
- `packages/proof-clinic/src/content-form.ts`: 30 strings
- `packages/proof-clinic/src/content-home.ts`: 23 strings
- `packages/proof-clinic/src/content-pages.ts`: 17 strings
- `packages/proof-clinic/src/layout.ts`: 0 strings
- `packages/proof-clinic/src/validate.ts`: 2 strings
- `packages/proof-gpu/src/content.ts`: 68 strings
- `packages/proof-gpu/src/page.ts`: 0 strings
- `packages/proof-law/src/content-article.ts`: 52 strings
- `packages/proof-law/src/content-common.ts`: 20 strings
- `packages/proof-law/src/content-expertise.ts`: 8 strings
- `packages/proof-law/src/content-home.ts`: 69 strings
- `packages/proof-law/src/content-redline.ts`: 12 strings
- `packages/proof-scroll/src/copy.ts`: 31 strings
- `packages/site-editor/src/i18n.ts`: 33 strings
- `packages/site-editor/src/page.ts`: 1 strings
- `packages/site-runtime/src/consent/texts.ts`: 20 strings
- `packages/ui-library/src/samples-ar.ts`: 296 strings
- `packages/ui-library/src/samples.ts`: 1 strings
- `packages/ui-library/src/strings.ts`: 31 strings
