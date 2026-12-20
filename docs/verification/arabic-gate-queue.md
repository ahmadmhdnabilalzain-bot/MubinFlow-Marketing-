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

### zip (9 lines, waiting)

- `zip.line`
  EN: This is your website. The guide folder shows, step by step, how to put
  it online with your own domain name and hosting. For any question, contact
  support.
  AR: هذا هو موقعك. يبيّن لك مجلد الدليل خطوة بعد خطوة كيف تنشره على الإنترنت
  باسم نطاقك واستضافتك الخاصين بك. ولأي سؤال تواصل مع الدعم.
- `zip.inside`
  EN: What is inside:
  AR: محتويات الملف:
- `zip.index`
  EN: index.html and the pages: your website, ready to upload
  AR: ‏index.html وبقية الصفحات: موقعك جاهز للرفع
- `zip.assets`
  EN: assets/: the pictures, fonts and scripts the pages use
  AR: ‏assets/: الصور والخطوط والملفات التي تستخدمها الصفحات
- `zip.readme`
  EN: README.txt: this note
  AR: ‏README.txt: هذه الملاحظة
- `zip.guide`
  EN: guide/index.html: how to put your website online, step by step, with any
  domain name provider and host
  AR: ‏guide/index.html: كيف تنشر موقعك على الإنترنت خطوة بعد خطوة، مع أي
  مزوّد لأسماء النطاقات والاستضافة
- `zip.upload`
  EN: To put it online, upload every file except the guide folder and this
  note to your host, keeping the folders as they are. Open guide/index.html
  first: it shows you how.
  AR: لنشره على الإنترنت، ارفع كل الملفات إلى استضافتك باستثناء المجلد guide
  وهذه الملاحظة، مع الإبقاء على المجلدات كما هي. افتح guide/index.html أولاً؛
  فهو يبيّن لك الطريقة.
- `zip.delivery`
  EN: Your website {name} is finished. Download it from your order page.
  {line}
  AR: موقعك {name} جاهز. حمّله من صفحة طلبك. {line}
- `zip.reminder`
  EN: It has been {days} days since we delivered your website ({name}). When
  you have your own domain name and hosting, the guide in your zip shows every
  step. For any question, contact support. There is nothing else to do until
  then.
  AR: مرّت {days} يومًا على تسليم موقعك ({name}). متى أصبح لديك اسم نطاق
  واستضافة خاصان بك، فإن الدليل في الملف المضغوط يبيّن كل خطوة. ولأي سؤال
  تواصل مع الدعم. لا شيء مطلوب منك قبل ذلك.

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
  EN: Your zip holds a guide folder: open guide/index.html. You buy your own
  domain name and hosting from the provider you choose, and the guide takes
  you through it step by step.
  AR: يضم الملف المضغوط مجلد الدليل: افتح guide/index.html. تشتري أنت اسم
  نطاقك واستضافتك من الجهة التي تختارها، ويرشدك الدليل إلى ذلك خطوة بعد خطوة.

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

### order (27 lines, waiting)

- `order.step.intake`
  EN: tell us about your business in the short chat
  AR: أخبرنا عن عملك في المحادثة القصيرة
- `order.step.logo-job`
  EN: approve your logo
  AR: اعتمد شعارك
- `order.step.pick`
  EN: choose the website concept you like best
  AR: اختر تصميم الموقع الذي يعجبك أكثر
- `order.step.website-motion-choice`
  EN: choose how much movement the site has
  AR: اختر مقدار الحركة في الموقع
- `order.step.brief-confirm`
  EN: read your brief and confirm it
  AR: اقرأ ملخص طلبك وأكّد صحته
- `order.step.payment`
  EN: pay in full, so the design work can start
  AR: أكمل الدفع كاملًا ليبدأ العمل على التصميم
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
- `order.pick-locked`
  EN: You picked your concept. You can change it for five minutes (until
  {time} UTC); then we start building.
  AR: اخترت تصميمك. يمكنك تغييره خلال خمس دقائق (حتى {time} UTC)، ثم نبدأ
  البناء.

### piece (2 lines, waiting)

- `piece.preview`
  EN: A new piece is ready. Sign in to see it, then approve it or send your
  comments. You have one free revision of each piece. If we hear nothing in
  {hours} hours, we approve it.
  AR: مادة جديدة جاهزة. سجّل الدخول لمعاينتها ثم اعتمدها أو أرسل ملاحظاتك. لك
  تعديل واحد مجاني لكل مادة. إن لم نسمع منك خلال {hours} ساعة نعتمدها.
- `piece.reminder`
  EN: A reminder: a piece is waiting for you. Sign in to approve it or send
  your comments. After {hours} hours of silence we approve it.
  AR: تذكير: هناك مادة بانتظارك. سجّل الدخول لاعتمادها أو إرسال ملاحظاتك. بعد
  {hours} ساعة من الصمت نعتمدها.

### search (178 lines, waiting)

- `search.title.home-unreachable`
  EN: The home page could not be read
  AR: تعذّر فتح الصفحة الرئيسية
- `search.fix.home-unreachable`
  EN: Restore the home page; nothing else can be judged until it loads.
  AR: أعد الصفحة الرئيسية للعمل؛ لا يمكن تقييم أي شيء قبل أن تُفتح.
- `search.title.page-error`
  EN: Pages that return an error
  AR: صفحات تُرجع خطأً
- `search.fix.page-error`
  EN: Restore each page, or redirect it to the page that replaced it.
  AR: أعد كل صفحة للعمل، أو حوّلها إلى الصفحة التي حلّت محلها.
- `search.title.broken-link`
  EN: Internal links that lead nowhere
  AR: روابط داخلية تؤدي إلى لا شيء
- `search.fix.broken-link`
  EN: Fix or remove each link, or redirect the old address.
  AR: أصلح كل رابط أو احذفه، أو حوّل العنوان القديم.
- `search.title.redirect-chain`
  EN: Redirect chains of two or more hops
  AR: سلاسل تحويل من خطوتين أو أكثر
- `search.fix.redirect-chain`
  EN: Link straight to the final address; make old addresses redirect once.
  AR: اربط مباشرة بالعنوان النهائي، واجعل العناوين القديمة تتحوّل مرة واحدة.
- `search.title.redirect-loop`
  EN: Redirects that loop forever
  AR: تحويلات تدور بلا نهاية
- `search.fix.redirect-loop`
  EN: Break the loop: each old address must end at one live page.
  AR: اكسر الحلقة: يجب أن ينتهي كل عنوان قديم عند صفحة واحدة حيّة.
- `search.title.redirect-temporary`
  EN: Temporary redirects (302, 303, 307)
  AR: تحويلات مؤقتة (302 و303 و307)
- `search.fix.redirect-temporary`
  EN: Use a 301 or 308 where the move is permanent.
  AR: استخدم 301 أو 308 حيث يكون الانتقال دائماً.
- `search.title.soft-404`
  EN: Missing pages that answer 200
  AR: صفحات مفقودة تردّ بالرمز 200
- `search.fix.soft-404`
  EN: Return a real 404 or 410, or restore or redirect the page.
  AR: أرجع 404 أو 410 حقيقياً، أو أعد الصفحة أو حوّلها.
- `search.title.soft-404-probe`
  EN: Any address answers 200
  AR: أي عنوان يردّ بالرمز 200
- `search.fix.soft-404-probe`
  EN: Make unknown addresses return 404; the server hides every error.
  AR: اجعل العناوين المجهولة تُرجع 404؛ الخادم يُخفي كل الأخطاء.
- `search.title.orphan-page`
  EN: Pages in the sitemap no page links to
  AR: صفحات في خريطة الموقع لا تربط بها صفحة
- `search.fix.orphan-page`
  EN: Link to each from a page that fits, or drop it from the sitemap.
  AR: اربط بكل صفحة من صفحة مناسبة، أو احذفها من خريطة الموقع.
- `search.title.no-https-redirect`
  EN: The http address does not move to https
  AR: عنوان http لا ينتقل إلى https
- `search.fix.no-https-redirect`
  EN: Redirect every http address to its https twin with a 301.
  AR: حوّل كل عنوان http إلى نظيره https بتحويل 301.
- `search.title.robots-blocks-all`
  EN: robots.txt blocks every crawler
  AR: ملف robots.txt يمنع كل الزواحف
- `search.fix.robots-blocks-all`
  EN: Remove the blanket Disallow unless the site is meant to be hidden.
  AR: احذف المنع الشامل إلا إذا كان الموقع مقصوداً أن يكون مخفياً.
- `search.title.robots-unreachable`
  EN: robots.txt could not be read
  AR: تعذّرت قراءة robots.txt
- `search.fix.robots-unreachable`
  EN: Make /robots.txt answer 200 or 404; a server error bars crawlers.
  AR: اجعل /robots.txt يردّ بالرمز 200 أو 404؛ خطأ الخادم يمنع الزواحف.
- `search.title.robots-missing`
  EN: No robots.txt
  AR: لا يوجد ملف robots.txt
- `search.fix.robots-missing`
  EN: Add a robots.txt that names the sitemap.
  AR: أضف ملف robots.txt يذكر خريطة الموقع.
- `search.title.sitemap-missing`
  EN: No sitemap found
  AR: لم نجد خريطة للموقع
- `search.fix.sitemap-missing`
  EN: Publish /sitemap.xml and name it in robots.txt.
  AR: انشر /sitemap.xml واذكرها في robots.txt.
- `search.title.sitemap-problems`
  EN: The sitemap has faults
  AR: أخطاء في خريطة الموقع
- `search.fix.sitemap-problems`
  EN: Fix the entries named so the sitemap follows the protocol.
  AR: أصلح الإدخالات المذكورة لتتبع الخريطة البروتوكول.
- `search.title.sitemap-bad-urls`
  EN: Sitemap pages that fail or move
  AR: صفحات في الخريطة تفشل أو تنتقل
- `search.fix.sitemap-bad-urls`
  EN: List only live, final, indexable addresses in the sitemap.
  AR: اذكر في الخريطة العناوين الحيّة النهائية القابلة للفهرسة فقط.
- `search.title.title-missing`
  EN: Pages with no title
  AR: صفحات بلا عنوان
- `search.fix.title-missing`
  EN: Give every page a unique title that names what it is.
  AR: امنح كل صفحة عنواناً فريداً يسمّي ما هي.
- `search.title.title-length`
  EN: Titles too short or too long
  AR: عناوين قصيرة جداً أو طويلة جداً
- `search.fix.title-length`
  EN: Keep titles between about 20 and 65 characters.
  AR: اجعل العناوين بين 20 و65 حرفاً تقريباً.
- `search.title.title-duplicate`
  EN: Pages that share a title
  AR: صفحات تتشارك العنوان نفسه
- `search.fix.title-duplicate`
  EN: Write a distinct title for each page.
  AR: اكتب عنواناً مختلفاً لكل صفحة.
- `search.title.desc-missing`
  EN: Pages with no meta description
  AR: صفحات بلا وصف
- `search.fix.desc-missing`
  EN: Write a description of about 70 to 160 characters for each page.
  AR: اكتب وصفاً من 70 إلى 160 حرفاً تقريباً لكل صفحة.
- `search.title.desc-length`
  EN: Descriptions too short or too long
  AR: أوصاف قصيرة جداً أو طويلة جداً
- `search.fix.desc-length`
  EN: Keep descriptions between about 70 and 160 characters.
  AR: اجعل الأوصاف بين 70 و160 حرفاً تقريباً.
- `search.title.desc-duplicate`
  EN: Pages that share a description
  AR: صفحات تتشارك الوصف نفسه
- `search.fix.desc-duplicate`
  EN: Write a distinct description for each page.
  AR: اكتب وصفاً مختلفاً لكل صفحة.
- `search.title.h1-missing`
  EN: Pages with no h1
  AR: صفحات بلا عنوان رئيسي h1
- `search.fix.h1-missing`
  EN: Give each page one h1 that states its subject.
  AR: امنح كل صفحة h1 واحداً يذكر موضوعها.
- `search.title.h1-multiple`
  EN: Pages with more than one h1
  AR: صفحات فيها أكثر من h1
- `search.fix.h1-multiple`
  EN: Keep one h1 per page; use h2 and below for the rest.
  AR: أبقِ h1 واحداً في كل صفحة، واستخدم h2 وما دونه للباقي.
- `search.title.canonical-missing`
  EN: Pages with no canonical link
  AR: صفحات بلا رابط canonical
- `search.fix.canonical-missing`
  EN: Add a self-referencing canonical link to each page.
  AR: أضف رابط canonical يشير إلى الصفحة نفسها.
- `search.title.canonical-offsite`
  EN: Canonical points to another site
  AR: رابط canonical يشير إلى موقع آخر
- `search.fix.canonical-offsite`
  EN: Point the canonical at this site unless the page is a copy.
  AR: وجّه canonical إلى هذا الموقع إلا إذا كانت الصفحة نسخة.
- `search.title.canonical-elsewhere`
  EN: Canonical points to another page
  AR: رابط canonical يشير إلى صفحة أخرى
- `search.fix.canonical-elsewhere`
  EN: Check that each of these pages is meant to defer to its canonical.
  AR: تأكد أن كل صفحة منها مقصود أن تُحيل إلى canonical.
- `search.title.noindex-home`
  EN: The home page tells search engines to skip it
  AR: الصفحة الرئيسية تطلب من محركات البحث تجاهلها
- `search.fix.noindex-home`
  EN: Remove noindex from the home page.
  AR: احذف noindex من الصفحة الرئيسية.
- `search.title.noindex`
  EN: Pages that tell search engines to skip them
  AR: صفحات تطلب من محركات البحث تجاهلها
- `search.fix.noindex`
  EN: Remove noindex from pages that should be found.
  AR: احذف noindex من الصفحات التي يجب أن تُوجد في البحث.
- `search.title.no-structured-data`
  EN: No structured data on the home page
  AR: لا بيانات مهيكلة في الصفحة الرئيسية
- `search.fix.no-structured-data`
  EN: Add JSON-LD (Organization or LocalBusiness) to the home page.
  AR: أضف JSON-LD (Organization أو LocalBusiness) إلى الصفحة الرئيسية.
- `search.title.jsonld-invalid`
  EN: Structured data that does not parse
  AR: بيانات مهيكلة لا يمكن قراءتها
- `search.fix.jsonld-invalid`
  EN: Fix the JSON so the block can be read.
  AR: أصلح JSON ليصبح الجزء قابلاً للقراءة.
- `search.title.jsonld-issues`
  EN: Structured data missing required fields
  AR: بيانات مهيكلة ينقصها حقول مطلوبة
- `search.fix.jsonld-issues`
  EN: Add the fields named for each type.
  AR: أضف الحقول المذكورة لكل نوع.
- `search.title.hreflang-missing`
  EN: Arabic and English pages not tied
  AR: صفحات عربية وإنجليزية غير مرتبطة
- `search.fix.hreflang-missing`
  EN: Add hreflang links between each English page and its Arabic twin.
  AR: أضف روابط hreflang بين كل صفحة إنجليزية ونظيرتها العربية.
- `search.title.hreflang-faults`
  EN: hreflang links with faults
  AR: روابط hreflang فيها أخطاء
- `search.fix.hreflang-faults`
  EN: Each version must list itself and all others, with full addresses.
  AR: يجب أن تذكر كل نسخة نفسها وكل النسخ الأخرى بعناوين كاملة.
- `search.title.hreflang-no-return`
  EN: hreflang with no link back
  AR: hreflang بلا رابط عودة
- `search.fix.hreflang-no-return`
  EN: Make each language version link back to the page that links to it.
  AR: اجعل كل نسخة لغوية تربط بالصفحة التي تربط بها.
- `search.title.hreflang-language-code`
  EN: hreflang codes that are wrong
  AR: رموز hreflang خاطئة
- `search.fix.hreflang-language-code`
  EN: Use a two-letter language, then an optional region: en, ar-AE.
  AR: استخدم حرفين للغة ثم منطقة اختيارية: en أو ar-AE.
- `search.title.hreflang-no-x-default`
  EN: English and Arabic with no x-default
  AR: عربي وإنجليزي بلا x-default
- `search.fix.hreflang-no-x-default`
  EN: Add an x-default alternate naming the page for everyone else.
  AR: أضف x-default يسمّي الصفحة المخصصة لبقية الزوار.
- `search.title.hreflang-lang-mismatch`
  EN: hreflang says one language, the page another
  AR: hreflang يذكر لغة والصفحة بلغة أخرى
- `search.fix.hreflang-lang-mismatch`
  EN: Make the html lang match the hreflang code.
  AR: اجعل lang في html يطابق رمز hreflang.
- `search.title.viewport-missing`
  EN: Pages with no viewport meta
  AR: صفحات بلا وسم viewport
- `search.fix.viewport-missing`
  EN: Add <meta name="viewport" content="width=device-width,
  initial-scale=1">.
  AR: أضف وسم viewport بعرض الجهاز وتكبير أولي 1.
- `search.title.lang-missing`
  EN: Pages with no lang on the html element
  AR: صفحات بلا lang في عنصر html
- `search.fix.lang-missing`
  EN: Set lang on html (en or ar) on every page.
  AR: اضبط lang في html (en أو ar) في كل صفحة.
- `search.title.mixed-content-active`
  EN: Scripts or styles loaded over http
  AR: سكربتات أو أنماط تُحمَّل عبر http
- `search.fix.mixed-content-active`
  EN: Load every script, style and frame over https.
  AR: حمّل كل سكربت وأنماط وإطار عبر https.
- `search.title.mixed-content`
  EN: Images or media loaded over http
  AR: صور أو وسائط تُحمَّل عبر http
- `search.fix.mixed-content`
  EN: Load every image and media file over https.
  AR: حمّل كل صورة وملف وسائط عبر https.
- `search.title.image-alt-missing`
  EN: Images with no alt attribute
  AR: صور بلا نص بديل
- `search.fix.image-alt-missing`
  EN: Describe each meaningful image; use alt="" for pure decoration.
  AR: صف كل صورة مهمة، واستخدم alt فارغاً للزينة فقط.
- `search.title.image-no-size`
  EN: Images with no width and height
  AR: صور بلا عرض وارتفاع
- `search.fix.image-no-size`
  EN: Set width and height so the page does not jump as images load.
  AR: حدّد العرض والارتفاع حتى لا تقفز الصفحة أثناء التحميل.
- `search.title.image-heavy`
  EN: Images over 300 KB
  AR: صور أكبر من 300 كيلوبايت
- `search.fix.image-heavy`
  EN: Resize and compress; serve WebP or AVIF.
  AR: صغّر الحجم واضغط، وقدّم WebP أو AVIF.
- `search.title.image-broken`
  EN: Images that do not load
  AR: صور لا تُحمَّل
- `search.fix.image-broken`
  EN: Fix or remove each image address.
  AR: أصلح عنوان كل صورة أو احذفها.
- `search.title.no-contact-route`
  EN: No way to get in touch on home
  AR: لا طريقة للتواصل في الصفحة الرئيسية
- `search.fix.no-contact-route`
  EN: Put a phone number, WhatsApp link, email or form on the home page.
  AR: ضع رقم هاتف أو رابط واتساب أو بريداً أو نموذجاً في الصفحة الرئيسية.
- `search.title.lcp-slow`
  EN: Slow Largest Contentful Paint on a phone
  AR: أكبر عنصر يظهر ببطء على الهاتف
- `search.fix.lcp-slow`
  EN: Find what is largest above the fold and make it load first.
  AR: اعرف أكبر عنصر فوق الطيّة واجعله يُحمَّل أولاً.
- `search.title.cls-high`
  EN: Layout shifts while loading
  AR: اهتزاز في التخطيط أثناء التحميل
- `search.fix.cls-high`
  EN: Reserve space for images, fonts and banners before they load.
  AR: احجز مساحة للصور والخطوط واللافتات قبل تحميلها.
- `search.title.inp-slow`
  EN: Slow response to taps and clicks
  AR: بطء الاستجابة للمس والنقر
- `search.fix.inp-slow`
  EN: Break up long scripts; defer what is not needed at first paint.
  AR: قسّم السكربتات الطويلة وأجّل ما لا يلزم عند أول عرض.
- `search.title.page-heavy`
  EN: Heavy pages
  AR: صفحات ثقيلة
- `search.fix.page-heavy`
  EN: Cut what is loaded: images, scripts, fonts and video.
  AR: قلّل ما يُحمَّل: الصور والسكربتات والخطوط والفيديو.
- `search.title.fps-low`
  EN: Choppy scrolling
  AR: تمرير متقطع
- `search.fix.fps-low`
  EN: Look for heavy effects and large paints (software rendering here).
  AR: ابحث عن مؤثرات ثقيلة ومساحات رسم كبيرة.
- `search.title.console-errors`
  EN: Script errors in the console
  AR: أخطاء سكربت في وحدة التحكم
- `search.fix.console-errors`
  EN: Fix the errors named.
  AR: أصلح الأخطاء المذكورة.
- `search.title.phone-overflow`
  EN: The phone page scrolls sideways
  AR: صفحة الهاتف تتمرر أفقياً
- `search.fix.phone-overflow`
  EN: Find the element wider than the screen and constrain it.
  AR: ابحث عن العنصر الأعرض من الشاشة وقيّده.
- `search.title.browser-failed`
  EN: A page could not be measured
  AR: تعذّر قياس صفحة
- `search.fix.browser-failed`
  EN: Check the page loads for a visitor with scripts on.
  AR: تأكد أن الصفحة تُحمَّل للزائر مع تشغيل السكربتات.
- `search.title.arabic-missing`
  EN: No Arabic pages found
  AR: لا صفحات عربية
- `search.fix.arabic-missing`
  EN: Plan Arabic pages for the main journeys; have a person write them.
  AR: خطّط لصفحات عربية للمسارات الرئيسية، ودع كاتباً يكتبها.
- `search.title.arabic-unlinked`
  EN: Arabic pages exist but are not linked
  AR: صفحات عربية موجودة لكنها غير مرتبطة
- `search.fix.arabic-unlinked`
  EN: Add a visible language switch on every page to its twin.
  AR: أضف مبدّل لغة ظاهراً في كل صفحة إلى نظيرتها.
- `search.title.arabic-lang`
  EN: Arabic pages not marked lang=ar
  AR: صفحات عربية بلا lang=ar
- `search.fix.arabic-lang`
  EN: Set lang="ar" on the html element of Arabic pages.
  AR: اضبط lang=ar في عنصر html للصفحات العربية.
- `search.title.arabic-dir`
  EN: Arabic pages not set to right to left
  AR: صفحات عربية ليست من اليمين إلى اليسار
- `search.fix.arabic-dir`
  EN: Set dir="rtl" on the html element of Arabic pages.
  AR: اضبط dir=rtl في عنصر html للصفحات العربية.
- `search.title.arabic-mirror`
  EN: Arabic layout does not look mirrored
  AR: التخطيط العربي لا يبدو معكوساً
- `search.fix.arabic-mirror`
  EN: Check the layout in right-to-left; fix elements that stay left.
  AR: افحص التخطيط من اليمين إلى اليسار، وأصلح العناصر التي بقيت على اليسار.
- `search.title.arabic-digits`
  EN: Arabic pages mix two kinds of digits
  AR: صفحات عربية تخلط نوعين من الأرقام
- `search.fix.arabic-digits`
  EN: Choose one digit style for the Arabic pages and apply it throughout.
  AR: اختر نمط أرقام واحداً للصفحات العربية وطبّقه في كل مكان.
- `search.title.arabic-unread`
  EN: The Arabic has not been read by a machine reader
  AR: لم يقرأ قارئ آلي النص العربي
- `search.fix.arabic-unread`
  EN: Run the Arabic check and the reader panel over these pages.
  AR: شغّل فحص العربية ولجنة القراءة على هذه الصفحات.
- `search.title.ai-robots-unreachable`
  EN: robots.txt cannot be read, so AI crawlers stay out
  AR: تعذّرت قراءة robots.txt فتبقى زواحف الذكاء خارج الموقع
- `search.fix.ai-robots-unreachable`
  EN: Make /robots.txt answer 200 or 404 so answer engines may read the site.
  AR: اجعل /robots.txt يردّ بالرمز 200 أو 404 ليتمكّن محركا الإجابة من قراءة
  الموقع.
- `search.title.ai-crawler-blocked`
  EN: An AI search crawler is blocked
  AR: زاحف بحث بالذكاء الاصطناعي محجوب
- `search.fix.ai-crawler-blocked`
  EN: Let the crawlers that fetch pages for answers read the public pages.
  AR: اسمح للزواحف التي تجلب الصفحات للإجابات بقراءة الصفحات العامة.
- `search.title.ai-crawler-partly`
  EN: An AI search crawler is blocked on some pages
  AR: زاحف بحث بالذكاء الاصطناعي محجوب عن بعض الصفحات
- `search.fix.ai-crawler-partly`
  EN: Open the pages that should be quoted to the crawlers that fetch for
  answers.
  AR: افتح الصفحات التي يجب الاقتباس منها أمام الزواحف التي تجلب للإجابات.
- `search.title.ai-h1`
  EN: Pages without exactly one h1
  AR: صفحات ليس فيها h1 واحد فقط
- `search.fix.ai-h1`
  EN: Give each page one h1 that says what the page is about.
  AR: امنح كل صفحة h1 واحداً يقول ما موضوعها.
- `search.title.ai-thin-html`
  EN: Pages with very little text in the served HTML
  AR: صفحات فيها نص قليل جداً في HTML المُقدَّم
- `search.fix.ai-thin-html`
  EN: Put the main text in the HTML itself, not only in scripts.
  AR: ضع النص الأساسي في HTML نفسه لا في السكربتات فقط.
- `search.title.ai-answer-first`
  EN: The first paragraph is too long to quote
  AR: الفقرة الأولى أطول من أن تُقتبس
- `search.fix.ai-answer-first`
  EN: Open with a short direct answer of under 70 words.
  AR: ابدأ بجواب مباشر قصير أقل من 70 كلمة.
- `search.title.ai-no-list`
  EN: No list or table on the page
  AR: لا قائمة ولا جدول في الصفحة
- `search.fix.ai-no-list`
  EN: Set facts in a list or a table so they are easy to lift.
  AR: اعرض الحقائق في قائمة أو جدول ليسهل اقتباسها.
- `search.title.ai-lang`
  EN: No language set on the page
  AR: لم تُحدَّد لغة الصفحة
- `search.fix.ai-lang`
  EN: Set lang on the html element (en or ar).
  AR: اضبط lang في عنصر html (en أو ar).
- `search.title.ai-dir`
  EN: An Arabic page without right to left
  AR: صفحة عربية ليست من اليمين إلى اليسار
- `search.fix.ai-dir`
  EN: Set dir=rtl on the html element of Arabic pages.
  AR: اضبط dir=rtl في عنصر html للصفحات العربية.
- `search.title.ai-no-jsonld`
  EN: The business is not stated in structured data
  AR: النشاط غير مذكور في بيانات مهيكلة
- `search.fix.ai-no-jsonld`
  EN: Add JSON-LD that names the business, its address and its services.
  AR: أضف JSON-LD يذكر النشاط وعنوانه وخدماته.
- `search.title.ai-canonical`
  EN: No canonical link on the page
  AR: لا رابط canonical في الصفحة
- `search.fix.ai-canonical`
  EN: Add a canonical link to each page.
  AR: أضف رابط canonical إلى كل صفحة.
- `search.title.ai-no-date`
  EN: No date on the page
  AR: لا تاريخ في الصفحة
- `search.fix.ai-no-date`
  EN: Show and mark up the date a page was last changed.
  AR: أظهر تاريخ آخر تعديل للصفحة وضعه في وسم مهيكل.
- `search.sec.technical`
  EN: Technical health
  AR: سلامة الموقع التقنية
- `search.sec.onpage`
  EN: On-page search
  AR: البحث داخل الصفحات
- `search.sec.local`
  EN: Local search in the UAE (English and Arabic)
  AR: البحث المحلي في الإمارات (بالإنجليزية والعربية)
- `search.sec.geo`
  EN: Visibility in AI answer engines
  AR: الظهور في محركات الإجابة بالذكاء الاصطناعي
- `search.level.high`
  EN: High
  AR: مرتفع
- `search.level.medium`
  EN: Medium
  AR: متوسط
- `search.level.low`
  EN: Low
  AR: منخفض
- `search.owner.seo-specialist`
  EN: Search specialist
  AR: أخصائي البحث
- `search.owner.web-developer`
  EN: Web developer
  AR: مطوّر الويب
- `search.owner.cro-specialist`
  EN: Conversion specialist
  AR: أخصائي التحويل
- `search.owner.arabic-editor`
  EN: Arabic editor
  AR: محرّر العربية
- `search.set.title`
  EN: Your search and AI visibility change set
  AR: حزمة تغييرات البحث والظهور في الذكاء الاصطناعي
- `search.set.lead`
  EN: Each change below is written for your site, ranked by impact, with where
  it was seen.
  AR: كل تغيير أدناه مكتوب لموقعك ومرتّب حسب الأثر، مع موضع ظهوره.
- `search.guide.title`
  EN: How to apply the changes
  AR: كيف تطبّق التغييرات
- `search.guide.intro`
  EN: We guide you; we do not host your site or sell domains. Give each change
  to whoever manages your site, in this order.
  AR: نحن نرشدك ولا نستضيف موقعك ولا نبيع النطاقات. أعطِ كل تغيير لمن يدير
  موقعك بهذا الترتيب.
- `search.guide.step`
  EN: Apply the change, then open the page to check it.
  AR: طبّق التغيير ثم افتح الصفحة للتأكد منه.
- `search.guide.verify`
  EN: When you are done, tell us in the chat and we read the site again.
  AR: عند الانتهاء أخبرنا في المحادثة ونقرأ الموقع من جديد.
- `search.report.title`
  EN: Monthly search and AI visibility report
  AR: التقرير الشهري للبحث والظهور في الذكاء الاصطناعي
- `search.pack.readme`
  EN: Everything in this pack, and how to use it.
  AR: كل ما في هذه الحزمة وكيف تستخدمها.
- `search.msg.brief`
  EN: Tell us about your site and what you want from search.
  AR: أخبرنا عن موقعك وما تريده من البحث.
- `search.msg.readback`
  EN: Read our summary of your brief and confirm it.
  AR: اقرأ ملخصنا لطلبك وأكّد صحته.
- `search.msg.payment`
  EN: Pay to start the audit of your site.
  AR: ادفع لنبدأ فحص موقعك.
- `search.msg.working`
  EN: We are reading your site and writing your changes.
  AR: نقرأ موقعك ونكتب تغييراتك.
- `search.msg.done`
  EN: Your changes and guide are ready in your pack.
  AR: تغييراتك ودليلك جاهزة في حزمتك.
- `search.msg.preview`
  EN: Your change set is ready to read. Sign in to see it, then approve it or
  send your comments. You have one free revision. If we hear nothing in
  {hours} hours, we approve it.
  AR: مجموعة التغييرات جاهزة للقراءة. سجّل الدخول لتراها، ثم اعتمدها أو أرسل
  ملاحظاتك. لك مراجعة واحدة مجانية. إن لم نسمع منك خلال {hours} ساعة
  اعتمدناها.
- `search.msg.reminder`
  EN: A reminder: your change set is waiting for you. Sign in to approve it or
  send your comments. After {hours} hours of silence we approve it.
  AR: تذكير: مجموعة التغييرات بانتظارك. سجّل الدخول لاعتمادها أو أرسل
  ملاحظاتك. بعد {hours} ساعة من الصمت نعتمدها.
- `search.msg.silence`
  EN: We heard nothing in {hours} hours, so your change set is approved and
  your pack is being prepared.
  AR: لم نسمع منك خلال {hours} ساعة، فاعتُمدت مجموعة التغييرات ونُجهّز حزمتك.
- `search.msg.revising`
  EN: We are changing your change set as you asked. You will see it again to
  approve.
  AR: نعدّل مجموعة التغييرات كما طلبت. ستراها مرة أخرى لتعتمدها.
- `search.msg.revision-used`
  EN: Your free revision is used. We would be glad to make you a new change
  set instead.
  AR: استُخدمت مراجعتك المجانية. يسعدنا أن نُعدّ لك مجموعة تغييرات جديدة.
- `search.msg.delivery`
  EN: Your pack is ready: the change set, the guide and the set-up steps for
  your domain and host, in English and Arabic.
  AR: حزمتك جاهزة: مجموعة التغييرات والدليل وخطوات الإعداد لنطاقك واستضافتك،
  بالإنجليزية والعربية.

### brand-kit-guide-ar (114 lines, waiting)

- `brand-kit-guide-ar.k001`
  EN: Brand guidelines
  AR: دليل الهوية البصرية
- `brand-kit-guide-ar.k002`
  EN: Mark on its grid
  AR: الشعار على شبكته
- `brand-kit-guide-ar.k003`
  EN: Clear space
  AR: المساحة الآمنة
- `brand-kit-guide-ar.k004`
  EN: Edition 1
  AR: الإصدار الأول
- `brand-kit-guide-ar.k005`
  EN: The mark, the colour, the type and the rules for using them.
  AR: الشعار والألوان والخطوط وقواعد استخدامها.
- `brand-kit-guide-ar.k006`
  EN: Cover
  AR: الغلاف
- `brand-kit-guide-ar.k007`
  EN: The idea
  AR: الفكرة
- `brand-kit-guide-ar.k008`
  EN: The logo
  AR: الشعار
- `brand-kit-guide-ar.k009`
  EN: Clear space and size
  AR: المساحة الآمنة والحجم
- `brand-kit-guide-ar.k010`
  EN: Logo family
  AR: عائلة الشعار
- `brand-kit-guide-ar.k011`
  EN: Colour
  AR: الألوان
- `brand-kit-guide-ar.k012`
  EN: Colour pairs
  AR: أزواج الألوان
- `brand-kit-guide-ar.k013`
  EN: Type
  AR: الخطوط
- `brand-kit-guide-ar.k014`
  EN: Imagery
  AR: الصور
- `brand-kit-guide-ar.k015`
  EN: Brand device
  AR: العنصر المميز
- `brand-kit-guide-ar.k016`
  EN: In use
  AR: في الاستخدام
- `brand-kit-guide-ar.k017`
  EN: Misuse
  AR: الاستخدام الخاطئ
- `brand-kit-guide-ar.k018`
  EN: Checklist
  AR: قائمة التحقق
- `brand-kit-guide-ar.k019`
  EN: 01 The idea
  AR: 01 الفكرة
- `brand-kit-guide-ar.k020`
  EN: 02 The logo
  AR: 02 الشعار
- `brand-kit-guide-ar.k021`
  EN: 03 Space and size
  AR: 03 المساحة والحجم
- `brand-kit-guide-ar.k022`
  EN: 04 The family
  AR: 04 العائلة
- `brand-kit-guide-ar.k023`
  EN: 05 Colours
  AR: 05 الألوان
- `brand-kit-guide-ar.k024`
  EN: 06 Colours in use
  AR: 06 الألوان في الاستخدام
- `brand-kit-guide-ar.k025`
  EN: 07 Type
  AR: 07 الخطوط
- `brand-kit-guide-ar.k026`
  EN: 08 Images
  AR: 08 الصور
- `brand-kit-guide-ar.k027`
  EN: 09 The mark
  AR: 09 العنصر المميز
- `brand-kit-guide-ar.k028`
  EN: 10 In use
  AR: 10 في الاستخدام
- `brand-kit-guide-ar.k029`
  EN: 11 Misuse
  AR: 11 الاستخدام الخاطئ
- `brand-kit-guide-ar.k030`
  EN: Our signature
  AR: توقيعنا البصري
- `brand-kit-guide-ar.k031`
  EN: Reversed on ink
  AR: معكوس على الخلفية الداكنة
- `brand-kit-guide-ar.k032`
  EN: Reversed on the main colour
  AR: معكوس على اللون الرئيسي
- `brand-kit-guide-ar.k033`
  EN: One colour
  AR: لون واحد
- `brand-kit-guide-ar.k034`
  EN: Room to breathe
  AR: مساحة للتنفس
- `brand-kit-guide-ar.k035`
  EN: One mark, five ways
  AR: شعار واحد بخمس صيغ
- `brand-kit-guide-ar.k036`
  EN: The palette
  AR: لوحة الألوان
- `brand-kit-guide-ar.k037`
  EN: Pairs that read
  AR: أزواج مقروءة
- `brand-kit-guide-ar.k038`
  EN: Passes AA
  AR: يجتاز AA
- `brand-kit-guide-ar.k039`
  EN: Below AA
  AR: دون AA
- `brand-kit-guide-ar.k040`
  EN: How pictures look
  AR: شكل الصور
- `brand-kit-guide-ar.k041`
  EN: The mark as a pattern
  AR: الشعار نمطًا
- `brand-kit-guide-ar.k042`
  EN: Repeat
  AR: تكرار
- `brand-kit-guide-ar.k043`
  EN: Crop
  AR: اقتطاع
- `brand-kit-guide-ar.k044`
  EN: Orbit
  AR: مدار
- `brand-kit-guide-ar.k045`
  EN: Packaging, tissue and backgrounds
  AR: التغليف والورق الرقيق والخلفيات
- `brand-kit-guide-ar.k046`
  EN: Covers and large-format; the mark bleeds off the edge
  AR: الأغلفة والأحجام الكبيرة؛ يتجاوز الشعار الحافة
- `brand-kit-guide-ar.k047`
  EN: Banners and decks: the mark turns round a point
  AR: اللافتات والعروض: يدور الشعار حول نقطة
- `brand-kit-guide-ar.k048`
  EN: The system at work
  AR: النظام في العمل
- `brand-kit-guide-ar.k049`
  EN: Business card, front and back
  AR: بطاقة العمل، وجه وظهر
- `brand-kit-guide-ar.k050`
  EN: Avatar and app icon
  AR: الصورة الشخصية وأيقونة التطبيق
- `brand-kit-guide-ar.k051`
  EN: Cover banner
  AR: صورة الغلاف
- `brand-kit-guide-ar.k052`
  EN: Letterhead
  AR: الورق الرسمي
- `brand-kit-guide-ar.k053`
  EN: What not to do
  AR: ما لا يجوز فعله
- `brand-kit-guide-ar.k054`
  EN: Before it goes out
  AR: قبل النشر
- `brand-kit-guide-ar.k055`
  EN: Five checks
  AR: خمس نقاط للتحقق
- `brand-kit-guide-ar.k056`
  EN: The right lockup for the space
  AR: الصيغة المناسبة للمساحة
- `brand-kit-guide-ar.k057`
  EN: Clear space kept on every side
  AR: المساحة الآمنة محفوظة من كل جانب
- `brand-kit-guide-ar.k058`
  EN: Colours from the palette only
  AR: ألوان اللوحة فقط
- `brand-kit-guide-ar.k059`
  EN: Text passes the contrast pairs
  AR: النص يجتاز أزواج التباين
- `brand-kit-guide-ar.k060`
  EN: Nothing stretched, rotated or shadowed
  AR: لا شيء ممدود أو مائل أو مظلل
- `brand-kit-guide-ar.k061`
  EN: Trade mark registrability is for the client to check with a
  professional.
  AR: قابلية تسجيل العلامة التجارية يتحقق منها العميل مع مختص.
- `brand-kit-guide-ar.k062`
  EN: Hierarchy
  AR: التدرج
- `brand-kit-guide-ar.k063`
  EN: Heading one
  AR: عنوان رئيسي
- `brand-kit-guide-ar.k064`
  EN: Heading two, a line to lead in
  AR: عنوان فرعي يمهّد للنص
- `brand-kit-guide-ar.k065`
  EN: Body text is set to a comfortable line width with space around it, and
  contrast stays above the AA limit.
  AR: يُضبط النص الأساسي بعرض سطر مريح ويترك حوله مساحة، ويبقى التباين فوق حدّ
  AA.
- `brand-kit-guide-ar.k066`
  EN: Caption and label
  AR: التعليق والوسم
- `brand-kit-guide-ar.k067`
  EN: Name Surname
  AR: الاسم الكامل
- `brand-kit-guide-ar.k068`
  EN: Title
  AR: المسمى الوظيفي
- `brand-kit-guide-ar.k069`
  EN: Keep the subject sharp and the ground simple
  AR: اجعل الموضوع واضحًا والخلفية بسيطة
- `brand-kit-guide-ar.k070`
  EN: Leave room for the lockup inside its clear space
  AR: اترك مكانًا للشعار ضمن مساحته الآمنة
- `brand-kit-guide-ar.k071`
  EN: Let the palette show up as accents, never as a filter
  AR: دع الألوان تظهر لمسات، لا فلترًا
- `brand-kit-guide-ar.k072`
  EN: The mark on its 100-unit grid. The dashed frame is its clear space.
  AR: الشعار على شبكته المؤلفة من 100 وحدة. الإطار المتقطع هو مساحته الآمنة.
- `brand-kit-guide-ar.k073`
  EN: The bar shows each colour's share of the page. CMYK values are a
  starting point for a press proof, not exact.
  AR: يبيّن الشريط نسبة كل لون في الصفحة. قيم CMYK نقطة انطلاق لبروفة المطبعة
  وليست دقيقة.
- `brand-kit-guide-ar.k074`
  EN: Full lockup, in print
  AR: الشعار الكامل في الطباعة
- `brand-kit-guide-ar.k075`
  EN: Full lockup on screen, true size at 1280 px
  AR: الشعار الكامل على الشاشة، بحجمه الحقيقي عند 1280 بكسل
- `brand-kit-guide-ar.k076`
  EN: The mark alone, true size at 1280 px
  AR: الرمز وحده، بحجمه الحقيقي عند 1280 بكسل
- `brand-kit-guide-ar.k077`
  EN: Use the horizontal form unless the space is square or the line reads
  right to left.
  AR: استخدم الصيغة الأفقية ما لم تكن المساحة مربعة أو كان السطر يُقرأ من
  اليمين إلى اليسار.
- `brand-kit-guide-ar.k078`
  EN: AA needs a ratio of 4.5:1 for text and 3:1 for large text and graphics.
  AR: يتطلب AA نسبة 4.5:1 للنص و3:1 للنص الكبير والرسوم.
- `brand-kit-guide-ar.k079`
  EN: Symbol: profile pictures and app icons
  AR: الرمز: الصور الشخصية وأيقونات التطبيقات
- `brand-kit-guide-ar.k080`
  EN: Horizontal: the base for headers, documents and signs
  AR: أفقي: الأساس في الترويسات والمستندات واللافتات
- `brand-kit-guide-ar.k081`
  EN: Vertical: square spaces, stamps and packaging
  AR: عمودي: المساحات المربعة والأختام والتغليف
- `brand-kit-guide-ar.k082`
  EN: Arabic: Arabic documents, right to left
  AR: عربي: المستندات العربية من اليمين إلى اليسار
- `brand-kit-guide-ar.k083`
  EN: Bilingual: bilingual signs and covers
  AR: ثنائي اللغة: اللافتات والأغلفة ثنائية اللغة
- `brand-kit-guide-ar.k084`
  EN: Do not stretch it
  AR: لا تمدّده
- `brand-kit-guide-ar.k085`
  EN: Do not squash it
  AR: لا تضغطه
- `brand-kit-guide-ar.k086`
  EN: Do not rotate it
  AR: لا تُدِرْه
- `brand-kit-guide-ar.k087`
  EN: Do not add a shadow
  AR: لا تضف ظلًا
- `brand-kit-guide-ar.k088`
  EN: Do not change its colours outside the palette
  AR: لا تغيّر ألوانه خارج اللوحة
- `brand-kit-guide-ar.k089`
  EN: Do not put it on a busy background
  AR: لا تضعه على خلفية مزدحمة
- `brand-kit-guide-ar.k090`
  EN: Do not put it in a colour that melts into the background
  AR: لا تضعه بلون يذوب في الخلفية
- `brand-kit-guide-ar.k091`
  EN: Do not crowd it: keep the safe space
  AR: لا تزاحمه: حافظ على المساحة الآمنة
- `brand-kit-guide-ar.k092`
  EN: Symbol
  AR: الرمز
- `brand-kit-guide-ar.k093`
  EN: Horizontal
  AR: أفقي
- `brand-kit-guide-ar.k094`
  EN: Vertical
  AR: عمودي
- `brand-kit-guide-ar.k095`
  EN: Arabic
  AR: عربي
- `brand-kit-guide-ar.k096`
  EN: Bilingual
  AR: ثنائي اللغة
- `brand-kit-guide-ar.k097`
  EN: Colour
  AR: ملوّن
- `brand-kit-guide-ar.k098`
  EN: Reversed
  AR: معكوس
- `brand-kit-guide-ar.k099`
  EN: One colour
  AR: لون واحد
- `brand-kit-guide-ar.k100`
  EN: Black
  AR: أسود
- `brand-kit-guide-ar.k101`
  EN: {s0}: one logo, one palette and one voice
  AR: {s0}: شعار واحد ولوحة ألوان واحدة وصوت واحد
- `brand-kit-guide-ar.k102`
  EN: The logo is built on a grid of {s0} units, so it can be redrawn at any
  size without losing its proportions. Everything in these pages is drawn from
  it.
  AR: بُني الشعار على شبكة من {s0} وحدة، فيمكن إعادة رسمه بأي حجم دون أن تختل
  نسبه. وكل ما في هذه الصفحات يستمد منه.
- `brand-kit-guide-ar.k103`
  EN: Leave a space of {s0}× clear on every side. x is {s1}% of the logo
  height ({s2} units on this board).
  AR: اترك مساحة {s0}× خالية من كل جانب. x يساوي {s1}٪ من ارتفاع الشعار ({s2}
  وحدة على هذه اللوحة).
- `brand-kit-guide-ar.k104`
  EN: Width {s0} mm
  AR: عرض {s0} مم
- `brand-kit-guide-ar.k105`
  EN: Width {s0} px
  AR: عرض {s0} بكسل
- `brand-kit-guide-ar.k106`
  EN: {s0} px
  AR: {s0} بكسل
- `brand-kit-guide-ar.k107`
  EN: {s0}; needs {s1}:1
  AR: {s0}؛ يتطلب {s1}:1
- `brand-kit-guide-ar.k108`
  EN: {s0}, the mark
  AR: {s0}، العنصر المميز
- `brand-kit-guide-ar.k109`
  EN: {s0}: brand guidelines
  AR: {s0}: دليل الهوية البصرية
- `brand-kit-guide-ar.k110`
  EN: {s0} on {s1}
  AR: {s0} على {s1}
- `brand-kit-guide-ar.k111`
  EN: For headings and text. {s0}
  AR: للعناوين والنص. {s0}
- `brand-kit-guide-ar.k901`
  EN: text
  AR: نص
- `brand-kit-guide-ar.k902`
  EN: large text
  AR: نص كبير
- `brand-kit-guide-ar.k903`
  EN: graphic
  AR: عنصر رسومي

### business-kit-forms-commercial (3 lines, waiting)

- `business-kit-forms-commercial.k001`
  EN: Total
  AR: الإجمالي
- `business-kit-forms-commercial.k002`
  EN: Quotation
  AR: عرض سعر
- `business-kit-forms-commercial.k003`
  EN: Invoice
  AR: فاتورة

### business-kit-forms-labels (20 lines, waiting)

- `business-kit-forms-labels.k001`
  EN: Quotation
  AR: عرض سعر
- `business-kit-forms-labels.k002`
  EN: Invoice
  AR: فاتورة
- `business-kit-forms-labels.k003`
  EN: Certificate
  AR: شهادة
- `business-kit-forms-labels.k004`
  EN: Number
  AR: الرقم
- `business-kit-forms-labels.k005`
  EN: Date
  AR: التاريخ
- `business-kit-forms-labels.k006`
  EN: Valid until
  AR: صالح حتى
- `business-kit-forms-labels.k007`
  EN: Due date
  AR: تاريخ الاستحقاق
- `business-kit-forms-labels.k008`
  EN: To
  AR: إلى
- `business-kit-forms-labels.k009`
  EN: Description
  AR: الوصف
- `business-kit-forms-labels.k010`
  EN: Qty
  AR: الكمية
- `business-kit-forms-labels.k011`
  EN: Unit price
  AR: سعر الوحدة
- `business-kit-forms-labels.k012`
  EN: Amount
  AR: المبلغ
- `business-kit-forms-labels.k013`
  EN: Subtotal
  AR: المجموع الفرعي
- `business-kit-forms-labels.k014`
  EN: Tax
  AR: الضريبة
- `business-kit-forms-labels.k015`
  EN: Total
  AR: الإجمالي
- `business-kit-forms-labels.k016`
  EN: Notes
  AR: ملاحظات
- `business-kit-forms-labels.k017`
  EN: Subject
  AR: الموضوع
- `business-kit-forms-labels.k018`
  EN: Presented to
  AR: تقدم إلى
- `business-kit-forms-labels.k019`
  EN: For
  AR: عن
- `business-kit-forms-labels.k020`
  EN: Signature
  AR: التوقيع

### business-kit-forms-letter (1 line, waiting)

- `business-kit-forms-letter.k001`
  EN: Certificate
  AR: شهادة

### business-kit-labels (30 lines, waiting)

- `business-kit-labels.k001`
  EN: Company profile
  AR: ملف الشركة
- `business-kit-labels.k002`
  EN: About us
  AR: من نحن
- `business-kit-labels.k003`
  EN: Our services
  AR: خدماتنا
- `business-kit-labels.k004`
  EN: Our team
  AR: فريقنا
- `business-kit-labels.k005`
  EN: Contact
  AR: تواصل معنا
- `business-kit-labels.k006`
  EN: Certificates and memberships
  AR: الشهادات والعضويات
- `business-kit-labels.k007`
  EN: Licence
  AR: الرخصة
- `business-kit-labels.k008`
  EN: Tax registration number
  AR: رقم التسجيل الضريبي
- `business-kit-labels.k009`
  EN: Phone
  AR: الهاتف
- `business-kit-labels.k010`
  EN: WhatsApp
  AR: واتساب
- `business-kit-labels.k011`
  EN: Email
  AR: البريد الإلكتروني
- `business-kit-labels.k012`
  EN: Website
  AR: الموقع الإلكتروني
- `business-kit-labels.k013`
  EN: Address
  AR: العنوان
- `business-kit-labels.k014`
  EN: Opening hours
  AR: ساعات العمل
- `business-kit-labels.k015`
  EN: Save contact
  AR: حفظ جهة الاتصال
- `business-kit-labels.k016`
  EN: Scan to save
  AR: امسح للحفظ
- `business-kit-labels.k017`
  EN: Share
  AR: مشاركة
- `business-kit-labels.k018`
  EN: Map
  AR: الخريطة
- `business-kit-labels.k019`
  EN: Request a quote
  AR: اطلب عرض سعر
- `business-kit-labels.k020`
  EN: Book an appointment
  AR: احجز موعداً
- `business-kit-labels.k021`
  EN: See the menu
  AR: تصفّح القائمة
- `business-kit-labels.k022`
  EN: Book a consultation
  AR: احجز استشارة
- `business-kit-labels.k023`
  EN: What we do
  AR: ما نقدمه
- `business-kit-labels.k024`
  EN: Our work
  AR: أعمالنا
- `business-kit-labels.k025`
  EN: By email
  AR: عبر البريد
- `business-kit-labels.k026`
  EN: Online
  AR: عبر الموقع
- `business-kit-labels.k027`
  EN: On WhatsApp
  AR: عبر واتساب
- `business-kit-labels.k028`
  EN: By phone
  AR: عبر الهاتف
- `business-kit-labels.k029`
  EN: Email
  AR: البريد
- `business-kit-labels.k030`
  EN: Website
  AR: الموقع

### consent-texts (17 lines, waiting)

- `consent-texts.k001`
  EN: Your choice about cookies
  AR: خيارك بشأن ملفات تعريف الارتباط
- `consent-texts.k002`
  EN: We use cookies the site needs to work. With your agreement we also
  measure visits and show relevant adverts. Nothing else runs until you
  choose.
  AR: نستخدم ملفات تعريف الارتباط اللازمة لعمل الموقع. وبموافقتك نقيس الزيارات
  ونعرض إعلانات مناسبة. لا يعمل شيء آخر حتى تختار.
- `consent-texts.k003`
  EN: Accept all
  AR: قبول الكل
- `consent-texts.k004`
  EN: Reject all
  AR: رفض الكل
- `consent-texts.k005`
  EN: Manage choices
  AR: إدارة الخيارات
- `consent-texts.k006`
  EN: Cookie choices
  AR: خيارات ملفات تعريف الارتباط
- `consent-texts.k007`
  EN: Save my choices
  AR: حفظ خياراتي
- `consent-texts.k008`
  EN: Close
  AR: إغلاق
- `consent-texts.k009`
  EN: Accept all
  AR: قبول الكل
- `consent-texts.k010`
  EN: Needed for the site
  AR: لازمة لعمل الموقع
- `consent-texts.k011`
  EN: Keeps the site working and remembers this choice. Always on.
  AR: تُبقي الموقع يعمل وتحفظ هذا الاختيار. مفعّلة دائماً.
- `consent-texts.k012`
  EN: Measuring visits
  AR: قياس الزيارات
- `consent-texts.k013`
  EN: Counts visits and pages so we can improve the site.
  AR: تحصي الزيارات والصفحات لنحسّن الموقع.
- `consent-texts.k014`
  EN: Adverts
  AR: الإعلانات
- `consent-texts.k015`
  EN: Lets us measure our adverts and show you relevant ones, including by
  sending sign-up and purchase events to advertising platforms.
  AR: تتيح لنا قياس إعلاناتنا وعرض إعلانات مناسبة لك، ومنها إرسال أحداث
  التسجيل والشراء إلى منصات الإعلان.
- `consent-texts.k016`
  EN: Your settings
  AR: إعداداتك
- `consent-texts.k017`
  EN: Remembers choices such as language.
  AR: تحفظ خيارات مثل اللغة.

### contract-marketing-product-client (25 lines, waiting)

- `contract-marketing-product-client.k001`
  EN: Prices or special offers in the campaign
  AR: الأسعار أو العروض الخاصة في الحملة
- `contract-marketing-product-client.k002`
  EN: Yes, show them
  AR: نعم، تُعرض
- `contract-marketing-product-client.k003`
  EN: No, leave them out
  AR: لا، لا تُعرض
- `contract-marketing-product-client.k004`
  EN: Where interested people are sent
  AR: وجهة المهتمين
- `contract-marketing-product-client.k005`
  EN: My WhatsApp
  AR: واتساب الخاص بي
- `contract-marketing-product-client.k006`
  EN: Messages kept on the platform
  AR: الرسائل على المنصة نفسها
- `contract-marketing-product-client.k007`
  EN: Where to focus
  AR: نطاق الاستهداف
- `contract-marketing-product-client.k008`
  EN: The emirate of my trade licence
  AR: الإمارة المذكورة في رخصتي التجارية
- `contract-marketing-product-client.k009`
  EN: The whole UAE
  AR: دولة الإمارات العربية المتحدة كاملة
- `contract-marketing-product-client.k010`
  EN: Messages
  AR: الرسائل
- `contract-marketing-product-client.k011`
  EN: The agency replies
  AR: تتولى الوكالة الرد
- `contract-marketing-product-client.k012`
  EN: I reply
  AR: أتولى الرد بنفسي
- `contract-marketing-product-client.k013`
  EN: Comments from the audience
  AR: تعليقات الجمهور
- `contract-marketing-product-client.k014`
  EN: The agency replies
  AR: تتولى الوكالة الرد
- `contract-marketing-product-client.k015`
  EN: I reply
  AR: أتولى الرد بنفسي
- `contract-marketing-product-client.k016`
  EN: Consider Arabic for content creation
  AR: النظر في إنتاج محتوى باللغة العربية
- `contract-marketing-product-client.k017`
  EN: Pages and profiles
  AR: الصفحات والحسابات
- `contract-marketing-product-client.k018`
  EN: Advertising accounts
  AR: الحسابات الإعلانية
- `contract-marketing-product-client.k019`
  EN: Analytics and tags
  AR: التحليلات والوسوم
- `contract-marketing-product-client.k020`
  EN: Search console
  AR: أداة بحث الموقع
- `contract-marketing-product-client.k021`
  EN: Website and domain
  AR: الموقع الإلكتروني والنطاق
- `contract-marketing-product-client.k022`
  EN: Store and product feed
  AR: المتجر وقائمة المنتجات
- `contract-marketing-product-client.k023`
  EN: Customer list and email
  AR: قائمة العملاء والبريد الإلكتروني
- `contract-marketing-product-client.k024`
  EN: CRM and messaging platforms
  AR: أنظمة إدارة العملاء ومنصات المراسلة
- `contract-marketing-product-client.k025`
  EN: The brand's own files
  AR: ملفات العلامة التجارية

### email-build-footer (1 line, waiting)

- `email-build-footer.k001`
  EN: Unsubscribe
  AR: إلغاء الاشتراك

### forms-words (28 lines, waiting)

- `forms-words.k001`
  EN: Full name
  AR: الاسم الكامل
- `forms-words.k002`
  EN: As it appears on your Emirates ID.
  AR: كما يظهر في الهوية الإماراتية.
- `forms-words.k003`
  EN: Work email
  AR: البريد الإلكتروني للعمل
- `forms-words.k004`
  EN: Enter an address like name@company.ae.
  AR: أدخل عنواناً مثل ⁦name@company.ae⁩.
- `forms-words.k005`
  EN: Mobile number
  AR: رقم الجوال
- `forms-words.k006`
  EN: UAE numbers only.
  AR: أرقام الإمارات فقط.
- `forms-words.k007`
  EN: Verification code
  AR: رمز التحقق
- `forms-words.k008`
  EN: Digit
  AR: الرقم
- `forms-words.k009`
  EN: of
  AR: من
- `forms-words.k010`
  EN: Email me about progress
  AR: راسلوني بأخبار التقدم
- `forms-words.k011`
  EN: I accept the terms
  AR: أوافق على الشروط
- `forms-words.k012`
  EN: Select all
  AR: تحديد الكل
- `forms-words.k013`
  EN: Plan
  AR: الباقة
- `forms-words.k014`
  EN: Monthly
  AR: شهرياً
- `forms-words.k015`
  EN: Yearly
  AR: سنوياً
- `forms-words.k016`
  EN: Monthly budget
  AR: الميزانية الشهرية
- `forms-words.k017`
  EN: AED
  AR: درهم
- `forms-words.k018`
  EN: Pieces
  AR: عدد القطع
- `forms-words.k019`
  EN: Fewer
  AR: أقل
- `forms-words.k020`
  EN: More
  AR: أكثر
- `forms-words.k021`
  EN: Loading your brief
  AR: جارٍ تحميل موجزك
- `forms-words.k022`
  EN: Thinking
  AR: جارٍ التفكير
- `forms-words.k023`
  EN: Your brief
  AR: موجزك
- `forms-words.k024`
  EN: Company
  AR: اسم الشركة
- `forms-words.k025`
  EN: Majlis Tea House
  AR: مجلس الشاي
- `forms-words.k026`
  EN: Saved just now.
  AR: تم الحفظ قبل لحظات.
- `forms-words.k027`
  EN: Verification code (wrong)
  AR: رمز التحقق (غير صحيح)
- `forms-words.k028`
  EN: Number verified.
  AR: تم التحقق من الرقم.

### guide-ae (10 lines, waiting)

- `guide-ae.title`
  EN: .ae domain names: point your domain name to your website
  AR: أسماء النطاقات `.ae`: توجيه اسم النطاق إلى موقعك
- `guide-ae.intro`
  EN: Names ending in `.ae` are bought through registrars that the UAE
  registry accredits. The steps are the same whichever accredited registrar
  you use.
  AR: تُشترى الأسماء المنتهية بـ `.ae` عبر شركات تسجيل معتمدة لدى سجل النطاقات
  في دولة الإمارات. والخطوات واحدة أياً كانت شركة التسجيل المعتمدة التي
  تستخدمها.
- `guide-ae.s1`
  EN: Find your registrar. If you have none yet, the TDRA publishes a list of
  accredited registrars on its `aeDA` pages. The UAE list we read (last
  updated 20/08/2025) shows du, Etisalat, BUZINESSWARE, Gate Hills, Host
  Arabia and AEserver, and it has further tabs for brand protectors and
  international registrars. The list is not a recommendation.
  AR: حدّد شركة التسجيل لديك. وإن لم تكن لديك شركة بعد، فتنشر الهيئة العامة
  لتنظيم قطاع الاتصالات والحكومة الرقمية (TDRA) قائمة بالشركات المعتمدة في
  صفحات `aeDA`. وتُظهر القائمة الإماراتية التي قرأناها (آخر تحديث 20/08/2025)
  du وEtisalat وBUZINESSWARE وGate Hills وHost Arabia وAEserver، وفيها تبويبات
  أخرى لحماة العلامات التجارية والشركات الدولية. والقائمة ليست توصية.
- `guide-ae.s2`
  EN: Sign in to your registrar's client area and open the list of your domain
  names.
  AR: سجّل الدخول إلى منطقة العملاء لدى شركة التسجيل وافتح قائمة أسماء
  نطاقاتك.
- `guide-ae.s3`
  EN: Open your `.ae` domain name and find where its DNS records are edited.
  It depends on where your name servers point: the registrar's `DNS
  Management`, your host's `Zone Editor` in cPanel, or another provider such
  as Cloudflare.
  AR: افتح اسم نطاقك `.ae` وابحث عن موضع تعديل سجلات DNS الخاصة به. ويتوقف ذلك
  على الجهة التي تشير إليها خوادم الأسماء: أداة `DNS Management` لدى شركة
  التسجيل، أو `Zone Editor` في cPanel لدى جهة الاستضافة، أو مزوّد آخر مثل
  Cloudflare.
- `guide-ae.s4`
  EN: If the registrar asks whether to create DNS for the domain name,
  confirm. No record works until that is done.
  AR: إذا سألتك شركة التسجيل عن إنشاء DNS لاسم النطاق فأكّد ذلك؛ إذ لا يعمل أي
  سجل قبل ذلك.
- `guide-ae.s5`
  EN: Add the `A` record for the main name and the `CNAME` record for `www`
  with the values from your host, then save.
  AR: أضف سجل `A` للاسم الرئيس وسجل `CNAME` للعنوان `www` بالقيم التي زوّدتك
  بها جهة الاستضافة، ثم احفظ.
- `guide-ae.s6`
  EN: Wait. At one registrar whose help page we read, changes usually work
  within a couple of hours.
  AR: انتظر؛ ففي شركة تسجيل واحدة قرأنا صفحة المساعدة الخاصة بها تسري
  التغييرات عادةً خلال ساعتين تقريباً.
- `guide-ae.n1`
  EN: Editing or deleting the wrong `A` or `MX` record can take your website
  or email offline. If you are not sure, ask your registrar's support to add
  the records for you.
  AR: قد يؤدي تعديل سجل `A` أو `MX` الخاطئ أو حذفه إلى توقف موقعك أو بريدك
  الإلكتروني. وإن لم تكن متأكداً فاطلب من دعم شركة التسجيل أن تضيف السجلات
  نيابةً عنك.
- `guide-ae.n2`
  EN: Each registrar has its own screens. If yours is not shown here, look for
  `DNS`, `DNS Management` or `Zone Editor` in the settings of the domain name.
  AR: لكل شركة تسجيل شاشاتها الخاصة. فإن لم تكن شركتك مذكورة هنا فابحث عن
  `DNS` أو `DNS Management` أو `Zone Editor` في إعدادات اسم النطاق.

### guide-check (11 lines, waiting)

- `guide-check.title`
  EN: Check that your website is live
  AR: تحقّق من أن موقعك يعمل
- `guide-check.intro`
  EN: When the DNS records have had time to spread, check that your domain
  name opens your website, that it is secure, and that every page works.
  AR: بعد أن تأخذ سجلات DNS وقتها في الانتشار، تحقّق من أن اسم نطاقك يفتح
  موقعك، وأنه آمن، وأن كل صفحة تعمل.
- `guide-check.s1`
  EN: Wait for the time your registrar gave. It is often under an hour and can
  be up to 48 hours.
  AR: انتظر المدة التي ذكرتها شركة التسجيل؛ فهي غالباً أقل من ساعة وقد تصل إلى
  48 ساعة.
- `guide-check.s2`
  EN: Open `https://yourdomain.ae` and `https://www.yourdomain.ae` in a
  private browser window. Both should open your website.
  AR: افتح `https://yourdomain.ae` و`https://www.yourdomain.ae` في نافذة متصفح
  خاصة. ينبغي أن يفتح كلاهما موقعك.
- `guide-check.s3`
  EN: Look for the padlock beside the address. If the browser warns about the
  connection, read the HTTPS page.
  AR: ابحث عن القفل بجانب العنوان. وإذا حذّر المتصفح من الاتصال فاقرأ صفحة
  HTTPS.
- `guide-check.s4`
  EN: Test on your phone using mobile data instead of your Wi-Fi. Your own
  network may still remember the old address.
  AR: جرّب على هاتفك باستخدام بيانات الجوال بدلاً من شبكة الواي فاي؛ فقد تتذكر
  شبكتك الخاصة العنوان القديم.
- `guide-check.s5`
  EN: Optional: in a command window run `nslookup yourdomain.ae`. The answer
  should show the address from your host.
  AR: اختياري: في نافذة أوامر شغّل `nslookup yourdomain.ae`. ينبغي أن تُظهر
  الإجابة العنوان الذي زوّدتك به جهة الاستضافة.
- `guide-check.s6`
  EN: Open every page. Check the pictures, the menu links, any forms and both
  the English and Arabic versions.
  AR: افتح كل صفحة. وتحقق من الصور وروابط القائمة وأي نماذج، ومن النسختين
  الإنجليزية والعربية.
- `guide-check.s7`
  EN: If something is wrong, note the page and what you see, and tell us.
  AR: إذا وجدت خللاً فدوّن الصفحة وما تراه، وأخبرنا به.
- `guide-check.n1`
  EN: Your browser may keep an old copy. Press `Ctrl+F5` on Windows or
  `Cmd+Shift+R` on a Mac to load the page again.
  AR: قد يحتفظ متصفحك بنسخة قديمة. اضغط `Ctrl+F5` في ويندوز أو `Cmd+Shift+R`
  في ماك لتحميل الصفحة من جديد.
- `guide-check.n2`
  EN: Do not worry if it does not work at once. Waiting is normal after a DNS
  change.
  AR: لا تقلق إن لم يعمل الموقع فوراً؛ فالانتظار أمر طبيعي بعد تغيير DNS.

### guide-cloudflare-pages (12 lines, waiting)

- `guide-cloudflare-pages.title`
  EN: Cloudflare Pages: publish your website and add your domain
  AR: Cloudflare Pages: نشر موقعك وإضافة اسم نطاقك
- `guide-cloudflare-pages.intro`
  EN: Cloudflare Pages publishes a prebuilt website folder by drag and drop.
  The site is served at an address ending in `pages.dev`. You can then add
  your own domain name.
  AR: تنشر Cloudflare Pages مجلد موقع جاهزاً بالسحب والإفلات. ويُقدَّم الموقع
  على عنوان ينتهي بـ `pages.dev`، ثم يمكنك إضافة اسم نطاقك الخاص.
- `guide-cloudflare-pages.s1`
  EN: Unzip your delivery. Make a new folder and copy into it every file and
  folder except `guide` and `README.txt`.
  AR: فُكَّ ضغط الملف الذي تسلّمته. أنشئ مجلداً جديداً وانسخ إليه كل ملف ومجلد
  باستثناء `guide` و`README.txt`.
- `guide-cloudflare-pages.s2`
  EN: In the Cloudflare dashboard go to `Workers & Pages`.
  AR: في لوحة تحكم Cloudflare انتقل إلى `Workers & Pages`.
- `guide-cloudflare-pages.s3`
  EN: Select `Create application`, then `Get started`, then `Drag and drop
  your files`.
  AR: اختر `Create application`، ثم `Get started`، ثم `Drag and drop your
  files`.
- `guide-cloudflare-pages.s4`
  EN: Type a project name, drag in your folder and select `Deploy site`.
  AR: اكتب اسم المشروع، واسحب مجلدك وأفلته، ثم اختر `Deploy site`.
- `guide-cloudflare-pages.s5`
  EN: Your website is served at `<project name>.pages.dev`. Open it and check
  the pages.
  AR: يُقدَّم موقعك على العنوان `<project name>.pages.dev`. افتحه وتحقق من
  الصفحات.
- `guide-cloudflare-pages.s6`
  EN: To use your own domain name, open your project, then `Custom domains`.
  Select `Set up a custom domain`, type the domain name and select `Continue`.
  AR: لاستخدام اسم نطاقك افتح مشروعك ثم `Custom domains`. اختر `Set up a
  custom domain`، واكتب اسم النطاق، ثم اختر `Continue`.
- `guide-cloudflare-pages.s7`
  EN: For a main name, the domain must be a zone on your Cloudflare account,
  with its name servers pointed to Cloudflare. Cloudflare then creates the
  `CNAME` record for you.
  AR: للاسم الرئيس يجب أن يكون النطاق منطقة (zone) في حسابك لدى Cloudflare،
  وأن تشير خوادم أسمائه إلى Cloudflare. وعندها تنشئ Cloudflare سجل `CNAME`
  نيابةً عنك.
- `guide-cloudflare-pages.s8`
  EN: For a subdomain such as `www`, you can keep your current DNS: add a
  `CNAME` record that points to `<project name>.pages.dev`.
  AR: أما العنوان الفرعي مثل `www` فيمكنك إبقاء DNS الحالي لديك: أضف سجل
  `CNAME` يشير إلى `<project name>.pages.dev`.
- `guide-cloudflare-pages.n1`
  EN: Drag and drop accepts up to 1,000 files, each up to 25 MiB.
  AR: يقبل السحب والإفلات ما يصل إلى 1,000 ملف، لا يتجاوز كل ملف 25 ميغابايت.
- `guide-cloudflare-pages.n2`
  EN: To publish an update, select `Create a new deployment` and drag in the
  new folder.
  AR: لنشر تحديث اختر `Create a new deployment` ثم اسحب المجلد الجديد وأفلته.

### guide-cloudflare (9 lines, waiting)

- `guide-cloudflare.title`
  EN: Cloudflare Registrar: point your domain name to your website
  AR: Cloudflare Registrar: توجيه اسم النطاق إلى موقعك الإلكتروني
- `guide-cloudflare.intro`
  EN: Use this page when your domain name is registered with Cloudflare
  Registrar. Its DNS records are edited in your Cloudflare dashboard.
  AR: استخدم هذه الصفحة إذا كان اسم نطاقك مسجَّلاً لدى Cloudflare Registrar.
  وتُعدَّل سجلات DNS الخاصة به في لوحة تحكم Cloudflare.
- `guide-cloudflare.s1`
  EN: Sign in to the Cloudflare dashboard and choose your domain name.
  AR: سجّل الدخول إلى لوحة تحكم Cloudflare واختر اسم نطاقك.
- `guide-cloudflare.s2`
  EN: Open the `DNS Records` page and select `Add record`.
  AR: افتح الصفحة `DNS Records` ثم اختر `Add record`.
- `guide-cloudflare.s3`
  EN: Choose `A` as the `Type`, enter `@` as the name (your main name) and the
  address from your host as the content.
  AR: اختر `A` نوعاً، وأدخل `@` اسماً (وهو الاسم الرئيس)، وأدخل العنوان الذي
  زوّدتك به جهة الاستضافة في خانة المحتوى.
- `guide-cloudflare.s4`
  EN: Select `Save`. Add a second record: type `CNAME`, name `www`, target the
  name your host gave you.
  AR: اختر `Save`. ثم أضف سجلاً ثانياً: النوع `CNAME` والاسم `www` والوجهة هي
  الاسم الذي زوّدتك به جهة الاستضافة.
- `guide-cloudflare.s5`
  EN: Look at `Proxy status`. It decides whether visitors' traffic goes
  through Cloudflare. If your host's instructions ask for the record to point
  straight to it, choose `DNS only`. Then select `Save`.
  AR: انظر إلى `Proxy status`؛ فهو يحدد ما إذا كانت حركة الزوّار تمر عبر
  Cloudflare. وإذا طلبت تعليمات جهة الاستضافة أن يشير السجل إليها مباشرة فاختر
  `DNS only`. ثم اختر `Save`.
- `guide-cloudflare.n1`
  EN: To change a record later, select `Edit` on it, make the change and
  select `Save`.
  AR: لتعديل سجل لاحقاً اختر `Edit` عليه، وأجرِ التغيير، ثم اختر `Save`.
- `guide-cloudflare.n2`
  EN: Cloudflare Registrar renews your domain name automatically by default.
  Keep the payment details in your account up to date.
  AR: تجدّد Cloudflare Registrar اسم نطاقك تلقائياً بشكل افتراضي. أبقِ بيانات
  الدفع في حسابك محدّثة.

### guide-cpanel (13 lines, waiting)

- `guide-cpanel.title`
  EN: cPanel shared hosting: upload your website
  AR: استضافة cPanel المشتركة: رفع موقعك
- `guide-cpanel.intro`
  EN: Many shared hosting plans use cPanel. Your host gives you the address of
  cPanel and your user name and password. You can upload with File Manager or
  with FTP.
  AR: تستخدم كثير من خطط الاستضافة المشتركة لوحة cPanel. وتزوّدك جهة الاستضافة
  بعنوان cPanel واسم المستخدم وكلمة المرور. ويمكنك الرفع بأداة File Manager أو
  ببروتوكول FTP.
- `guide-cpanel.s1`
  EN: Make a zip file of your website files and folders only. Leave out the
  `guide` folder and `README.txt`.
  AR: أنشئ ملف ضغط (zip) يضم ملفات موقعك ومجلداته فقط، واستثنِ المجلد `guide`
  والملف `README.txt`.
- `guide-cpanel.s2`
  EN: Sign in to cPanel and open `File Manager` under `Files`.
  AR: سجّل الدخول إلى cPanel وافتح `File Manager` ضمن `Files`.
- `guide-cpanel.s3`
  EN: Open the document root of your domain name, normally `public_html`.
  AR: افتح المجلد الجذري لاسم نطاقك (document root)، وهو عادةً `public_html`.
- `guide-cpanel.s4`
  EN: Select `Upload` in the toolbar and upload your zip file by dragging it
  in or with `Select File`.
  AR: اختر `Upload` من شريط الأدوات وارفع ملف الضغط بسحبه وإفلاته أو باستخدام
  `Select File`.
- `guide-cpanel.s5`
  EN: Select the uploaded zip file and click `Extract` in the toolbar. The
  files must sit directly in the document root.
  AR: اختر ملف الضغط المرفوع وانقر `Extract` في شريط الأدوات. ويجب أن تستقر
  الملفات مباشرة داخل المجلد الجذري.
- `guide-cpanel.s6`
  EN: To use FTP instead, open `FTP Accounts` in cPanel, type a user name,
  choose the domain name, set a password and select `Create FTP Account`.
  AR: للرفع عبر FTP بدلاً من ذلك افتح `FTP Accounts` في cPanel، واكتب اسم
  مستخدم، واختر اسم النطاق، وعيّن كلمة مرور، ثم اختر `Create FTP Account`.
- `guide-cpanel.s7`
  EN: In an FTP program such as FileZilla, connect with that user name and
  password and the host name your host gives you, and upload your files into
  the document root.
  AR: في برنامج FTP مثل FileZilla اتصل باسم المستخدم وكلمة المرور تلك واسم
  المضيف الذي تزوّدك به جهة الاستضافة، وارفع ملفاتك إلى المجلد الجذري.
- `guide-cpanel.s8`
  EN: Open your domain name in a browser and check the pages.
  AR: افتح اسم نطاقك في المتصفح وتحقق من الصفحات.
- `guide-cpanel.n1`
  EN: File Manager cannot upload a folder, only files, so upload the zip file
  and extract it.
  AR: لا تستطيع File Manager رفع مجلد، بل ملفات فقط؛ لذلك ارفع ملف الضغط ثم
  استخرجه.
- `guide-cpanel.n2`
  EN: If your host has not turned FTP on for your account, use File Manager.
  AR: إذا لم تفعّل جهة الاستضافة FTP لحسابك فاستخدم File Manager.
- `guide-cpanel.n3`
  EN: If your name servers point to your host, DNS records are edited in `Zone
  Editor` in cPanel. Otherwise edit them at your registrar.
  AR: إذا كانت خوادم أسمائك تشير إلى جهة الاستضافة فتُعدَّل سجلات DNS في `Zone
  Editor` داخل cPanel، وإلا فعدّلها لدى شركة التسجيل.

### guide-dns (12 lines, waiting)

- `guide-dns.title`
  EN: DNS records: how your domain name finds your website
  AR: سجلات DNS: كيف يجد اسم نطاقك موقعك الإلكتروني
- `guide-dns.intro`
  EN: DNS records are the entries that tell the internet where your website
  lives. Your host gives you the values. You enter them where your domain
  name's DNS records are kept.
  AR: سجلات DNS هي المدخلات التي تخبر الإنترنت بمكان موقعك. وتزوّدك جهة
  الاستضافة بالقيم، وتُدخلها في الموضع الذي تُحفظ فيه سجلات DNS لاسم نطاقك.
- `guide-dns.s1`
  EN: Get the values from your host. Each host page says where to find them.
  You need an address (an `A` record) for the main name and a name (a `CNAME`
  record) for `www`.
  AR: احصل على القيم من جهة الاستضافة. وتبيّن صفحة كل جهة أين تجدها. تحتاج إلى
  عنوان (سجل `A`) للاسم الرئيس واسم (سجل `CNAME`) للعنوان `www`.
- `guide-dns.s2`
  EN: Find where your DNS records are kept. It is the company that your name
  servers point to. That may be your registrar, your host or a service such as
  Cloudflare. If you are unsure, ask your registrar.
  AR: حدّد الموضع الذي تُحفظ فيه سجلات DNS لديك. إنه الجهة التي تشير إليها
  خوادم الأسماء، وقد تكون شركة التسجيل أو جهة الاستضافة أو خدمة مثل
  Cloudflare. وإن لم تكن متأكداً فاسأل شركة التسجيل.
- `guide-dns.s3`
  EN: Open the DNS settings there. Your registrar's page in this guide shows
  the buttons to use.
  AR: افتح إعدادات DNS هناك. وتبيّن لك صفحة شركة التسجيل في هذا الدليل الأزرار
  المطلوبة.
- `guide-dns.s4`
  EN: Remove old records for the same names that point somewhere else, such as
  a temporary page. Two records for one name conflict.
  AR: احذف السجلات القديمة للأسماء نفسها إن كانت تشير إلى جهة أخرى، مثل صفحة
  مؤقتة؛ فوجود سجلين للاسم الواحد يسبب تعارضاً.
- `guide-dns.s5`
  EN: Add the `A` record: the name is `@` (or blank, as your provider shows)
  and the value is the address from your host.
  AR: أضف سجل `A`: الاسم هو `@` (أو فارغ بحسب ما يعرضه مزوّدك) والقيمة هي
  العنوان الذي زوّدتك به جهة الاستضافة.
- `guide-dns.s6`
  EN: Add the `CNAME` record: the name is `www` and the value is the name your
  host gave you.
  AR: أضف سجل `CNAME`: الاسم هو `www` والقيمة هي الاسم الذي زوّدتك به جهة
  الاستضافة.
- `guide-dns.s7`
  EN: Save. Then wait: a change can take from a few minutes to 24 hours, and
  sometimes up to 48 hours, to reach everyone.
  AR: احفظ. ثم انتظر؛ فقد يستغرق وصول التغيير إلى الجميع من بضع دقائق إلى 24
  ساعة، وأحياناً حتى 48 ساعة.
- `guide-dns.n1`
  EN: Leave email records (`MX` and `TXT`) alone unless your email provider
  asks you to change them. Changing them can stop your email.
  AR: لا تغيّر سجلات البريد الإلكتروني (`MX` و`TXT`) ما لم يطلب منك مزوّد
  بريدك ذلك؛ فتغييرها قد يوقف بريدك.
- `guide-dns.n2`
  EN: A `CNAME` record cannot sit on the bare name at most providers. Hosts
  that support the bare name give an `A` record, or an `ALIAS` or `ANAME`
  record, for it instead.
  AR: لا يقبل معظم المزوّدين سجل `CNAME` على الاسم الرئيس المجرد. والجهات التي
  تدعم الاسم المجرد تعطيك بدلاً من ذلك سجل `A` أو سجل `ALIAS` أو `ANAME`.
- `guide-dns.n3`
  EN: Leave the lifetime (`TTL`) at its default unless your host says
  otherwise.
  AR: أبقِ مدة الصلاحية (`TTL`) على قيمتها الافتراضية ما لم تطلب جهة الاستضافة
  غير ذلك.

### guide-github-pages (11 lines, waiting)

- `guide-github-pages.title`
  EN: GitHub Pages: publish your website and add your domain
  AR: GitHub Pages: نشر موقعك وإضافة اسم نطاقك
- `guide-github-pages.intro`
  EN: GitHub Pages publishes the website files stored in a GitHub repository.
  Anyone can read a Pages site, so use it only for a website meant to be
  public. On a free account the repository must be public.
  AR: تنشر GitHub Pages ملفات الموقع المحفوظة في مستودع على GitHub. ويستطيع أي
  شخص قراءة موقع Pages، فلا تستخدمها إلا لموقع مخصص للعموم. وفي الحساب المجاني
  يجب أن يكون المستودع عاماً.
- `guide-github-pages.s1`
  EN: Create a GitHub account, select the plus icon, choose `New repository`,
  type a name, choose public and select `Create repository`.
  AR: أنشئ حساباً على GitHub، واختر أيقونة الزائد، ثم `New repository`، واكتب
  اسماً، واختر مستودعاً عاماً، ثم اختر `Create repository`.
- `guide-github-pages.s2`
  EN: In the repository select `Add file`, then `Upload files`, and drag in
  your website files and folders, without `guide` and `README.txt`. Select
  `Commit changes`.
  AR: في المستودع اختر `Add file` ثم `Upload files`، واسحب ملفات موقعك
  ومجلداته دون `guide` و`README.txt`. ثم اختر `Commit changes`.
- `guide-github-pages.s3`
  EN: Open the repository `Settings`, then `Pages`, and choose the publishing
  source: the branch that holds your files.
  AR: افتح `Settings` للمستودع ثم `Pages`، واختر مصدر النشر: الفرع الذي يضم
  ملفاتك.
- `guide-github-pages.s4`
  EN: Under `Custom domain` type your domain name and select `Save`. Do this
  before you change anything at your DNS provider.
  AR: ضمن `Custom domain` اكتب اسم نطاقك واختر `Save`. افعل ذلك قبل تغيير أي
  شيء لدى مزوّد DNS.
- `guide-github-pages.s5`
  EN: At your DNS provider add four `A` records for the main name:
  `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and
  `185.199.111.153`.
  AR: لدى مزوّد DNS أضف أربعة سجلات `A` للاسم الرئيس: `185.199.108.153`
  و`185.199.109.153` و`185.199.110.153` و`185.199.111.153`.
- `guide-github-pages.s6`
  EN: Add a `CNAME` record for `www` that points to `<user>.github.io`,
  without the repository name.
  AR: أضف سجل `CNAME` للعنوان `www` يشير إلى `<user>.github.io` دون اسم
  المستودع.
- `guide-github-pages.s7`
  EN: Wait up to 24 hours. Then, under `Pages`, select `Enforce HTTPS`.
  AR: انتظر حتى 24 ساعة. ثم اختر `Enforce HTTPS` ضمن `Pages`.
- `guide-github-pages.n1`
  EN: A browser upload takes up to 100 files at a time and each file up to 25
  MiB.
  AR: يقبل الرفع من المتصفح حتى 100 ملف في المرة الواحدة، ولا يتجاوز حجم كل
  ملف 25 ميغابايت.
- `guide-github-pages.n2`
  EN: Adding the domain name to GitHub before the DNS records stops someone
  else publishing a site under your name.
  AR: إضافة اسم النطاق إلى GitHub قبل سجلات DNS تمنع غيرك من نشر موقع باسمك.

### guide-godaddy (11 lines, waiting)

- `guide-godaddy.title`
  EN: GoDaddy: point your domain name to your website
  AR: GoDaddy: توجيه اسم النطاق إلى موقعك الإلكتروني
- `guide-godaddy.intro`
  EN: Use this page when your domain name is registered with GoDaddy and uses
  GoDaddy name servers. Your host gives you the values to enter: an address
  for the main name and a name for `www`.
  AR: استخدم هذه الصفحة إذا كان اسم نطاقك مسجَّلاً لدى GoDaddy ويستخدم خوادم
  الأسماء الخاصة بها. تزوّدك جهة الاستضافة بالقيم المطلوبة: عنوان للاسم الرئيس
  واسم للعنوان `www`.
- `guide-godaddy.s1`
  EN: Sign in to your GoDaddy `Domain Portfolio`.
  AR: سجّل الدخول إلى `Domain Portfolio` في حسابك لدى GoDaddy.
- `guide-godaddy.s2`
  EN: Select your domain name to open `Domain Settings`, then select `DNS`.
  AR: اختر اسم النطاق لفتح `Domain Settings`، ثم اختر `DNS`.
- `guide-godaddy.s3`
  EN: Delete any old `A` or `CNAME` record for the same name, such as a
  temporary page. Two records for one name conflict.
  AR: احذف أي سجل `A` أو `CNAME` قديم للاسم نفسه، مثل صفحة مؤقتة؛ فوجود سجلين
  للاسم الواحد يسبب تعارضاً.
- `guide-godaddy.s4`
  EN: Select `Add New Record` and choose `A` as the `Type`. Enter `@` as the
  `Name` and the address from your host as the `Value`.
  AR: اختر `Add New Record` ثم اختر النوع `A`. أدخل `@` في خانة `Name`
  والعنوان الذي زوّدتك به جهة الاستضافة في خانة `Value`.
- `guide-godaddy.s5`
  EN: Select `Add New Record` again and choose `CNAME`. Enter `www` as the
  `Name` and the name your host gave you as the `Value`.
  AR: اختر `Add New Record` مرة أخرى ثم اختر `CNAME`. أدخل `www` في خانة
  `Name` والاسم الذي زوّدتك به جهة الاستضافة في خانة `Value`.
- `guide-godaddy.s6`
  EN: Select `Save`. If GoDaddy asks for a verification code, enter the code
  it sends you.
  AR: اختر `Save`. وإذا طلبت GoDaddy رمز تحقق فأدخل الرمز الذي ترسله إليك.
- `guide-godaddy.s7`
  EN: Wait. Most changes work within an hour and can take up to 48 hours.
  AR: انتظر؛ تسري معظم التغييرات خلال ساعة، وقد تستغرق حتى 48 ساعة.
- `guide-godaddy.n1`
  EN: To make `www` open the same page as your main name, use `@` as the
  `Value` of the `www` record.
  AR: لكي يفتح `www` الصفحة نفسها التي يفتحها الاسم الرئيس، استخدم `@` قيمةً
  لسجل `www`.
- `guide-godaddy.n2`
  EN: These steps apply when your domain name uses GoDaddy name servers. If it
  does not, edit the records where the name servers point, as the DNS records
  page explains.
  AR: تنطبق هذه الخطوات متى كان اسم النطاق يستخدم خوادم أسماء GoDaddy. وإن لم
  يكن كذلك فعدّل السجلات في الجهة التي تشير إليها خوادم الأسماء، كما تبيّن
  صفحة سجلات DNS.

### guide-hostinger (13 lines, waiting)

- `guide-hostinger.title`
  EN: Hostinger: upload your website and point your domain name
  AR: Hostinger: رفع موقعك وتوجيه اسم نطاقك
- `guide-hostinger.intro`
  EN: Hostinger is both a registrar and a host. This page covers uploading the
  website to a Hostinger hosting plan and pointing a domain name that is
  registered with Hostinger.
  AR: Hostinger شركة تسجيل نطاقات وجهة استضافة في آن واحد. تغطي هذه الصفحة رفع
  الموقع إلى خطة استضافة لدى Hostinger وتوجيه اسم نطاق مسجَّل لديها.
- `guide-hostinger.s1`
  EN: Make a zip file of your website files and folders only. Leave out the
  `guide` folder and `README.txt`.
  AR: أنشئ ملف ضغط (zip) يضم ملفات موقعك ومجلداته فقط، واستثنِ المجلد `guide`
  والملف `README.txt`.
- `guide-hostinger.s2`
  EN: Sign in to the Hostinger dashboard and open `File Manager` under
  `Files`.
  AR: سجّل الدخول إلى لوحة تحكم Hostinger وافتح `File Manager` ضمن القسم
  `Files`.
- `guide-hostinger.s3`
  EN: Open the `public_html` folder.
  AR: افتح المجلد `public_html`.
- `guide-hostinger.s4`
  EN: Select the `Upload Files` icon in the upper-right menu and upload your
  zip file.
  AR: اختر أيقونة `Upload Files` في القائمة العلوية اليمنى وارفع ملف الضغط.
- `guide-hostinger.s5`
  EN: Right-click the uploaded file and choose `Extract`, so that the files
  sit directly in `public_html`.
  AR: انقر الملف المرفوع بزر الفأرة الأيمن واختر `Extract` لتستقر الملفات
  مباشرة داخل `public_html`.
- `guide-hostinger.s6`
  EN: To point a domain name registered with Hostinger, open the `Domain
  portfolio` page, select `Manage` next to it and choose `DNS / Nameservers`.
  AR: لتوجيه اسم نطاق مسجَّل لدى Hostinger افتح الصفحة `Domain portfolio`،
  واختر `Manage` بجانبه، ثم اختر `DNS / Nameservers`.
- `guide-hostinger.s7`
  EN: Delete old `A`, `AAAA` or `CNAME` records for `@` and `www`, then add
  the `A` records with the server address Hostinger shows for your plan.
  AR: احذف سجلات `A` أو `AAAA` أو `CNAME` القديمة للاسمين `@` و`www`، ثم أضف
  سجلات `A` بعنوان الخادم الذي تعرضه Hostinger لخطتك.
- `guide-hostinger.s8`
  EN: Wait. The change can take up to 24 hours to reach everyone.
  AR: انتظر؛ فقد يستغرق وصول التغيير إلى الجميع حتى 24 ساعة.
- `guide-hostinger.n1`
  EN: To upload with an FTP program such as FileZilla instead, find the FTP
  host name, user name and password under `FTP Accounts` in the `Files`
  section, and upload into `public_html`.
  AR: وللرفع ببرنامج FTP مثل FileZilla بدلاً من ذلك، ستجد اسم مضيف FTP واسم
  المستخدم وكلمة المرور ضمن `FTP Accounts` في القسم `Files`، ثم ارفع الملفات
  إلى `public_html`.
- `guide-hostinger.n2`
  EN: The `Import Website` tool in the dashboard accepts `.zip`, `.tar` and
  `.tar.gz` files up to 256 MB and extracts them into `public_html`.
  AR: تقبل أداة `Import Website` في لوحة التحكم ملفات `.zip` و`.tar`
  و`.tar.gz` حتى 256 ميغابايت، وتستخرجها داخل `public_html`.
- `guide-hostinger.n3`
  EN: The Hostinger page we read describes the `A` records for a VPS plan. For
  another plan, use the address shown in your plan's page.
  AR: تصف صفحة Hostinger التي قرأناها سجلات `A` لخطة الخادم الافتراضي (VPS).
  أما في خطة أخرى فاستخدم العنوان المعروض في صفحة خطتك.

### guide-https (11 lines, waiting)

- `guide-https.title`
  EN: HTTPS: the padlock that keeps visitors safe
  AR: HTTPS: القفل الذي يحمي زوّارك
- `guide-https.intro`
  EN: HTTPS encrypts what visitors send to your website, and the browser shows
  a padlock beside the address. Most hosts give you a free certificate by
  themselves once your DNS records are working.
  AR: يشفّر HTTPS ما يرسله الزوّار إلى موقعك، ويعرض المتصفح قفلاً بجانب
  العنوان. وتمنحك معظم جهات الاستضافة شهادة مجانية من تلقاء نفسها متى عملت
  سجلات DNS.
- `guide-https.s1`
  EN: Finish the DNS records first. A certificate can only be issued once your
  domain name points to your host.
  AR: أنهِ سجلات DNS أولاً؛ فلا تُصدَر الشهادة إلا بعد أن يشير اسم نطاقك إلى
  جهة الاستضافة.
- `guide-https.s2`
  EN: Netlify: it creates and renews a free certificate for your domain name
  automatically. Check `Domain management` for the certificate status.
  AR: Netlify: تنشئ شهادة مجانية لاسم نطاقك وتجدّدها تلقائياً. راجع `Domain
  management` لمعرفة حالة الشهادة.
- `guide-https.s3`
  EN: Vercel: it tries to create a certificate for every domain name added to
  a project. It works once the DNS records are added and have spread.
  AR: Vercel: تحاول إنشاء شهادة لكل اسم نطاق يُضاف إلى مشروع، وتنجح متى أُضيفت
  سجلات DNS وانتشرت.
- `guide-https.s4`
  EN: Cloudflare: free certificates are issued automatically for domain names
  added to and active on Cloudflare.
  AR: Cloudflare: تُصدَر الشهادات المجانية تلقائياً لأسماء النطاقات المضافة
  إلى Cloudflare والمفعّلة فيها.
- `guide-https.s5`
  EN: GitHub Pages: after the DNS records work, open the repository
  `Settings`, then `Pages`, and select `Enforce HTTPS`.
  AR: GitHub Pages: بعد أن تعمل سجلات DNS افتح `Settings` للمستودع ثم `Pages`،
  واختر `Enforce HTTPS`.
- `guide-https.s6`
  EN: cPanel hosting: open `SSL/TLS Status` to see which domain names are
  secured, and run `AutoSSL` if your host offers it. If a domain name shows
  `Unsecured`, ask your host to help.
  AR: استضافة cPanel: افتح `SSL/TLS Status` لترى أسماء النطاقات المؤمَّنة،
  وشغّل `AutoSSL` إذا وفّرته جهة الاستضافة. وإذا ظهر اسم نطاق بحالة
  `Unsecured` فاطلب المساعدة من جهة الاستضافة.
- `guide-https.s7`
  EN: Open your website with `https://` and look for the padlock.
  AR: افتح موقعك بالبادئة `https://` وابحث عن القفل.
- `guide-https.n1`
  EN: If the browser warns about the connection, wait a little and try again.
  A certificate can take a while after the DNS records start to work.
  AR: إذا حذّر المتصفح من الاتصال فانتظر قليلاً ثم أعد المحاولة؛ فقد تستغرق
  الشهادة وقتاً بعد بدء عمل سجلات DNS.
- `guide-https.n2`
  EN: Do not buy a certificate unless your host asks you to. The hosts above
  issue free ones.
  AR: لا تشترِ شهادة ما لم تطلب منك جهة الاستضافة ذلك؛ فالجهات المذكورة أعلاه
  تصدر شهادات مجانية.

### guide-namecheap (12 lines, waiting)

- `guide-namecheap.title`
  EN: Namecheap: point your domain name to your website
  AR: Namecheap: توجيه اسم النطاق إلى موقعك الإلكتروني
- `guide-namecheap.intro`
  EN: Use this page when your domain name is registered with Namecheap and
  uses its own name servers (`BasicDNS`, `PremiumDNS` or `FreeDNS`).
  AR: استخدم هذه الصفحة إذا كان اسم نطاقك مسجَّلاً لدى Namecheap ويستخدم خوادم
  الأسماء الخاصة بها (`BasicDNS` أو `PremiumDNS` أو `FreeDNS`).
- `guide-namecheap.s1`
  EN: Sign in to your Namecheap account.
  AR: سجّل الدخول إلى حسابك لدى Namecheap.
- `guide-namecheap.s2`
  EN: Choose `Domain List` in the left menu, then select `Manage` next to your
  domain name.
  AR: اختر `Domain List` من القائمة اليسرى، ثم اختر `Manage` بجانب اسم النطاق.
- `guide-namecheap.s3`
  EN: Open the `Advanced DNS` tab and find the `Host records` section.
  AR: افتح التبويب `Advanced DNS` وابحث عن القسم `Host records`.
- `guide-namecheap.s4`
  EN: Remove any record for the same host that conflicts with the new one.
  AR: احذف أي سجل للمضيف نفسه يتعارض مع السجل الجديد.
- `guide-namecheap.s5`
  EN: Select `Add New Record`. Choose `A Record`, enter `@` as the `Host` and
  the address from your host as the value.
  AR: اختر `Add New Record`. اختر `A Record` وأدخل `@` في خانة `Host` والعنوان
  الذي زوّدتك به جهة الاستضافة في خانة القيمة.
- `guide-namecheap.s6`
  EN: Select `Add New Record` again. Choose `CNAME Record`, enter `www` as the
  `Host` and the name your host gave you as the value.
  AR: اختر `Add New Record` مرة أخرى. اختر `CNAME Record` وأدخل `www` في خانة
  `Host` والاسم الذي زوّدتك به جهة الاستضافة في خانة القيمة.
- `guide-namecheap.s7`
  EN: Select the green `Save changes` icon.
  AR: اختر أيقونة `Save changes` الخضراء.
- `guide-namecheap.s8`
  EN: Wait. New records normally take about 30 minutes.
  AR: انتظر؛ تستغرق السجلات الجديدة عادةً نحو 30 دقيقة.
- `guide-namecheap.n1`
  EN: Namecheap advises against a `CNAME` record on the bare domain name,
  because it can disturb email. Use the `A` record for the bare name and the
  `CNAME` record for `www`.
  AR: تنصح Namecheap بعدم إنشاء سجل `CNAME` للاسم الرئيس المجرد لأنه قد يعطّل
  البريد الإلكتروني. استخدم سجل `A` للاسم الرئيس وسجل `CNAME` للعنوان `www`.
- `guide-namecheap.n2`
  EN: If your domain name uses other name servers, edit the records at the
  company those name servers belong to.
  AR: إذا كان اسم نطاقك يستخدم خوادم أسماء أخرى فعدّل السجلات لدى الشركة التي
  تعود إليها خوادم الأسماء تلك.

### guide-netlify (11 lines, waiting)

- `guide-netlify.title`
  EN: Netlify: publish your website and add your domain name
  AR: Netlify: نشر موقعك وإضافة اسم نطاقك
- `guide-netlify.intro`
  EN: Netlify can publish your website folder by drag and drop. It gives the
  site a free address ending in `netlify.app` at once. You can then add your
  own domain name.
  AR: تستطيع Netlify نشر مجلد موقعك بالسحب والإفلات. وتمنح الموقع فوراً
  عنواناً مجانياً ينتهي بـ `netlify.app`، ثم يمكنك إضافة اسم نطاقك الخاص.
- `guide-netlify.s1`
  EN: Unzip your delivery. Make a new folder and copy into it every file and
  folder except `guide` and `README.txt`.
  AR: فُكَّ ضغط الملف الذي تسلّمته. أنشئ مجلداً جديداً وانسخ إليه كل ملف ومجلد
  باستثناء `guide` و`README.txt`.
- `guide-netlify.s2`
  EN: Sign in to Netlify and open its `Drag and Drop` publisher page. Drag
  your new folder into the `Deploy` zone.
  AR: سجّل الدخول إلى Netlify وافتح صفحة النشر `Drag and Drop`. اسحب مجلدك
  الجديد وأفلته في منطقة `Deploy`.
- `guide-netlify.s3`
  EN: Your website goes live on a Netlify address. Open it and check the
  pages.
  AR: يصبح موقعك متاحاً على عنوان من Netlify. افتحه وتحقق من الصفحات.
- `guide-netlify.s4`
  EN: Open `Domain management` and add your domain name to the site.
  AR: افتح `Domain management` وأضف اسم نطاقك إلى الموقع.
- `guide-netlify.s5`
  EN: For `www`, add a `CNAME` record at your DNS provider with `www` as the
  host, pointing to your Netlify address, for example
  `brave-curie-12345.netlify.app`.
  AR: للعنوان `www` أضف سجل `CNAME` لدى مزوّد DNS الخاص بك، بحيث يكون المضيف
  `www` ويشير إلى عنوانك على Netlify، مثل `brave-curie-12345.netlify.app`.
- `guide-netlify.s6`
  EN: For the main name, add an `ALIAS`, `ANAME` or flattened `CNAME` record
  pointing to `apex-loadbalancer.netlify.com`. If your DNS provider offers
  none of these, use the `A` record details that Netlify shows under `Pending
  DNS verification`.
  AR: للاسم الرئيس أضف سجل `ALIAS` أو `ANAME` أو `CNAME` المسطّح يشير إلى
  `apex-loadbalancer.netlify.com`. وإن لم يوفّر مزوّد DNS لديك أياً منها
  فاستخدم تفاصيل سجل `A` التي تعرضها Netlify ضمن `Pending DNS verification`.
- `guide-netlify.s7`
  EN: Save. It may take a full day for the settings to spread.
  AR: احفظ. وقد يستغرق انتشار الإعدادات يوماً كاملاً.
- `guide-netlify.n1`
  EN: To publish an update later, drag the new folder into the `Deploy` zone
  again.
  AR: لنشر تحديث لاحقاً اسحب المجلد الجديد وأفلته في منطقة `Deploy` مرة أخرى.
- `guide-netlify.n2`
  EN: Netlify issues a free certificate for your domain name by itself. The
  HTTPS page has the details.
  AR: تصدر Netlify شهادة مجانية لاسم نطاقك من تلقاء نفسها. وتجد التفاصيل في
  صفحة HTTPS.

### guide-porkbun (10 lines, waiting)

- `guide-porkbun.title`
  EN: Porkbun: point your domain name to your website
  AR: Porkbun: توجيه اسم النطاق إلى موقعك الإلكتروني
- `guide-porkbun.intro`
  EN: Use this page when your domain name is registered with Porkbun and you
  keep its DNS records at Porkbun.
  AR: استخدم هذه الصفحة إذا كان اسم نطاقك مسجَّلاً لدى Porkbun وتحتفظ بسجلات
  DNS الخاصة به لديها.
- `guide-porkbun.s1`
  EN: Log in to Porkbun, choose `ACCOUNT` in the top-right corner and select
  `Domain Management`.
  AR: سجّل الدخول إلى Porkbun، واختر `ACCOUNT` في الزاوية العلوية اليمنى ثم
  اختر `Domain Management`.
- `guide-porkbun.s2`
  EN: Find your domain name, open its `Details` drop-down list and click the
  edit icon next to `DNS Records`.
  AR: ابحث عن اسم نطاقك وافتح القائمة المنسدلة `Details` الخاصة به ثم انقر
  أيقونة التعديل بجانب `DNS Records`.
- `guide-porkbun.s3`
  EN: In the `Current Records` section, delete any `ALIAS`, `CNAME` or `A`
  record that points somewhere else, using the trash can icon.
  AR: في القسم `Current Records` احذف أي سجل `ALIAS` أو `CNAME` أو `A` يشير
  إلى جهة أخرى، بالنقر على أيقونة سلة المهملات.
- `guide-porkbun.s4`
  EN: At the top, add a record: `Type` is `A - Address record`, leave `Host`
  blank and enter the address from your host as the `Answer`. Click `Add`.
  AR: في الأعلى أضف سجلاً: النوع `A - Address record`، واترك خانة `Host`
  فارغة، وأدخل العنوان الذي زوّدتك به جهة الاستضافة في خانة `Answer`. ثم انقر
  `Add`.
- `guide-porkbun.s5`
  EN: Add a second record: the same type, `www` as the `Host` and the same
  address as the `Answer`. Click `Add`.
  AR: أضف سجلاً ثانياً: النوع نفسه، و`www` في خانة `Host`، والعنوان نفسه في
  خانة `Answer`. ثم انقر `Add`.
- `guide-porkbun.s6`
  EN: Close the `Manage DNS Records` window with the `X` icon.
  AR: أغلق نافذة `Manage DNS Records` بالنقر على أيقونة `X`.
- `guide-porkbun.n1`
  EN: If your host gives you a `CNAME` record instead of an address, enter
  exactly what your host gave you.
  AR: إذا زوّدتك جهة الاستضافة بسجل `CNAME` بدلاً من عنوان، فأدخل ما زوّدتك به
  كما هو تماماً.
- `guide-porkbun.n2`
  EN: Changes usually start to work after about five minutes.
  AR: تبدأ التغييرات عادةً بالعمل بعد نحو خمس دقائق.

### guide-squarespace (11 lines, waiting)

- `guide-squarespace.title`
  EN: Squarespace Domains: point your domain name to your website
  AR: Squarespace Domains: توجيه اسم النطاق إلى موقعك الإلكتروني
- `guide-squarespace.intro`
  EN: Use this page when your domain name is registered with Squarespace
  Domains, including names that used to be registered with Google Domains.
  AR: استخدم هذه الصفحة إذا كان اسم نطاقك مسجَّلاً لدى Squarespace Domains،
  بما في ذلك الأسماء التي كانت مسجّلة سابقاً لدى Google Domains.
- `guide-squarespace.s1`
  EN: Open your domains dashboard at Squarespace and click your domain name.
  Each domain name has its own DNS records.
  AR: افتح لوحة النطاقات في Squarespace وانقر اسم نطاقك. لكل اسم نطاق سجلات
  DNS خاصة به.
- `guide-squarespace.s2`
  EN: Click `DNS` in the side panel.
  AR: انقر `DNS` في اللوحة الجانبية.
- `guide-squarespace.s3`
  EN: Look at the records already there before you change anything. Deleting
  or editing a record changes how your domain name connects, so change only
  what your host's instructions ask for.
  AR: اطّلع على السجلات الموجودة قبل أن تغيّر أي شيء. فحذف سجل أو تعديله يغيّر
  طريقة اتصال اسم نطاقك، لذلك لا تغيّر إلا ما تطلبه تعليمات جهة الاستضافة.
- `guide-squarespace.s4`
  EN: To edit a record, hover over it and click the pencil. To delete one,
  click the red trash can and confirm.
  AR: لتعديل سجل مرّر المؤشر فوقه وانقر القلم. ولحذف سجل انقر سلة المهملات
  الحمراء ثم أكّد.
- `guide-squarespace.s5`
  EN: Squarespace asks for your password, or for your two-factor
  authentication method, before it saves a change. Enter it and click
  `Continue`.
  AR: تطلب Squarespace كلمة المرور، أو طريقة المصادقة الثنائية، قبل حفظ أي
  تغيير. أدخلها وانقر `Continue`.
- `guide-squarespace.s6`
  EN: Add the `A` record for the main name and the `CNAME` record for `www`
  with the values from your host.
  AR: أضف سجل `A` للاسم الرئيس وسجل `CNAME` للعنوان `www` بالقيم التي زوّدتك
  بها جهة الاستضافة.
- `guide-squarespace.s7`
  EN: Wait. A change can take 24 to 48 hours to show everywhere.
  AR: انتظر؛ فقد يستغرق ظهور التغيير في كل مكان من 24 إلى 48 ساعة.
- `guide-squarespace.n1`
  EN: Records with the same name share one lifetime (`TTL`). Changing it on
  one changes it on all of them.
  AR: تشترك السجلات التي لها الاسم نفسه في مدة صلاحية واحدة (`TTL`)، وتغييرها
  لسجل واحد يغيّرها للبقية.
- `guide-squarespace.n2`
  EN: Squarespace support can show you where to add records, but it cannot
  give technical advice about them. Your host can tell you which values to
  use.
  AR: يستطيع دعم Squarespace أن يريك أين تضيف السجلات، لكنه لا يقدّم نصائح
  تقنية بشأنها. وتستطيع جهة الاستضافة أن تخبرك بالقيم المناسبة.

### guide-start (31 lines, waiting)

- `guide-start.title`
  EN: Put your website online: start here
  AR: انشر موقعك الإلكتروني: ابدأ من هنا
- `guide-start.intro`
  EN: Your website is finished and sits in this folder. These pages show, step
  by step, how to put it on the internet under your own domain name. Pick the
  path that matches where you are.
  AR: موقعك الإلكتروني جاهز وهو في هذا المجلد. تبيّن لك هذه الصفحات، خطوة بعد
  خطوة، كيف تنشره على الإنترنت باسم نطاقك الخاص. اختر المسار الذي يناسب وضعك
  الحالي.
- `guide-start.before_h`
  EN: Before you start
  AR: قبل أن تبدأ
- `guide-start.before1`
  EN: Unzip this file on your computer.
  AR: فُكَّ ضغط هذا الملف على حاسوبك.
- `guide-start.before2`
  EN: Your website is every file and folder except `guide` and `README.txt`.
  Upload those only.
  AR: موقعك هو كل ملف ومجلد باستثناء المجلد `guide` والملف `README.txt`. ارفع
  هذه الملفات وحدها.
- `guide-start.before3`
  EN: Keep the `guide` folder for yourself: it is not part of the website and
  visitors should not see it.
  AR: احتفظ بالمجلد `guide` لنفسك؛ فهو ليس جزءاً من الموقع، ولا ينبغي أن يراه
  الزوّار.
- `guide-start.d_h`
  EN: 1. I do not have a domain name yet
  AR: 1. ليس لدي اسم نطاق بعد
- `guide-start.d_t`
  EN: A domain name is your address on the internet, such as
  `yourbusiness.ae`. You buy it from a registrar. Choose one below, or read
  the page on `.ae` names.
  AR: اسم النطاق هو عنوانك على الإنترنت، مثل `yourbusiness.ae`. تشتريه من شركة
  تسجيل نطاقات. اختر إحدى الشركات أدناه، أو اقرأ صفحة أسماء النطاقات `.ae`.
- `guide-start.h_h`
  EN: 2. I have a domain name but no host yet
  AR: 2. لدي اسم نطاق ولكن ليس لدي استضافة بعد
- `guide-start.h_t`
  EN: A host is the company that keeps your website files and shows them to
  visitors. Choose one below. Each page also says what to change at your
  domain name.
  AR: الاستضافة هي الشركة التي تحفظ ملفات موقعك وتعرضها للزوّار. اختر إحدى
  الجهات أدناه. وتبيّن كل صفحة أيضاً ما يلزم تغييره في اسم نطاقك.
- `guide-start.c_h`
  EN: 3. I have both and need to connect them
  AR: 3. لدي الاثنان وأحتاج إلى ربطهما
- `guide-start.c_t`
  EN: Open the page of your registrar to find where the DNS records are
  edited, then follow the DNS records page, the HTTPS page and the check page.
  AR: افتح صفحة شركة تسجيل النطاقات لديك لتعرف أين تُعدَّل سجلات DNS، ثم اتبع
  صفحة سجلات DNS وصفحة HTTPS وصفحة التحقق.
- `guide-start.reg_h`
  EN: Registrars: where the domain name is bought and managed
  AR: شركات تسجيل النطاقات: حيث يُشترى اسم النطاق ويُدار
- `guide-start.host_h`
  EN: Hosts: where the website files live
  AR: جهات الاستضافة: حيث تُحفظ ملفات الموقع
- `guide-start.point_h`
  EN: Connecting and checking
  AR: الربط والتحقق
- `guide-start.disclaimer`
  EN: These guides are written from each provider's own help pages. We do not
  endorse any provider named here: they are listed only so you can find your
  way. Names belong to their owners. Screens change: if a step looks
  different, follow the provider's own page listed under Sources.
  AR: كُتبت هذه الأدلة اعتماداً على صفحات المساعدة الخاصة بكل جهة. ولا نزكّي
  أي جهة مذكورة هنا؛ إذ وردت أسماؤها لتسهيل الطريق عليك فقط. والأسماء ملك
  لأصحابها. وتتغير الشاشات؛ فإن بدت خطوة مختلفة فاتبع صفحة الجهة نفسها
  المذكورة ضمن المصادر.
- `guide-start.own`
  EN: We do not sell, register or resell domain names, and we do not host
  websites. You buy your own domain name and your own hosting from the
  provider you choose, and these pages guide you step by step.
  AR: نحن لا نبيع أسماء النطاقات ولا نسجّلها ولا نعيد بيعها، ولا نستضيف
  المواقع. تشتري أنت اسم نطاقك واستضافتك من الجهة التي تختارها، وترشدك هذه
  الصفحات خطوة بعد خطوة.
- `guide-start.help`
  EN: Stuck? Tell us which step you reached and we will help you connect it.
  AR: هل تعثرت؟ أخبرنا بالخطوة التي وصلت إليها وسنساعدك على إتمام الربط.
- `guide-start.back`
  EN: Back to start
  AR: العودة إلى البداية
- `guide-start.next`
  EN: Next:
  AR: التالي:
- `guide-start.steps_h`
  EN: Steps
  AR: الخطوات
- `guide-start.notes_h`
  EN: Good to know
  AR: معلومات مفيدة
- `guide-start.sources_h`
  EN: Sources: the provider's own help pages, read on {date}
  AR: المصادر: صفحات المساعدة الخاصة بالجهة، قُرئت بتاريخ {date}
- `guide-start.other`
  EN: Arabic version
  AR: النسخة الإنجليزية
- `guide-start.lang`
  EN: English
  AR: العربية
- `guide-start.pending`
  EN: The Arabic text of this page is still being checked, so the English is
  shown here.
  AR: لا يزال النص العربي لهذه الصفحة قيد المراجعة، لذلك يظهر هنا النص
  الإنجليزي.
- `guide-start.n_ae`
  EN: .ae domain names
  AR: أسماء النطاقات `.ae`
- `guide-start.n_cpanel`
  EN: cPanel shared hosting
  AR: استضافة cPanel المشتركة
- `guide-start.n_dns`
  EN: DNS records
  AR: سجلات DNS
- `guide-start.n_https`
  EN: HTTPS
  AR: بروتوكول HTTPS
- `guide-start.n_check`
  EN: Check your website
  AR: تحقق من موقعك

### guide-vercel (11 lines, waiting)

- `guide-vercel.title`
  EN: Vercel: publish your website and add your domain name
  AR: Vercel: نشر موقعك وإضافة اسم نطاقك
- `guide-vercel.intro`
  EN: The Vercel pages we read publish a folder from your computer with its
  command line tool. Vercel gives the site a free address ending in
  `vercel.app`. If typing commands is not comfortable, Netlify or Cloudflare
  Pages offer drag and drop.
  AR: تنشر صفحات Vercel التي قرأناها مجلداً من حاسوبك بأداة سطر الأوامر الخاصة
  بها، وتمنح الموقع عنواناً مجانياً ينتهي بـ `vercel.app`. وإن لم تكن مرتاحاً
  لكتابة الأوامر فتتيح Netlify أو Cloudflare Pages السحب والإفلات.
- `guide-vercel.s1`
  EN: Unzip your delivery. Make a new folder and copy into it every file and
  folder except `guide` and `README.txt`.
  AR: فُكَّ ضغط الملف الذي تسلّمته. أنشئ مجلداً جديداً وانسخ إليه كل ملف ومجلد
  باستثناء `guide` و`README.txt`.
- `guide-vercel.s2`
  EN: Install the Vercel command line tool, open a command window in that
  folder and run `vercel`. Sign in when asked.
  AR: ثبّت أداة سطر أوامر Vercel، وافتح نافذة أوامر في ذلك المجلد ثم شغّل
  `vercel`. وسجّل الدخول عند الطلب.
- `guide-vercel.s3`
  EN: Vercel publishes the files without a build step and prints a live
  address. Open it and check the pages.
  AR: تنشر Vercel الملفات دون خطوة بناء وتعرض عنواناً مباشراً. افتحه وتحقق من
  الصفحات.
- `guide-vercel.s4`
  EN: In the Vercel dashboard open your project, then `Settings`, then
  `Domains`. Select `Add Existing` and type your domain name.
  AR: في لوحة تحكم Vercel افتح مشروعك، ثم `Settings`، ثم `Domains`. اختر `Add
  Existing` واكتب اسم نطاقك.
- `guide-vercel.s5`
  EN: If you add the bare domain name, Vercel suggests adding the `www` name
  as well. Accept it.
  AR: إذا أضفت اسم النطاق المجرد فتقترح Vercel إضافة الاسم `www` أيضاً. اقبل
  الاقتراح.
- `guide-vercel.s6`
  EN: Vercel shows the DNS records it recommends for the main name and for
  `www`. Add exactly those at the company that holds your DNS records.
  AR: تعرض Vercel سجلات DNS التي توصي بها للاسم الرئيس وللعنوان `www`. أضف هذه
  السجلات كما هي لدى الجهة التي تحتفظ بسجلات DNS الخاصة بك.
- `guide-vercel.s7`
  EN: Wait until the domain shows as valid. Vercel then issues the certificate
  by itself.
  AR: انتظر حتى يظهر النطاق صالحاً. وبعدها تصدر Vercel الشهادة من تلقاء نفسها.
- `guide-vercel.n1`
  EN: On a Hobby team a project can hold up to 50 custom domains.
  AR: في فريق Hobby يمكن أن يضم المشروع حتى 50 نطاقاً مخصصاً.
- `guide-vercel.n2`
  EN: Vercel can only issue the certificate once the DNS records have been
  added and have spread.
  AR: لا تستطيع Vercel إصدار الشهادة إلا بعد إضافة سجلات DNS وانتشارها.

### lib-logo-guide (42 lines, waiting)

- `lib-logo-guide.k001`
  EN: Your {s0} logo and business kit: how to use it
  AR: شعار {s0} وحقيبة الأعمال: كيف تستخدمها
- `lib-logo-guide.k002`
  EN: Everything in this zip is yours to use. Here is how to print the cards,
  set up your e-mail signature and order your stamp.
  AR: كل ما في هذا الملف المضغوط لك. إليك طريقة طباعة البطاقات وإعداد توقيع
  البريد الإلكتروني وطلب الختم.
- `lib-logo-guide.k003`
  EN: Made for you by MubinFlow - Marketing.
  AR: أُعدّ لك عبر MubinFlow - Marketing.
- `lib-logo-guide.k004`
  EN: logo/: your logo as svg, pdf and png, in English, Arabic, bilingual and
  stacked versions, in colour, one colour, reversed and black
  AR: logo/: شعارك بصيغ svg وpdf وpng بنسخ إنجليزية وعربية وثنائية اللغة
  ومتراصة، بالألوان وبلون واحد ومعكوساً وبالأسود
- `lib-logo-guide.k005`
  EN: print/: business cards and letterheads as print-ready PDFs, with bleed
  and crop marks
  AR: print/: بطاقات العمل والأوراق الرسمية بملفات PDF جاهزة للطباعة، مع حدود
  القص وعلامات القص
- `lib-logo-guide.k006`
  EN: signature/: your e-mail signature
  AR: signature/: توقيع بريدك الإلكتروني
- `lib-logo-guide.k007`
  EN: stamp/: your company stamp as vector files, round and rectangular, in
  blue and in black
  AR: stamp/: ختم الشركة بملفات متجهة، دائري ومستطيل، بالأزرق وبالأسود
- `lib-logo-guide.k008`
  EN: card/ and vcard/: your digital card
  AR: card/ و vcard/: بطاقتك الرقمية
- `lib-logo-guide.k009`
  EN: data-sheet.json: the details we used, as you confirmed them
  AR: data-sheet.json: البيانات التي استخدمناها كما أكدتها
- `lib-logo-guide.k010`
  EN: Business card size: 85 x 55 mm, with 3 mm bleed on every side (the PDFs
  carry crop marks).
  AR: مقاس بطاقة العمل: 85 × 55 مم، مع هامش قص 3 مم من كل جانب (ملفات PDF تحمل
  علامات القص).
- `lib-logo-guide.k011`
  EN: Send the print/ PDFs to your printer as they are. Ask for 350 gsm
  uncoated or silk board for cards unless you prefer another stock.
  AR: أرسل ملفات print/ إلى المطبعة كما هي. اطلب ورقاً بوزن 350 غراماً غير
  مصقول أو نصف لامع ما لم تفضّل غيره.
- `lib-logo-guide.k012`
  EN: Colours are set for screen (RGB). Ask your printer to proof the brand
  colours on the stock you choose before the full run.
  AR: الألوان مضبوطة للشاشة (RGB). اطلب من المطبعة تجربة طباعة لألوان علامتك
  على الورق الذي تختاره قبل الطباعة الكاملة.
- `lib-logo-guide.k013`
  EN: Keep the logo clear of the trim edge and do not stretch it. The smallest
  size it reads at is stated in the kit.
  AR: أبقِ الشعار بعيداً عن حافة القص ولا تمدّده. أصغر حجم يظهر به مذكور في
  الحقيبة.
- `lib-logo-guide.k014`
  EN: Open signature/email-signature-1.html in a browser, select all and copy.
  AR: افتح signature/email-signature-1.html في المتصفح، حدّد الكل ثم انسخ.
- `lib-logo-guide.k015`
  EN: Gmail: Settings, See all settings, General, Signature. Create a new
  signature and paste.
  AR: Gmail: الإعدادات، عرض كل الإعدادات، عام، التوقيع. أنشئ توقيعاً جديداً
  والصق.
- `lib-logo-guide.k016`
  EN: Outlook: Settings, Mail, Compose and reply, Email signature. Paste, then
  save.
  AR: Outlook: الإعدادات، البريد، إنشاء الرسائل والرد عليها، توقيع البريد.
  الصق ثم احفظ.
- `lib-logo-guide.k017`
  EN: Apple Mail: Settings, Signatures. Add a signature, paste it into the
  right-hand box and untick "Always match my default message font".
  AR: Apple Mail: الإعدادات، التوقيعات. أضف توقيعاً والصقه في المربع الأيمن
  وألغِ تحديد "مطابقة خط الرسالة الافتراضي دائماً".
- `lib-logo-guide.k018`
  EN: Send yourself a test and open it on a phone, in light and dark mode.
  AR: أرسل لنفسك رسالة تجريبية وافتحها على الهاتف في الوضعين الفاتح والداكن.
- `lib-logo-guide.k019`
  EN: Give your stamp maker the SVG files in stamp/. They are outlined
  vectors: no font is needed.
  AR: سلّم صانع الأختام ملفات SVG في stamp/. هي رسومات متجهة محوّلة إلى خطوط
  خارجية، فلا حاجة إلى أي خط.
- `lib-logo-guide.k020`
  EN: Choose round or rectangular, and blue or black ink. Rubber and
  self-inking stamps both work from the same file.
  AR: اختر دائرياً أو مستطيلاً، وحبراً أزرق أو أسود. يصلح الملف للختم المطاطي
  وللختم ذاتي الحبر.
- `lib-logo-guide.k021`
  EN: Ask the stamp maker for the impression size they advise; the artwork
  scales without loss.
  AR: اسأل صانع الأختام عن المقاس الذي ينصح به؛ يتغير حجم الرسم دون فقدان
  الجودة.
- `lib-logo-guide.k022`
  EN: Some makers ask to see your trade licence. Check wording and any rules
  about stamps with the stamp maker and with the authority that issued your
  licence: we lay out what you gave us and do not confirm what a stamp may
  say.
  AR: قد يطلب بعض الصانعين الاطلاع على رخصتك التجارية. راجع صياغة الختم وأي
  قواعد تخصه مع صانع الأختام ومع الجهة التي أصدرت رخصتك: نحن نرتّب ما قدّمته
  لنا ولا نؤكد ما يجوز أن يحمله الختم.
- `lib-logo-guide.k023`
  EN: Use the logo files exactly as supplied.
  AR: استخدم ملفات الشعار كما سُلّمت دون تعديل.
- `lib-logo-guide.k024`
  EN: Keep clear space around the logo of at least a quarter of the mark's
  width.
  AR: اترك حول الشعار مساحة فارغة لا تقل عن ربع عرض العلامة.
- `lib-logo-guide.k025`
  EN: Use the reversed version on dark grounds.
  AR: استخدم النسخة المعكوسة على الخلفيات الداكنة.
- `lib-logo-guide.k026`
  EN: Use the one-colour or black version when only one ink is available.
  AR: استخدم نسخة اللون الواحد أو الأسود حين يتوفر حبر واحد فقط.
- `lib-logo-guide.k027`
  EN: Keep the Arabic and English lockups at equal visual weight.
  AR: أبقِ النسختين العربية والإنجليزية متكافئتين في الحضور البصري.
- `lib-logo-guide.k028`
  EN: Do not stretch, squeeze, rotate or recolour the logo.
  AR: لا تمدّد الشعار ولا تضغطه ولا تُدِره ولا تغيّر ألوانه.
- `lib-logo-guide.k029`
  EN: Do not add shadows, glows, outlines or other effects.
  AR: لا تضف إليه ظلالاً أو توهجاً أو حدوداً أو أي مؤثرات.
- `lib-logo-guide.k030`
  EN: Do not place it over a busy photograph without the white version.
  AR: لا تضعه فوق صورة مزدحمة دون النسخة البيضاء.
- `lib-logo-guide.k031`
  EN: Do not rebuild the logo or the name in another typeface.
  AR: لا تُعد رسم الشعار أو الاسم بخط آخر.
- `lib-logo-guide.k032`
  EN: Do not use it smaller than the minimum size stated in the kit.
  AR: لا تستخدمه بحجم أصغر من الحد الأدنى المذكور في الحقيبة.
- `lib-logo-guide.k033`
  EN: What is inside
  AR: ما في الملف
- `lib-logo-guide.k034`
  EN: Printing your cards
  AR: طباعة البطاقات
- `lib-logo-guide.k035`
  EN: Your e-mail signature
  AR: توقيع بريدك الإلكتروني
- `lib-logo-guide.k036`
  EN: Ordering your stamp
  AR: طلب الختم
- `lib-logo-guide.k037`
  EN: Do
  AR: افعل
- `lib-logo-guide.k038`
  EN: Don't
  AR: لا تفعل
- `lib-logo-guide.k039`
  EN: {s0}: your logo and business kit
  AR: {s0}: شعارك وحقيبة أعمالك
- `lib-logo-guide.k040`
  EN: Open guide/index.html first.
  AR: افتح guide/index.html أولاً: يشرح الطباعة وتوقيع البريد والختم.
- `lib-logo-guide.k041`
  EN: The Arabic guide is guide/ar/index.html.
  AR: الدليل العربي في guide/ar/index.html.
- `lib-logo-guide.k042`
  EN: Made for you by MubinFlow - Marketing.
  AR: أُعدّ لك عبر MubinFlow - Marketing.

### marketing-expectation (1 line, waiting)

- `marketing-expectation.k001`
  EN: Tick the kinds of content and enter the content budget to see what your
  period is expected to hold: how many pieces of each kind and, for video and
  voice, how long each is. This is an estimate. The plan you approve states
  the final numbers.
  AR: اختر أنواع المحتوى وأدخل ميزانية إنتاج المحتوى لترى ما يُتوقع أن تشمله
  الفترة التي اخترتها: عدد القطع من كل نوع، ومدة كل قطعة في الفيديو والصوت.
  هذا تقدير فقط، والخطة التي توافق عليها تذكر الأرقام النهائية.

### marketing-gulf-calendar-data (12 lines, waiting)

- `marketing-gulf-calendar-data.k001`
  EN: United Arab Emirates
  AR: الإمارات العربية المتحدة
- `marketing-gulf-calendar-data.k002`
  EN: New Year
  AR: رأس السنة الميلادية
- `marketing-gulf-calendar-data.k003`
  EN: National Day (Eid Al Etihad)
  AR: اليوم الوطني (عيد الاتحاد)
- `marketing-gulf-calendar-data.k004`
  EN: Flag Day
  AR: يوم العلم
- `marketing-gulf-calendar-data.k005`
  EN: Commemoration Day
  AR: يوم التذكار
- `marketing-gulf-calendar-data.k006`
  EN: Ramadan begins
  AR: بداية شهر رمضان
- `marketing-gulf-calendar-data.k007`
  EN: Last day of Ramadan
  AR: آخر يوم من رمضان
- `marketing-gulf-calendar-data.k008`
  EN: Eid al-Fitr
  AR: عيد الفطر
- `marketing-gulf-calendar-data.k009`
  EN: Arafat Day
  AR: يوم عرفة
- `marketing-gulf-calendar-data.k010`
  EN: Eid al-Adha
  AR: عيد الأضحى
- `marketing-gulf-calendar-data.k011`
  EN: Hijri New Year
  AR: رأس السنة الهجرية
- `marketing-gulf-calendar-data.k012`
  EN: Prophet's birthday
  AR: المولد النبوي الشريف

### notify-words (28 lines, waiting)

- `notify-words.k001`
  EN: Your concepts are ready
  AR: تصاميمك جاهزة
- `notify-words.k002`
  EN: Have a look and pick the one you like.
  AR: ألقِ نظرة واختر التصميم الذي يعجبك.
- `notify-words.k003`
  EN: We need one answer from you
  AR: نحتاج إجابة واحدة منك
- `notify-words.k004`
  EN: A question is waiting so your work can go on.
  AR: هناك سؤال ينتظرك حتى يستمر العمل.
- `notify-words.k005`
  EN: Your brief is ready to approve
  AR: ملخص مشروعك جاهز للاعتماد
- `notify-words.k006`
  EN: Read it and confirm, and we will begin.
  AR: اقرأه وأكّد، ثم نبدأ العمل.
- `notify-words.k007`
  EN: Your round of changes is done
  AR: اكتملت جولة التعديلات
- `notify-words.k008`
  EN: See what changed and tell us if it is right.
  AR: اطّلع على ما تغيّر وأخبرنا إن كان مناسباً.
- `notify-words.k009`
  EN: Your website is ready to download
  AR: موقعك جاهز للتحميل
- `notify-words.k010`
  EN: It comes as a zip with simple steps to put it online.
  AR: يصلك ملفاً مضغوطاً مع خطوات بسيطة لنشره.
- `notify-words.k011`
  EN: Your website is live
  AR: موقعك أصبح مباشراً
- `notify-words.k012`
  EN: It is now public. Take a look.
  AR: الموقع متاح الآن للجميع. تفضّل بزيارته.
- `notify-words.k013`
  EN: A small reminder
  AR: تذكير بسيط
- `notify-words.k014`
  EN: Something is still waiting for you.
  AR: ما زال هناك أمر ينتظرك.
- `notify-words.k015`
  EN: Tell us what is not right
  AR: أخبرنا ما الذي لا يناسبك
- `notify-words.k016`
  EN: We would like to hear exactly what the issue is.
  AR: نودّ أن نعرف بالضبط ما هي المشكلة.
- `notify-words.k017`
  EN: You have a new message
  AR: لديك رسالة جديدة
- `notify-words.k018`
  EN: Your team has written to you.
  AR: فريقك كتب إليك.
- `notify-words.k019`
  EN: Tell me when something needs me
  AR: أخبرني عندما يحتاج أمر إلى انتباهي
- `notify-words.k020`
  EN: Notifications are on
  AR: الإشعارات مفعّلة
- `notify-words.k021`
  EN: Turn on notifications
  AR: تفعيل الإشعارات
- `notify-words.k022`
  EN: Turning on...
  AR: جارٍ التفعيل...
- `notify-words.k023`
  EN: Notifications are blocked in this browser. Allow them in the site
  settings.
  AR: الإشعارات محظورة في هذا المتصفح. اسمح بها من إعدادات الموقع.
- `notify-words.k024`
  EN: This browser cannot show notifications.
  AR: هذا المتصفح لا يعرض الإشعارات.
- `notify-words.k025`
  EN: Notifications
  AR: الإشعارات
- `notify-words.k026`
  EN: Nothing new.
  AR: لا جديد.
- `notify-words.k027`
  EN: Mark all read
  AR: تعليم الكل كمقروء
- `notify-words.k028`
  EN: {s0} unread
  AR: {s0} غير مقروء

### page-templates-copy-ai (79 lines, waiting)

- `page-templates-copy-ai.k001`
  EN: Rafeeq
  AR: رفيق
- `page-templates-copy-ai.k002`
  EN: Dubai
  AR: دبي
- `page-templates-copy-ai.k003`
  EN: Product
  AR: المنتج
- `page-templates-copy-ai.k004`
  EN: Agents
  AR: الوكلاء
- `page-templates-copy-ai.k005`
  EN: Pricing
  AR: الأسعار
- `page-templates-copy-ai.k006`
  EN: Docs
  AR: التوثيق
- `page-templates-copy-ai.k007`
  EN: AI assistant for UAE teams
  AR: مساعد ذكي لفرق الإمارات
- `page-templates-copy-ai.k008`
  EN: An assistant that answers customers in Arabic and English
  AR: مساعد يجيب عملاءك بالعربية والإنجليزية
- `page-templates-copy-ai.k009`
  EN: Rafeeq reads your policies, answers on WhatsApp and web chat, and hands
  over to a person when it should.
  AR: يقرأ رفيق سياساتك ويجيب على واتساب والمحادثة المباشرة ويحيل إلى موظف حين
  يلزم.
- `page-templates-copy-ai.k010`
  EN: Start free
  AR: ابدأ مجاناً
- `page-templates-copy-ai.k011`
  EN: Watch a demo
  AR: شاهد عرضاً
- `page-templates-copy-ai.k012`
  EN: Answers in under four seconds
  AR: يجيب في أقل من أربع ثوانٍ
- `page-templates-copy-ai.k013`
  EN: Grounded answers
  AR: إجابات موثقة
- `page-templates-copy-ai.k014`
  EN: Replies cite your own documents, never guesses.
  AR: ردود تستند إلى مستنداتك ولا تخمّن.
- `page-templates-copy-ai.k015`
  EN: Arabic first
  AR: العربية أولاً
- `page-templates-copy-ai.k016`
  EN: Modern Standard Arabic and English in one conversation.
  AR: الفصحى والإنجليزية في محادثة واحدة.
- `page-templates-copy-ai.k017`
  EN: Human handover
  AR: تحويل إلى موظف
- `page-templates-copy-ai.k018`
  EN: Hard cases go to your team with the full thread.
  AR: تنتقل الحالات الصعبة إلى فريقك مع كامل المحادثة.
- `page-templates-copy-ai.k019`
  EN: Private by default
  AR: خاص بطبيعته
- `page-templates-copy-ai.k020`
  EN: Your data stays in the UAE region.
  AR: تبقى بياناتك في منطقة الإمارات.
- `page-templates-copy-ai.k021`
  EN: <4 s
  AR: <٤ ث
- `page-templates-copy-ai.k022`
  EN: to first answer
  AR: حتى أول إجابة
- `page-templates-copy-ai.k023`
  EN: resolved without a person
  AR: تُحل دون موظف
- `page-templates-copy-ai.k024`
  EN: languages, one thread
  AR: لغتان في محادثة
- `page-templates-copy-ai.k025`
  EN: UAE
  AR: الإمارات
- `page-templates-copy-ai.k026`
  EN: data region
  AR: منطقة البيانات
- `page-templates-copy-ai.k027`
  EN: Half our tickets now close before an agent opens them.
  AR: نصف طلباتنا تُغلق قبل أن يفتحها موظف.
- `page-templates-copy-ai.k028`
  EN: Sara L.
  AR: سارة ل.
- `page-templates-copy-ai.k029`
  EN: Head of support
  AR: رئيسة الدعم
- `page-templates-copy-ai.k030`
  EN: It cites the policy page, so we trust the answer.
  AR: يذكر صفحة السياسة، فنثق بالإجابة.
- `page-templates-copy-ai.k031`
  EN: Khalid R.
  AR: خالد ر.
- `page-templates-copy-ai.k032`
  EN: Compliance
  AR: الامتثال
- `page-templates-copy-ai.k033`
  EN: Which channels work?
  AR: أي القنوات تعمل؟
- `page-templates-copy-ai.k034`
  EN: WhatsApp Business, web chat and email.
  AR: واتساب للأعمال والمحادثة المباشرة والبريد.
- `page-templates-copy-ai.k035`
  EN: Where is data stored?
  AR: أين تُخزَّن البيانات؟
- `page-templates-copy-ai.k036`
  EN: In a UAE region by default.
  AR: في منطقة الإمارات افتراضياً.
- `page-templates-copy-ai.k037`
  EN: Starter
  AR: البداية
- `page-templates-copy-ai.k038`
  EN: AED 0
  AR: ٠ د.إ
- `page-templates-copy-ai.k039`
  EN: to begin
  AR: للتجربة
- `page-templates-copy-ai.k040`
  EN: 500 answers
  AR: ٥٠٠ إجابة
- `page-templates-copy-ai.k041`
  EN: One channel
  AR: قناة واحدة
- `page-templates-copy-ai.k042`
  EN: Email support
  AR: دعم بالبريد
- `page-templates-copy-ai.k043`
  EN: Team
  AR: الفريق
- `page-templates-copy-ai.k044`
  EN: AED 1,400
  AR: ١٬٤٠٠ د.إ
- `page-templates-copy-ai.k045`
  EN: per month
  AR: شهرياً
- `page-templates-copy-ai.k046`
  EN: 10,000 answers
  AR: ١٠٬٠٠٠ إجابة
- `page-templates-copy-ai.k047`
  EN: All channels
  AR: كل القنوات
- `page-templates-copy-ai.k048`
  EN: Handover inbox
  AR: صندوق التحويل
- `page-templates-copy-ai.k049`
  EN: Scale
  AR: التوسع
- `page-templates-copy-ai.k050`
  EN: Talk to us
  AR: تواصل معنا
- `page-templates-copy-ai.k051`
  EN: custom
  AR: حسب الطلب
- `page-templates-copy-ai.k052`
  EN: Volume pricing
  AR: تسعير بالحجم
- `page-templates-copy-ai.k053`
  EN: Named manager
  AR: مدير مخصص
- `page-templates-copy-ai.k054`
  EN: Review sessions
  AR: جلسات مراجعة
- `page-templates-copy-ai.k055`
  EN: Add your documents
  AR: أضف مستنداتك
- `page-templates-copy-ai.k056`
  EN: Upload or link policies.
  AR: ارفع السياسات أو اربطها.
- `page-templates-copy-ai.k057`
  EN: Connect a channel
  AR: اربط قناة
- `page-templates-copy-ai.k058`
  EN: WhatsApp or web chat.
  AR: واتساب أو محادثة الموقع.
- `page-templates-copy-ai.k059`
  EN: Review and go live
  AR: راجع وأطلق
- `page-templates-copy-ai.k060`
  EN: Test, then switch on.
  AR: جرّب ثم شغّل.
- `page-templates-copy-ai.k061`
  EN: Resolved
  AR: محلولة
- `page-templates-copy-ai.k062`
  EN: Handed over
  AR: محوّلة
- `page-templates-copy-ai.k063`
  EN: Arabic chats
  AR: محادثات عربية
- `page-templates-copy-ai.k064`
  EN: English chats
  AR: محادثات إنجليزية
- `page-templates-copy-ai.k065`
  EN: Product
  AR: المنتج
- `page-templates-copy-ai.k066`
  EN: Agents
  AR: الوكلاء
- `page-templates-copy-ai.k067`
  EN: Channels
  AR: القنوات
- `page-templates-copy-ai.k068`
  EN: Pricing
  AR: الأسعار
- `page-templates-copy-ai.k069`
  EN: Company
  AR: الشركة
- `page-templates-copy-ai.k070`
  EN: About
  AR: من نحن
- `page-templates-copy-ai.k071`
  EN: Security
  AR: الأمان
- `page-templates-copy-ai.k072`
  EN: Contact
  AR: تواصل
- `page-templates-copy-ai.k073`
  EN: Legal
  AR: قانوني
- `page-templates-copy-ai.k074`
  EN: Privacy
  AR: الخصوصية
- `page-templates-copy-ai.k075`
  EN: Terms
  AR: الشروط
- `page-templates-copy-ai.k076`
  EN: Your name
  AR: اسمك
- `page-templates-copy-ai.k077`
  EN: Work email
  AR: بريد العمل
- `page-templates-copy-ai.k078`
  EN: What would you like it to answer?
  AR: ما الذي تريد أن يجيب عنه؟
- `page-templates-copy-ai.k079`
  EN: Request a demo
  AR: اطلب عرضاً

### page-templates-copy-clinic (88 lines, waiting)

- `page-templates-copy-clinic.k001`
  EN: Noor Dental
  AR: نور لطب الأسنان
- `page-templates-copy-clinic.k002`
  EN: Dubai
  AR: دبي
- `page-templates-copy-clinic.k003`
  EN: Care
  AR: العناية
- `page-templates-copy-clinic.k004`
  EN: Team
  AR: الفريق
- `page-templates-copy-clinic.k005`
  EN: Prices
  AR: الأسعار
- `page-templates-copy-clinic.k006`
  EN: Visit
  AR: الزيارة
- `page-templates-copy-clinic.k007`
  EN: Dental care in Dubai
  AR: عناية بالأسنان في دبي
- `page-templates-copy-clinic.k008`
  EN: A calm visit, a clear price, a smile you keep
  AR: زيارة هادئة وسعر واضح وابتسامة تدوم
- `page-templates-copy-clinic.k009`
  EN: Check-ups, whitening and braces in Jumeirah, with the price agreed
  before we start.
  AR: فحوصات وتبييض وتقويم في جميرا، مع الاتفاق على السعر قبل أن نبدأ.
- `page-templates-copy-clinic.k010`
  EN: Book a visit
  AR: احجز زيارة
- `page-templates-copy-clinic.k011`
  EN: See prices
  AR: اطلع على الأسعار
- `page-templates-copy-clinic.k012`
  EN: Rated 4.9 by 1,200 patients
  AR: تقييم ٤٫٩ من ١٬٢٠٠ مريض
- `page-templates-copy-clinic.k013`
  EN: Same-week slots
  AR: مواعيد في الأسبوع نفسه
- `page-templates-copy-clinic.k014`
  EN: Most patients are seen within five working days.
  AR: نستقبل معظم المرضى خلال خمسة أيام عمل.
- `page-templates-copy-clinic.k015`
  EN: Price agreed first
  AR: السعر أولاً
- `page-templates-copy-clinic.k016`
  EN: A written plan in dirhams before any treatment.
  AR: خطة مكتوبة بالدرهم قبل أي علاج.
- `page-templates-copy-clinic.k017`
  EN: Gentle by design
  AR: لطف في كل تفصيل
- `page-templates-copy-clinic.k018`
  EN: Quiet rooms, short waits and a dentist who explains.
  AR: غرف هادئة وانتظار قصير وطبيب يشرح لك.
- `page-templates-copy-clinic.k019`
  EN: Family friendly
  AR: مناسب للعائلة
- `page-templates-copy-clinic.k020`
  EN: One booking for parents and children, Saturday to Thursday.
  AR: حجز واحد للوالدين والأطفال من السبت إلى الخميس.
- `page-templates-copy-clinic.k021`
  EN: Clear aligners
  AR: تقويم شفاف
- `page-templates-copy-clinic.k022`
  EN: Scans in the chair, a preview of your result the same day.
  AR: مسح رقمي في العيادة ومعاينة للنتيجة في اليوم نفسه.
- `page-templates-copy-clinic.k023`
  EN: Open late
  AR: نعمل مساءً
- `page-templates-copy-clinic.k024`
  EN: Evening clinics until nine on weekdays.
  AR: عيادات مسائية حتى التاسعة في أيام الأسبوع.
- `page-templates-copy-clinic.k025`
  EN: 12 yrs
  AR: ١٢ سنة
- `page-templates-copy-clinic.k026`
  EN: in Jumeirah
  AR: في جميرا
- `page-templates-copy-clinic.k027`
  EN: five-star reviews
  AR: تقييم بخمس نجوم
- `page-templates-copy-clinic.k028`
  EN: 5 days
  AR: ٥ أيام
- `page-templates-copy-clinic.k029`
  EN: to your first slot
  AR: حتى أول موعد
- `page-templates-copy-clinic.k030`
  EN: surprise bills
  AR: فواتير مفاجئة
- `page-templates-copy-clinic.k031`
  EN: I walked in nervous and walked out booked for the whole family.
  AR: دخلت قلقة وخرجت وقد حجزت لجميع أفراد العائلة.
- `page-templates-copy-clinic.k032`
  EN: Mariam A.
  AR: مريم ع.
- `page-templates-copy-clinic.k033`
  EN: Parent
  AR: أم
- `page-templates-copy-clinic.k034`
  EN: The plan came with the price on one page. No pressure at all.
  AR: جاءت الخطة والسعر في ورقة واحدة، بلا أي ضغط.
- `page-templates-copy-clinic.k035`
  EN: Omar K.
  AR: عمر ك.
- `page-templates-copy-clinic.k036`
  EN: Engineer
  AR: مهندس
- `page-templates-copy-clinic.k037`
  EN: Whitening done in an hour, and it still looks natural.
  AR: تبييض في ساعة واحدة، والنتيجة طبيعية.
- `page-templates-copy-clinic.k038`
  EN: Layla S.
  AR: ليلى س.
- `page-templates-copy-clinic.k039`
  EN: Teacher
  AR: معلمة
- `page-templates-copy-clinic.k040`
  EN: Do you accept insurance?
  AR: هل تقبلون التأمين؟
- `page-templates-copy-clinic.k041`
  EN: Yes. We bill the main UAE insurers directly and give you a receipt.
  AR: نعم، نحاسب أبرز شركات التأمين في الإمارات مباشرة ونعطيك إيصالاً.
- `page-templates-copy-clinic.k042`
  EN: How long is a first visit?
  AR: كم تستغرق الزيارة الأولى؟
- `page-templates-copy-clinic.k043`
  EN: About 40 minutes, with a scan and a written plan.
  AR: نحو أربعين دقيقة، تشمل مسحاً رقمياً وخطة مكتوبة.
- `page-templates-copy-clinic.k044`
  EN: Do you treat children?
  AR: هل تعالجون الأطفال؟
- `page-templates-copy-clinic.k045`
  EN: Yes, from age three, with a gentle first-visit routine.
  AR: نعم، من سن ثلاث سنوات، بزيارة أولى لطيفة.
- `page-templates-copy-clinic.k046`
  EN: Check-up
  AR: فحص
- `page-templates-copy-clinic.k047`
  EN: AED 250
  AR: ٢٥٠ د.إ
- `page-templates-copy-clinic.k048`
  EN: per visit
  AR: للزيارة
- `page-templates-copy-clinic.k049`
  EN: Exam and scan
  AR: كشف ومسح
- `page-templates-copy-clinic.k050`
  EN: Written plan
  AR: خطة مكتوبة
- `page-templates-copy-clinic.k051`
  EN: Polish
  AR: تلميع
- `page-templates-copy-clinic.k052`
  EN: Whitening
  AR: تبييض
- `page-templates-copy-clinic.k053`
  EN: AED 1,100
  AR: ١٬١٠٠ د.إ
- `page-templates-copy-clinic.k054`
  EN: one session
  AR: جلسة واحدة
- `page-templates-copy-clinic.k055`
  EN: In-chair, 60 minutes
  AR: في العيادة، ٦٠ دقيقة
- `page-templates-copy-clinic.k056`
  EN: Shade guide
  AR: دليل الدرجات
- `page-templates-copy-clinic.k057`
  EN: Aftercare kit
  AR: حقيبة عناية
- `page-templates-copy-clinic.k058`
  EN: Aligners
  AR: تقويم
- `page-templates-copy-clinic.k059`
  EN: AED 9,500
  AR: ٩٬٥٠٠ د.إ
- `page-templates-copy-clinic.k060`
  EN: full course
  AR: كامل المدة
- `page-templates-copy-clinic.k061`
  EN: Digital scan
  AR: مسح رقمي
- `page-templates-copy-clinic.k062`
  EN: Monthly review
  AR: مراجعة شهرية
- `page-templates-copy-clinic.k063`
  EN: Retainers
  AR: مثبتات
- `page-templates-copy-clinic.k064`
  EN: Book online
  AR: احجز عبر الإنترنت
- `page-templates-copy-clinic.k065`
  EN: Pick a slot in under a minute.
  AR: اختر موعداً في أقل من دقيقة.
- `page-templates-copy-clinic.k066`
  EN: Meet your dentist
  AR: قابل طبيبك
- `page-templates-copy-clinic.k067`
  EN: Scan, talk and a plan.
  AR: مسح وحديث وخطة.
- `page-templates-copy-clinic.k068`
  EN: Start when ready
  AR: ابدأ حين تكون مستعداً
- `page-templates-copy-clinic.k069`
  EN: Treatment only after you agree.
  AR: لا علاج إلا بموافقتك.
- `page-templates-copy-clinic.k070`
  EN: Check-ups
  AR: فحوصات
- `page-templates-copy-clinic.k071`
  EN: Whitening
  AR: تبييض
- `page-templates-copy-clinic.k072`
  EN: Aligners
  AR: تقويم
- `page-templates-copy-clinic.k073`
  EN: Children
  AR: أطفال
- `page-templates-copy-clinic.k074`
  EN: Clinic
  AR: العيادة
- `page-templates-copy-clinic.k075`
  EN: Care
  AR: العناية
- `page-templates-copy-clinic.k076`
  EN: Team
  AR: الفريق
- `page-templates-copy-clinic.k077`
  EN: Prices
  AR: الأسعار
- `page-templates-copy-clinic.k078`
  EN: Visit
  AR: الزيارة
- `page-templates-copy-clinic.k079`
  EN: Jumeirah 1
  AR: جميرا ١
- `page-templates-copy-clinic.k080`
  EN: Opening hours
  AR: ساعات العمل
- `page-templates-copy-clinic.k081`
  EN: Parking
  AR: المواقف
- `page-templates-copy-clinic.k082`
  EN: Legal
  AR: قانوني
- `page-templates-copy-clinic.k083`
  EN: Privacy
  AR: الخصوصية
- `page-templates-copy-clinic.k084`
  EN: Terms
  AR: الشروط
- `page-templates-copy-clinic.k085`
  EN: Your name
  AR: اسمك
- `page-templates-copy-clinic.k086`
  EN: Email
  AR: البريد الإلكتروني
- `page-templates-copy-clinic.k087`
  EN: How can we help?
  AR: كيف نساعدك؟
- `page-templates-copy-clinic.k088`
  EN: Send message
  AR: أرسل الرسالة

### page-templates-copy-heads (28 lines, waiting)

- `page-templates-copy-heads.k001`
  EN: Care that fits your week
  AR: عناية تناسب أسبوعك
- `page-templates-copy-heads.k002`
  EN: Three steps
  AR: ثلاث خطوات
- `page-templates-copy-heads.k003`
  EN: Prices, before you sit down
  AR: الأسعار قبل أن تجلس
- `page-templates-copy-heads.k004`
  EN: Patients say
  AR: يقول مرضانا
- `page-templates-copy-heads.k005`
  EN: Before you book
  AR: قبل أن تحجز
- `page-templates-copy-heads.k006`
  EN: In numbers
  AR: بالأرقام
- `page-templates-copy-heads.k007`
  EN: Everything in one clinic
  AR: كل شيء في عيادة واحدة
- `page-templates-copy-heads.k008`
  EN: What we run for you
  AR: ما ندير لأجلك
- `page-templates-copy-heads.k009`
  EN: How a load moves
  AR: كيف تتحرك الحمولة
- `page-templates-copy-heads.k010`
  EN: Rates per pallet
  AR: الأسعار للمنصة
- `page-templates-copy-heads.k011`
  EN: Teams that ship with us
  AR: فرق تشحن معنا
- `page-templates-copy-heads.k012`
  EN: Good to know
  AR: من المفيد أن تعرف
- `page-templates-copy-heads.k013`
  EN: The network in numbers
  AR: الشبكة بالأرقام
- `page-templates-copy-heads.k014`
  EN: One partner, every leg
  AR: شريك واحد لكل مرحلة
- `page-templates-copy-heads.k015`
  EN: Why people order again
  AR: لماذا يطلبون مجدداً
- `page-templates-copy-heads.k016`
  EN: From click to door
  AR: من النقرة إلى الباب
- `page-templates-copy-heads.k017`
  EN: The collection
  AR: المجموعة
- `page-templates-copy-heads.k018`
  EN: Kind words
  AR: كلمات طيبة
- `page-templates-copy-heads.k019`
  EN: Delivery and gifts
  AR: التوصيل والهدايا
- `page-templates-copy-heads.k020`
  EN: At a glance
  AR: لمحة سريعة
- `page-templates-copy-heads.k021`
  EN: Made slowly, sent quickly
  AR: يُصنع على مهل ويُرسل بسرعة
- `page-templates-copy-heads.k022`
  EN: Built for support teams
  AR: مصمم لفرق الدعم
- `page-templates-copy-heads.k023`
  EN: Live in an afternoon
  AR: يعمل في عصر يوم
- `page-templates-copy-heads.k024`
  EN: Simple plans
  AR: خطط بسيطة
- `page-templates-copy-heads.k025`
  EN: Teams using it
  AR: فرق تستخدمه
- `page-templates-copy-heads.k026`
  EN: Common questions
  AR: أسئلة شائعة
- `page-templates-copy-heads.k027`
  EN: Measured results
  AR: نتائج مقيسة
- `page-templates-copy-heads.k028`
  EN: What it handles
  AR: ما يتولاه

### page-templates-copy-shop (80 lines, waiting)

- `page-templates-copy-shop.k001`
  EN: Dar Oud
  AR: دار العود
- `page-templates-copy-shop.k002`
  EN: Sharjah
  AR: الشارقة
- `page-templates-copy-shop.k003`
  EN: Oud
  AR: العود
- `page-templates-copy-shop.k004`
  EN: Bakhoor
  AR: البخور
- `page-templates-copy-shop.k005`
  EN: Gifts
  AR: الهدايا
- `page-templates-copy-shop.k006`
  EN: Stores
  AR: المتاجر
- `page-templates-copy-shop.k007`
  EN: Fragrance house, Sharjah
  AR: دار عطور في الشارقة
- `page-templates-copy-shop.k008`
  EN: Oud blended slowly, delivered the same day
  AR: عود يُمزج على مهل ويصلك في اليوم نفسه
- `page-templates-copy-shop.k009`
  EN: Small-batch oud and bakhoor, gift wrapped and delivered across the UAE
  by tomorrow evening.
  AR: عود وبخور بكميات صغيرة، بتغليف هدايا وتوصيل في أنحاء الإمارات حتى مساء
  الغد.
- `page-templates-copy-shop.k010`
  EN: Shop the collection
  AR: تسوّق المجموعة
- `page-templates-copy-shop.k011`
  EN: Gift finder
  AR: دليل الهدايا
- `page-templates-copy-shop.k012`
  EN: Free delivery over AED 250
  AR: توصيل مجاني فوق ٢٥٠ د.إ
- `page-templates-copy-shop.k013`
  EN: Same-day Dubai
  AR: توصيل في اليوم نفسه بدبي
- `page-templates-copy-shop.k014`
  EN: Order before noon, at your door by evening.
  AR: اطلب قبل الظهر ويصلك مساءً.
- `page-templates-copy-shop.k015`
  EN: Gift wrapped
  AR: تغليف هدايا
- `page-templates-copy-shop.k016`
  EN: Hand-tied boxes with a card in Arabic or English.
  AR: علب مربوطة يدوياً مع بطاقة بالعربية أو الإنجليزية.
- `page-templates-copy-shop.k017`
  EN: Pay your way
  AR: ادفع كما تشاء
- `page-templates-copy-shop.k018`
  EN: Cards, Apple Pay or cash on delivery.
  AR: بطاقات أو Apple Pay أو الدفع عند الاستلام.
- `page-templates-copy-shop.k019`
  EN: Easy returns
  AR: إرجاع سهل
- `page-templates-copy-shop.k020`
  EN: Seven days, unopened, no questions.
  AR: سبعة أيام للمنتج غير المفتوح دون أسئلة.
- `page-templates-copy-shop.k021`
  EN: blends
  AR: مزيجاً
- `page-templates-copy-shop.k022`
  EN: AED 250
  AR: ٢٥٠ د.إ
- `page-templates-copy-shop.k023`
  EN: free delivery from
  AR: توصيل مجاني من
- `page-templates-copy-shop.k024`
  EN: 7 days
  AR: ٧ أيام
- `page-templates-copy-shop.k025`
  EN: returns
  AR: للإرجاع
- `page-templates-copy-shop.k026`
  EN: average rating
  AR: متوسط التقييم
- `page-templates-copy-shop.k027`
  EN: The wrapping alone made it a proper gift.
  AR: التغليف وحده جعلها هدية حقيقية.
- `page-templates-copy-shop.k028`
  EN: Noura H.
  AR: نورة ح.
- `page-templates-copy-shop.k029`
  EN: Verified buyer
  AR: مشترية موثقة
- `page-templates-copy-shop.k030`
  EN: Arrived the same evening. The scent lasts for days.
  AR: وصلت مساء اليوم نفسه، والرائحة تدوم أياماً.
- `page-templates-copy-shop.k031`
  EN: Yousef B.
  AR: يوسف ب.
- `page-templates-copy-shop.k032`
  EN: Verified buyer
  AR: مشتري موثق
- `page-templates-copy-shop.k033`
  EN: Do you ship outside the UAE?
  AR: هل تشحنون خارج الإمارات؟
- `page-templates-copy-shop.k034`
  EN: Not yet. We deliver across the seven emirates.
  AR: ليس بعد، نوصل إلى الإمارات السبع.
- `page-templates-copy-shop.k035`
  EN: Can I send a gift directly?
  AR: هل أرسل هدية مباشرة؟
- `page-templates-copy-shop.k036`
  EN: Yes. Add a name, an address and a card message at checkout.
  AR: نعم، أضف الاسم والعنوان ورسالة البطاقة عند الدفع.
- `page-templates-copy-shop.k037`
  EN: Oud chips
  AR: رقائق عود
- `page-templates-copy-shop.k038`
  EN: AED 180
  AR: ١٨٠ د.إ
- `page-templates-copy-shop.k039`
  EN: 50 g
  AR: ٥٠ غراماً
- `page-templates-copy-shop.k040`
  EN: Cambodian oud
  AR: عود كمبودي
- `page-templates-copy-shop.k041`
  EN: Gift box
  AR: علبة هدية
- `page-templates-copy-shop.k042`
  EN: Free delivery
  AR: توصيل مجاني
- `page-templates-copy-shop.k043`
  EN: Bakhoor set
  AR: طقم بخور
- `page-templates-copy-shop.k044`
  EN: AED 240
  AR: ٢٤٠ د.إ
- `page-templates-copy-shop.k045`
  EN: three blends
  AR: ثلاثة مزائج
- `page-templates-copy-shop.k046`
  EN: Burner included
  AR: مبخرة مرفقة
- `page-templates-copy-shop.k047`
  EN: Gift wrapped
  AR: تغليف هدايا
- `page-templates-copy-shop.k048`
  EN: Free delivery
  AR: توصيل مجاني
- `page-templates-copy-shop.k049`
  EN: Majlis box
  AR: علبة المجلس
- `page-templates-copy-shop.k050`
  EN: AED 520
  AR: ٥٢٠ د.إ
- `page-templates-copy-shop.k051`
  EN: the full set
  AR: الطقم الكامل
- `page-templates-copy-shop.k052`
  EN: Oud, bakhoor, burner
  AR: عود وبخور ومبخرة
- `page-templates-copy-shop.k053`
  EN: Brass tray
  AR: صينية نحاسية
- `page-templates-copy-shop.k054`
  EN: Free delivery
  AR: توصيل مجاني
- `page-templates-copy-shop.k055`
  EN: Choose a blend
  AR: اختر مزيجاً
- `page-templates-copy-shop.k056`
  EN: Browse by mood or occasion.
  AR: تصفح حسب المزاج أو المناسبة.
- `page-templates-copy-shop.k057`
  EN: Pay securely
  AR: ادفع بأمان
- `page-templates-copy-shop.k058`
  EN: Card, wallet or on delivery.
  AR: بطاقة أو محفظة أو عند الاستلام.
- `page-templates-copy-shop.k059`
  EN: Receive by evening
  AR: استلم مساءً
- `page-templates-copy-shop.k060`
  EN: Tracked to your door.
  AR: تتبع حتى بابك.
- `page-templates-copy-shop.k061`
  EN: Oud chips
  AR: رقائق عود
- `page-templates-copy-shop.k062`
  EN: Bakhoor
  AR: بخور
- `page-templates-copy-shop.k063`
  EN: Gift boxes
  AR: علب هدايا
- `page-templates-copy-shop.k064`
  EN: Burners
  AR: مباخر
- `page-templates-copy-shop.k065`
  EN: Perfume oils
  AR: زيوت عطرية
- `page-templates-copy-shop.k066`
  EN: Shop
  AR: تسوّق
- `page-templates-copy-shop.k067`
  EN: Oud
  AR: العود
- `page-templates-copy-shop.k068`
  EN: Bakhoor
  AR: البخور
- `page-templates-copy-shop.k069`
  EN: Gifts
  AR: الهدايا
- `page-templates-copy-shop.k070`
  EN: Help
  AR: مساعدة
- `page-templates-copy-shop.k071`
  EN: Delivery
  AR: التوصيل
- `page-templates-copy-shop.k072`
  EN: Returns
  AR: الإرجاع
- `page-templates-copy-shop.k073`
  EN: Contact
  AR: تواصل
- `page-templates-copy-shop.k074`
  EN: Legal
  AR: قانوني
- `page-templates-copy-shop.k075`
  EN: Privacy
  AR: الخصوصية
- `page-templates-copy-shop.k076`
  EN: Terms
  AR: الشروط
- `page-templates-copy-shop.k077`
  EN: Your name
  AR: اسمك
- `page-templates-copy-shop.k078`
  EN: Email
  AR: البريد الإلكتروني
- `page-templates-copy-shop.k079`
  EN: Your message
  AR: رسالتك
- `page-templates-copy-shop.k080`
  EN: Send
  AR: أرسل

### page-templates-copy-trade (72 lines, waiting)

- `page-templates-copy-trade.k001`
  EN: Your name
  AR: اسمك
- `page-templates-copy-trade.k002`
  EN: Work email
  AR: بريد العمل
- `page-templates-copy-trade.k003`
  EN: What do you need moved?
  AR: ما الذي تريد نقله؟
- `page-templates-copy-trade.k004`
  EN: Request a quote
  AR: اطلب عرض سعر
- `page-templates-copy-trade.k005`
  EN: Safar Freight
  AR: سفر للشحن
- `page-templates-copy-trade.k006`
  EN: Abu Dhabi
  AR: أبوظبي
- `page-templates-copy-trade.k007`
  EN: Services
  AR: الخدمات
- `page-templates-copy-trade.k008`
  EN: Network
  AR: الشبكة
- `page-templates-copy-trade.k009`
  EN: Tracking
  AR: التتبع
- `page-templates-copy-trade.k010`
  EN: Contact
  AR: تواصل
- `page-templates-copy-trade.k011`
  EN: Freight across the Emirates
  AR: شحن في أنحاء الإمارات
- `page-templates-copy-trade.k012`
  EN: Every pallet tracked from Jebel Ali to the door
  AR: كل منصة شحن مُتتبَّعة من جبل علي إلى الباب
- `page-templates-copy-trade.k013`
  EN: Road, air and sea freight with one booking, live tracking and customs
  paperwork handled for you.
  AR: شحن بري وجوي وبحري بحجز واحد وتتبع مباشر، ونتولى عنك أوراق الجمارك.
- `page-templates-copy-trade.k014`
  EN: Get a quote
  AR: اطلب عرض سعر
- `page-templates-copy-trade.k015`
  EN: Track a shipment
  AR: تتبع شحنة
- `page-templates-copy-trade.k016`
  EN: 4,800 shipments moved last quarter
  AR: ٤٬٨٠٠ شحنة نُقلت في الربع الماضي
- `page-templates-copy-trade.k017`
  EN: Live tracking
  AR: تتبع مباشر
- `page-templates-copy-trade.k018`
  EN: See every leg on one screen, with alerts before a delay happens.
  AR: شاهد كل مرحلة على شاشة واحدة، مع تنبيه قبل أي تأخير.
- `page-templates-copy-trade.k019`
  EN: Customs handled
  AR: جمارك منجزة
- `page-templates-copy-trade.k020`
  EN: Documents checked and filed before the truck arrives.
  AR: نراجع المستندات ونقدمها قبل وصول الشاحنة.
- `page-templates-copy-trade.k021`
  EN: Cold chain
  AR: سلسلة تبريد
- `page-templates-copy-trade.k022`
  EN: Temperature logged every five minutes, from dock to dock.
  AR: تُسجَّل الحرارة كل خمس دقائق من الرصيف إلى الرصيف.
- `page-templates-copy-trade.k023`
  EN: One invoice
  AR: فاتورة واحدة
- `page-templates-copy-trade.k024`
  EN: Freight, duties and storage billed together in dirhams.
  AR: الشحن والرسوم والتخزين في فاتورة واحدة بالدرهم.
- `page-templates-copy-trade.k025`
  EN: shipments a quarter
  AR: شحنة في الربع
- `page-templates-copy-trade.k026`
  EN: on time
  AR: في الموعد
- `page-templates-copy-trade.k027`
  EN: emirates covered
  AR: إمارات نغطيها
- `page-templates-copy-trade.k028`
  EN: control room
  AR: غرفة تحكم
- `page-templates-copy-trade.k029`
  EN: We stopped chasing updates. The tracking page does it.
  AR: توقفنا عن مطاردة التحديثات، فصفحة التتبع تكفي.
- `page-templates-copy-trade.k030`
  EN: Hessa M.
  AR: حصة م.
- `page-templates-copy-trade.k031`
  EN: Operations lead
  AR: مسؤولة العمليات
- `page-templates-copy-trade.k032`
  EN: Customs used to cost us two days. Now it is hours.
  AR: كانت الجمارك تكلفنا يومين، وهي الآن ساعات.
- `page-templates-copy-trade.k033`
  EN: Rashid T.
  AR: راشد ت.
- `page-templates-copy-trade.k034`
  EN: Procurement
  AR: المشتريات
- `page-templates-copy-trade.k035`
  EN: Which emirates do you serve?
  AR: أي إمارات تخدمون؟
- `page-templates-copy-trade.k036`
  EN: All seven, with daily routes between Dubai, Abu Dhabi and Sharjah.
  AR: جميعها السبع، مع رحلات يومية بين دبي وأبوظبي والشارقة.
- `page-templates-copy-trade.k037`
  EN: Can you store goods?
  AR: هل تخزنون البضائع؟
- `page-templates-copy-trade.k038`
  EN: Yes, in bonded and cold storage near Jebel Ali.
  AR: نعم، في مخازن جمركية ومبردة قرب جبل علي.
- `page-templates-copy-trade.k039`
  EN: Pay as you go
  AR: حسب الطلب
- `page-templates-copy-trade.k040`
  EN: AED 450
  AR: ٤٥٠ د.إ
- `page-templates-copy-trade.k041`
  EN: per pallet
  AR: للمنصة
- `page-templates-copy-trade.k042`
  EN: Door to door
  AR: من الباب إلى الباب
- `page-templates-copy-trade.k043`
  EN: Tracking
  AR: تتبع
- `page-templates-copy-trade.k044`
  EN: Proof of delivery
  AR: إثبات التسليم
- `page-templates-copy-trade.k045`
  EN: Contract
  AR: عقد
- `page-templates-copy-trade.k046`
  EN: AED 380
  AR: ٣٨٠ د.إ
- `page-templates-copy-trade.k047`
  EN: per pallet
  AR: للمنصة
- `page-templates-copy-trade.k048`
  EN: Monthly volume
  AR: حجم شهري
- `page-templates-copy-trade.k049`
  EN: Named manager
  AR: مدير مخصص
- `page-templates-copy-trade.k050`
  EN: Priority slots
  AR: أولوية في المواعيد
- `page-templates-copy-trade.k051`
  EN: Share the load
  AR: شاركنا الحمولة
- `page-templates-copy-trade.k052`
  EN: Tell us what, where and when.
  AR: ماذا ومن أين وإلى أين ومتى.
- `page-templates-copy-trade.k053`
  EN: We book and clear
  AR: نحجز ونخلّص
- `page-templates-copy-trade.k054`
  EN: Carrier, customs, slot.
  AR: الناقل والجمارك والموعد.
- `page-templates-copy-trade.k055`
  EN: Track to the door
  AR: تتبع حتى الباب
- `page-templates-copy-trade.k056`
  EN: Live, until signed for.
  AR: مباشرة حتى التوقيع.
- `page-templates-copy-trade.k057`
  EN: Jebel Ali
  AR: جبل علي
- `page-templates-copy-trade.k058`
  EN: Abu Dhabi
  AR: أبوظبي
- `page-templates-copy-trade.k059`
  EN: Sharjah
  AR: الشارقة
- `page-templates-copy-trade.k060`
  EN: Al Ain
  AR: العين
- `page-templates-copy-trade.k061`
  EN: Fujairah
  AR: الفجيرة
- `page-templates-copy-trade.k062`
  EN: Services
  AR: الخدمات
- `page-templates-copy-trade.k063`
  EN: Road
  AR: بري
- `page-templates-copy-trade.k064`
  EN: Air
  AR: جوي
- `page-templates-copy-trade.k065`
  EN: Sea
  AR: بحري
- `page-templates-copy-trade.k066`
  EN: Company
  AR: الشركة
- `page-templates-copy-trade.k067`
  EN: About
  AR: من نحن
- `page-templates-copy-trade.k068`
  EN: Careers
  AR: وظائف
- `page-templates-copy-trade.k069`
  EN: Press
  AR: الإعلام
- `page-templates-copy-trade.k070`
  EN: Legal
  AR: قانوني
- `page-templates-copy-trade.k071`
  EN: Privacy
  AR: الخصوصية
- `page-templates-copy-trade.k072`
  EN: Terms
  AR: الشروط

### proof-cafe-content (103 lines, waiting)

- `proof-cafe-content.k001`
  EN: Ember & Ghaf
  AR: إمبر وغاف
- `proof-cafe-content.k002`
  EN: Coffee roasters, Al Quoz
  AR: محمصة قهوة، القوز
- `proof-cafe-content.k003`
  EN: Skip to content
  AR: انتقل إلى المحتوى
- `proof-cafe-content.k004`
  EN: Home
  AR: الرئيسية
- `proof-cafe-content.k005`
  EN: Menu
  AR: القائمة
- `proof-cafe-content.k006`
  EN: Visit
  AR: زيارتنا
- `proof-cafe-content.k007`
  EN: Ember & Ghaf: coffee roasters in Dubai
  AR: إمبر وغاف: محمصة قهوة في دبي
- `proof-cafe-content.k008`
  EN: Menu and beans | Ember & Ghaf
  AR: القائمة والبن | إمبر وغاف
- `proof-cafe-content.k009`
  EN: Visit the roastery | Ember & Ghaf
  AR: زوروا المحمصة | إمبر وغاف
- `proof-cafe-content.k010`
  EN: Small-batch specialty coffee, roasted in Al Quoz, Dubai.
  AR: قهوة مختصة بدفعات صغيرة، محمصة في القوز بدبي.
- `proof-cafe-content.k011`
  EN: Espresso, filter and whole beans from the Ember & Ghaf bar.
  AR: إسبريسو وقهوة مفلترة وبن كامل من بار إمبر وغاف.
- `proof-cafe-content.k012`
  EN: Find the roastery in Al Quoz and plan your visit.
  AR: اعثروا على المحمصة في القوز وخططوا لزيارتكم.
- `proof-cafe-content.k013`
  EN: Roasted in Al Quoz, every Tuesday
  AR: نحمّص في القوز كل يوم ثلاثاء
- `proof-cafe-content.k014`
  EN: Coffee that tastes of the place it grew.
  AR: قهوة تحمل طعم المكان الذي نبتت فيه.
- `proof-cafe-content.k015`
  EN: Three small-batch roasts from farms we have visited, roasted in Dubai
  and packed within the week.
  AR: ثلاث تحميصات بدفعات صغيرة من مزارع زرناها، نحمّصها في دبي ونعبّئها خلال
  أسبوع.
- `proof-cafe-content.k016`
  EN: See the menu and beans
  AR: شاهدوا القائمة والبن
- `proof-cafe-content.k017`
  EN: A kraft coffee bag with the Ember and Ghaf label
  AR: كيس قهوة من الورق الكرافت عليه شعار إمبر وغاف
- `proof-cafe-content.k018`
  EN: Move your pointer to light the bag.
  AR: حرّكوا المؤشر لإضاءة الكيس.
- `proof-cafe-content.k019`
  EN: How we roast
  AR: كيف نحمّص
- `proof-cafe-content.k020`
  EN: Buy direct
  AR: نشتري مباشرة
- `proof-cafe-content.k021`
  EN: We pay farms above market and tell you the lot, the altitude and the
  harvest.
  AR: ندفع للمزارع فوق سعر السوق، ونخبركم بالدفعة والارتفاع وموسم الحصاد.
- `proof-cafe-content.k022`
  EN: Roast light
  AR: تحميص خفيف
- `proof-cafe-content.k023`
  EN: Sixty-kilo batches, profiled by hand, stopped before the bean tastes of
  smoke.
  AR: دفعات من ستين كيلوغراماً بمنحنى يدوي، نوقفها قبل أن تفوح رائحة الدخان.
- `proof-cafe-content.k024`
  EN: Pack fresh
  AR: تعبئة طازجة
- `proof-cafe-content.k025`
  EN: Bags are sealed with a one-way valve within a day of roasting.
  AR: نغلق الأكياس بصمام أحادي الاتجاه خلال يوم من التحميص.
- `proof-cafe-content.k026`
  EN: roasts on the bar
  AR: تحميصات على البار
- `proof-cafe-content.k027`
  EN: farms we have visited
  AR: مزرعة زرناها
- `proof-cafe-content.k028`
  EN: days from roaster to bag
  AR: أيام من المحمصة إلى الكيس
- `proof-cafe-content.k029`
  EN: Come and smell it
  AR: تعالوا واستنشقوها
- `proof-cafe-content.k030`
  EN: The roastery bar is open six days a week, with a bench seat by the
  roaster.
  AR: بار المحمصة مفتوح ستة أيام في الأسبوع، ومعه مقعد خشبي بجانب المحمصة.
- `proof-cafe-content.k031`
  EN: Plan your visit
  AR: خططوا لزيارتكم
- `proof-cafe-content.k032`
  EN: Turn the bag over
  AR: اقلبوا الكيس
- `proof-cafe-content.k033`
  EN: Guji, Ethiopia
  AR: غوجي، إثيوبيا
- `proof-cafe-content.k034`
  EN: Ember No. 2, light roast
  AR: إمبر رقم 2، تحميص خفيف
- `proof-cafe-content.k035`
  EN: Altitude
  AR: الارتفاع
- `proof-cafe-content.k036`
  EN: 2,100 m
  AR: 2,100 م
- `proof-cafe-content.k037`
  EN: Process
  AR: المعالجة
- `proof-cafe-content.k038`
  EN: Washed
  AR: مغسولة
- `proof-cafe-content.k039`
  EN: Harvest
  AR: الحصاد
- `proof-cafe-content.k040`
  EN: November
  AR: نوفمبر
- `proof-cafe-content.k041`
  EN: Farm visits
  AR: زيارات المزرعة
- `proof-cafe-content.k042`
  EN: Three
  AR: ثلاث
- `proof-cafe-content.k043`
  EN: Eleven minutes
  AR: إحدى عشرة دقيقة
- `proof-cafe-content.k044`
  EN: Stopped before the smoke.
  AR: نوقفها قبل أن يفوح الدخان.
- `proof-cafe-content.k045`
  EN: Every roast follows a curve we write by hand. This one drops early, so
  the jasmine stays.
  AR: لكل تحميصة منحنى نكتبه بأيدينا. هذه تنتهي مبكراً، فيبقى الياسمين.
- `proof-cafe-content.k046`
  EN: Beans turn yellow
  AR: تصفرّ الحبوب
- `proof-cafe-content.k047`
  EN: First crack
  AR: الفرقعة الأولى
- `proof-cafe-content.k048`
  EN: Drop at 204 degrees
  AR: الإنزال عند 204 درجات
- `proof-cafe-content.k049`
  EN: A roast curve: temperature climbs steeply, then flattens towards the
  drop at eleven minutes twenty.
  AR: منحنى تحميص: ترتفع الحرارة بحدة ثم تستقر نحو الإنزال عند الدقيقة الحادية
  عشرة والعشرين ثانية.
- `proof-cafe-content.k050`
  EN: Menu and beans
  AR: القائمة والبن
- `proof-cafe-content.k051`
  EN: Prices are in dirhams and include VAT.
  AR: الأسعار بالدرهم وتشمل ضريبة القيمة المضافة.
- `proof-cafe-content.k052`
  EN: All
  AR: الكل
- `proof-cafe-content.k053`
  EN: Espresso
  AR: إسبريسو
- `proof-cafe-content.k054`
  EN: Filter
  AR: مفلترة
- `proof-cafe-content.k055`
  EN: Cold
  AR: باردة
- `proof-cafe-content.k056`
  EN: On the bar
  AR: على البار
- `proof-cafe-content.k057`
  EN: Whole beans, 250 g
  AR: بن كامل، 250 غراماً
- `proof-cafe-content.k058`
  EN: Roast
  AR: التحميص
- `proof-cafe-content.k059`
  EN: AED
  AR: درهم
- `proof-cafe-content.k060`
  EN: Espresso
  AR: إسبريسو
- `proof-cafe-content.k061`
  EN: Ghaf Blend, dark cocoa and dates
  AR: خليط غاف، كاكاو داكن وتمر
- `proof-cafe-content.k062`
  EN: Flat white
  AR: فلات وايت
- `proof-cafe-content.k063`
  EN: Double shot, silky milk
  AR: جرعة مزدوجة وحليب ناعم
- `proof-cafe-content.k064`
  EN: Cortado
  AR: كورتادو
- `proof-cafe-content.k065`
  EN: Equal parts espresso and milk
  AR: أجزاء متساوية من الإسبريسو والحليب
- `proof-cafe-content.k066`
  EN: V60
  AR: في 60
- `proof-cafe-content.k067`
  EN: Single origin of the day, brewed to order
  AR: أصل واحد لليوم، يُحضّر عند الطلب
- `proof-cafe-content.k068`
  EN: Batch brew
  AR: قهوة مفلترة
- `proof-cafe-content.k069`
  EN: Clean and sweet, refills 6 dirhams
  AR: صافية وحلوة، والتعبئة الثانية بستة دراهم
- `proof-cafe-content.k070`
  EN: Cold brew
  AR: كولد برو
- `proof-cafe-content.k071`
  EN: Steeped for eighteen hours, over ice
  AR: منقوعة ثماني عشرة ساعة، تُقدَّم على الثلج
- `proof-cafe-content.k072`
  EN: Espresso tonic
  AR: إسبريسو تونك
- `proof-cafe-content.k073`
  EN: Citrus, tonic and a long shot
  AR: حمضيات وتونك وجرعة طويلة
- `proof-cafe-content.k074`
  EN: Ghaf Blend
  AR: خليط غاف
- `proof-cafe-content.k075`
  EN: Brazil and Colombia
  AR: البرازيل وكولومبيا
- `proof-cafe-content.k076`
  EN: Dark cocoa, dates, toasted almond
  AR: كاكاو داكن، تمر، لوز محمص
- `proof-cafe-content.k077`
  EN: Ember No. 2
  AR: إمبر رقم 2
- `proof-cafe-content.k078`
  EN: Ethiopia, Guji
  AR: إثيوبيا، غوجي
- `proof-cafe-content.k079`
  EN: Jasmine, peach, black tea
  AR: ياسمين، خوخ، شاي أسود
- `proof-cafe-content.k080`
  EN: Sidr Honey
  AR: عسل السدر
- `proof-cafe-content.k081`
  EN: Kenya, Nyeri
  AR: كينيا، نيري
- `proof-cafe-content.k082`
  EN: Blackcurrant, honey, lime
  AR: كشمش أسود، عسل، ليمون أخضر
- `proof-cafe-content.k083`
  EN: Visit the roastery
  AR: زوروا المحمصة
- `proof-cafe-content.k084`
  EN: Find us between the warehouses. Follow the smell.
  AR: نحن بين المستودعات. اتبعوا الرائحة.
- `proof-cafe-content.k085`
  EN: Get directions
  AR: احصلوا على الاتجاهات
- `proof-cafe-content.k086`
  EN: Address
  AR: العنوان
- `proof-cafe-content.k087`
  EN: Unit 14, Warehouse Row
  AR: وحدة 14، شارع المستودعات
- `proof-cafe-content.k088`
  EN: Al Quoz Industrial 3
  AR: القوز الصناعية 3
- `proof-cafe-content.k089`
  EN: Dubai, United Arab Emirates
  AR: دبي، الإمارات العربية المتحدة
- `proof-cafe-content.k090`
  EN: Opening hours
  AR: ساعات العمل
- `proof-cafe-content.k091`
  EN: Saturday to Thursday
  AR: من السبت إلى الخميس
- `proof-cafe-content.k092`
  EN: 7:00 to 19:00
  AR: 7:00 إلى 19:00
- `proof-cafe-content.k093`
  EN: Friday
  AR: الجمعة
- `proof-cafe-content.k094`
  EN: 13:00 to 21:00
  AR: 13:00 إلى 21:00
- `proof-cafe-content.k095`
  EN: Good to know
  AR: معلومات مفيدة
- `proof-cafe-content.k096`
  EN: Free parking in front of the unit.
  AR: مواقف مجانية أمام الوحدة.
- `proof-cafe-content.k097`
  EN: Roasting days are Tuesday and Friday morning.
  AR: أيام التحميص: الثلاثاء وصباح الجمعة.
- `proof-cafe-content.k098`
  EN: Dogs on leads are welcome on the terrace.
  AR: نرحب بالكلاب المربوطة على الشرفة.
- `proof-cafe-content.k099`
  EN: A simple map: Warehouse Row runs from Sheikh Zayed Road to the roastery,
  which is marked with an ember.
  AR: خريطة مبسطة: شارع المستودعات يمتد من شارع الشيخ زايد إلى المحمصة
  المعلّمة بجمرة.
- `proof-cafe-content.k100`
  EN: This page has gone to the roaster.
  AR: هذه الصفحة ذهبت إلى المحمصة.
- `proof-cafe-content.k101`
  EN: The address is wrong or the page has moved. The menu and the roastery
  are one tap away.
  AR: العنوان غير صحيح أو انتقلت الصفحة. القائمة والمحمصة على بعد نقرة واحدة.
- `proof-cafe-content.k102`
  EN: Back to the home page
  AR: العودة إلى الصفحة الرئيسية
- `proof-cafe-content.k103`
  EN: Ember & Ghaf is an invented business made for a proof build.
  AR: إمبر وغاف نشاط تجاري متخيَّل صُنع لبناء تجريبي.

### proof-clinic-content-core (16 lines, waiting)

- `proof-clinic-content-core.k001`
  EN: Sadaf Dental
  AR: صدف لطب الأسنان
- `proof-clinic-content-core.k002`
  EN: Home
  AR: الرئيسية
- `proof-clinic-content-core.k003`
  EN: Services
  AR: الخدمات
- `proof-clinic-content-core.k004`
  EN: Doctors
  AR: الأطباء
- `proof-clinic-content-core.k005`
  EN: Book
  AR: الحجز
- `proof-clinic-content-core.k006`
  EN: Book a visit
  AR: احجز موعدك
- `proof-clinic-content-core.k007`
  EN: Sadaf Dental | Family dentist in Jumeirah, Dubai
  AR: صدف لطب الأسنان | عيادة أسنان للعائلة في جميرا، دبي
- `proof-clinic-content-core.k008`
  EN: A calm dental clinic in Jumeirah 1. Clear prices, evening and weekend
  visits, English and Arabic.
  AR: عيادة أسنان هادئة في جميرا 1. أسعار واضحة، ومواعيد مسائية وفي عطلة
  الأسبوع، بالعربية والإنجليزية.
- `proof-clinic-content-core.k009`
  EN: Dental services and prices | Sadaf Dental
  AR: خدمات الأسنان والأسعار | صدف لطب الأسنان
- `proof-clinic-content-core.k010`
  EN: Check-ups, whitening, aligners, implants and more, each with a time and
  a starting price.
  AR: فحص وتبييض وتقويم شفاف وزراعة وغيرها، لكل خدمة مدتها وسعر البداية.
- `proof-clinic-content-core.k011`
  EN: Our doctors | Sadaf Dental
  AR: أطباؤنا | صدف لطب الأسنان
- `proof-clinic-content-core.k012`
  EN: Four dentists, what each one does best and the languages they speak.
  AR: أربعة أطباء أسنان، وما يتقنه كل منهم واللغات التي يتحدثونها.
- `proof-clinic-content-core.k013`
  EN: Book a visit | Sadaf Dental
  AR: احجز موعدك | صدف لطب الأسنان
- `proof-clinic-content-core.k014`
  EN: Choose a day and a time. We call to confirm within two working hours.
  AR: اختر اليوم والوقت. نتصل بك للتأكيد خلال ساعتي عمل.
- `proof-clinic-content-core.k015`
  EN: Sat to Thu 8am to 9pm, Fri 2pm to 9pm
  AR: السبت إلى الخميس 8 ص – 9 م، الجمعة 2 م – 9 م
- `proof-clinic-content-core.k016`
  EN: Jumeirah 1, Beach Road, Dubai
  AR: جميرا 1، شارع الشاطئ، دبي

### proof-clinic-content-data (32 lines, waiting)

- `proof-clinic-content-data.k001`
  EN: Check-up and clean
  AR: فحص وتنظيف
- `proof-clinic-content-data.k002`
  EN: A full look, a scale and polish, and a plain plan.
  AR: فحص شامل وتنظيف وتلميع وخطة واضحة.
- `proof-clinic-content-data.k003`
  EN: Whitening
  AR: تبييض الأسنان
- `proof-clinic-content-data.k004`
  EN: Up to six shades lighter in one visit, gentle on gums.
  AR: حتى ست درجات أفتح في زيارة واحدة، ولطيف على اللثة.
- `proof-clinic-content-data.k005`
  EN: Clear aligners
  AR: التقويم الشفاف
- `proof-clinic-content-data.k006`
  EN: A digital scan, a preview of the finish, no wires.
  AR: مسح رقمي ومعاينة للنتيجة النهائية دون أسلاك.
- `proof-clinic-content-data.k007`
  EN: Implants
  AR: زراعة الأسنان
- `proof-clinic-content-data.k008`
  EN: One tooth or several, planned from a 3D scan.
  AR: سن واحد أو عدة أسنان، بتخطيط من مسح ثلاثي الأبعاد.
- `proof-clinic-content-data.k009`
  EN: Veneers
  AR: القشور التجميلية
- `proof-clinic-content-data.k010`
  EN: Thin, natural shells to even out shape and shade.
  AR: قشور رقيقة طبيعية المظهر لتوحيد الشكل واللون.
- `proof-clinic-content-data.k011`
  EN: Children's dentistry
  AR: أسنان الأطفال
- `proof-clinic-content-data.k012`
  EN: Short, friendly visits for ages two and up.
  AR: زيارات قصيرة وودودة للأطفال من عمر سنتين.
- `proof-clinic-content-data.k013`
  EN: Root canal
  AR: علاج العصب
- `proof-clinic-content-data.k014`
  EN: Pain relief first, then a careful, single-visit repair.
  AR: تخفيف الألم أولاً ثم علاج دقيق في زيارة واحدة.
- `proof-clinic-content-data.k015`
  EN: Same-day pain visit
  AR: زيارة ألم في اليوم نفسه
- `proof-clinic-content-data.k016`
  EN: Call before noon and we see you the same day.
  AR: اتصل قبل الظهر وسنراك في اليوم نفسه.
- `proof-clinic-content-data.k017`
  EN: Dr Layla Haddad
  AR: د. ليلى حداد
- `proof-clinic-content-data.k018`
  EN: Clinical lead
  AR: رئيسة الفريق الطبي
- `proof-clinic-content-data.k019`
  EN: Implants and complex repairs.
  AR: الزراعة والحالات المعقدة.
- `proof-clinic-content-data.k020`
  EN: Arabic, English
  AR: العربية، الإنجليزية
- `proof-clinic-content-data.k021`
  EN: Dr Omar Rahimi
  AR: د. عمر رحيمي
- `proof-clinic-content-data.k022`
  EN: Orthodontist
  AR: أخصائي تقويم
- `proof-clinic-content-data.k023`
  EN: Clear aligners for teens and adults.
  AR: التقويم الشفاف للمراهقين والبالغين.
- `proof-clinic-content-data.k024`
  EN: English, Persian, Arabic
  AR: الإنجليزية، الفارسية، العربية
- `proof-clinic-content-data.k025`
  EN: Dr Mei Tanaka
  AR: د. مي تاناكا
- `proof-clinic-content-data.k026`
  EN: Cosmetic dentist
  AR: طبيبة تجميل الأسنان
- `proof-clinic-content-data.k027`
  EN: Whitening and veneers, shade by shade.
  AR: التبييض والقشور، درجة بعد درجة.
- `proof-clinic-content-data.k028`
  EN: English, Japanese
  AR: الإنجليزية، اليابانية
- `proof-clinic-content-data.k029`
  EN: Dr Samir Nasser
  AR: د. سمير ناصر
- `proof-clinic-content-data.k030`
  EN: Family dentist
  AR: طبيب أسنان للعائلة
- `proof-clinic-content-data.k031`
  EN: Children, check-ups and nervous first visits.
  AR: الأطفال والفحوص والزيارات الأولى للقلقين.
- `proof-clinic-content-data.k032`
  EN: Arabic, English, French
  AR: العربية، الإنجليزية، الفرنسية

### proof-clinic-content-form (30 lines, waiting)

- `proof-clinic-content-form.k001`
  EN: Full name
  AR: الاسم الكامل
- `proof-clinic-content-form.k002`
  EN: Mobile number
  AR: رقم الجوال
- `proof-clinic-content-form.k003`
  EN: Email (optional)
  AR: البريد الإلكتروني (اختياري)
- `proof-clinic-content-form.k004`
  EN: What do you need?
  AR: ما الذي تحتاجه؟
- `proof-clinic-content-form.k005`
  EN: Preferred day
  AR: اليوم المفضل
- `proof-clinic-content-form.k006`
  EN: Time window
  AR: الفترة
- `proof-clinic-content-form.k007`
  EN: You may call me about this booking.
  AR: أوافق على أن تتصلوا بي بخصوص هذا الحجز.
- `proof-clinic-content-form.k008`
  EN: For example 050 123 4567
  AR: مثال: ⁦050 123 4567⁩
- `proof-clinic-content-form.k009`
  EN: Morning
  AR: صباحاً
- `proof-clinic-content-form.k010`
  EN: Afternoon
  AR: ظهراً
- `proof-clinic-content-form.k011`
  EN: Evening
  AR: مساءً
- `proof-clinic-content-form.k012`
  EN: Add an email (optional)
  AR: أضف بريداً إلكترونياً (اختياري)
- `proof-clinic-content-form.k013`
  EN: Choose a service
  AR: اختر الخدمة
- `proof-clinic-content-form.k014`
  EN: Enter your name, at least two letters.
  AR: أدخل اسمك، حرفان على الأقل.
- `proof-clinic-content-form.k015`
  EN: Enter a UAE mobile, such as 050 123 4567.
  AR: أدخل جوالاً إماراتياً مثل ⁦050 123 4567⁩.
- `proof-clinic-content-form.k016`
  EN: That email looks incomplete.
  AR: يبدو أن البريد الإلكتروني غير مكتمل.
- `proof-clinic-content-form.k017`
  EN: Choose a service.
  AR: اختر الخدمة.
- `proof-clinic-content-form.k018`
  EN: Choose a day within the next 60 days.
  AR: اختر يوماً خلال الستين يوماً القادمة.
- `proof-clinic-content-form.k019`
  EN: Choose a time window.
  AR: اختر الفترة.
- `proof-clinic-content-form.k020`
  EN: Please allow us to call you.
  AR: يرجى السماح لنا بالاتصال بك.
- `proof-clinic-content-form.k021`
  EN: Please fix the highlighted fields.
  AR: يرجى تصحيح الحقول المحددة.
- `proof-clinic-content-form.k022`
  EN: Sending...
  AR: جارٍ الإرسال...
- `proof-clinic-content-form.k023`
  EN: Request this visit
  AR: اطلب هذا الموعد
- `proof-clinic-content-form.k024`
  EN: Request received
  AR: استلمنا طلبك
- `proof-clinic-content-form.k025`
  EN: We will call you within two working hours.
  AR: سنتصل بك خلال ساعتي عمل.
- `proof-clinic-content-form.k026`
  EN: Reference
  AR: الرقم المرجعي
- `proof-clinic-content-form.k027`
  EN: That did not send
  AR: تعذّر الإرسال
- `proof-clinic-content-form.k028`
  EN: Your answers are kept. Try again, or call us.
  AR: إجاباتك محفوظة. حاول مرة أخرى أو اتصل بنا.
- `proof-clinic-content-form.k029`
  EN: Try again
  AR: حاول مرة أخرى
- `proof-clinic-content-form.k030`
  EN: Make another request
  AR: طلب آخر

### proof-clinic-content-home (23 lines, waiting)

- `proof-clinic-content-home.k001`
  EN: Jumeirah 1, Dubai
  AR: جميرا 1، دبي
- `proof-clinic-content-home.k002`
  EN: A dentist visit that feels unhurried.
  AR: زيارة أسنان بلا استعجال.
- `proof-clinic-content-home.k003`
  EN: Clear prices, one doctor from start to finish, and evening appointments
  that fit a working day.
  AR: أسعار واضحة، وطبيب واحد من البداية إلى النهاية، ومواعيد مسائية تناسب يوم
  العمل.
- `proof-clinic-content-home.k004`
  EN: We call within two working hours to confirm.
  AR: نتصل بك خلال ساعتي عمل للتأكيد.
- `proof-clinic-content-home.k005`
  EN: 9pm
  AR: 9 م
- `proof-clinic-content-home.k006`
  EN: last appointment, six days a week
  AR: آخر موعد، ستة أيام في الأسبوع
- `proof-clinic-content-home.k007`
  EN: 1 doctor
  AR: طبيب واحد
- `proof-clinic-content-home.k008`
  EN: from first look to final check
  AR: من الفحص الأول إلى الفحص الأخير
- `proof-clinic-content-home.k009`
  EN: AED 0
  AR: 0 درهم
- `proof-clinic-content-home.k010`
  EN: surprises: the price is agreed first
  AR: مفاجآت: نتفق على السعر أولاً
- `proof-clinic-content-home.k011`
  EN: Tell us when
  AR: أخبرنا بالموعد
- `proof-clinic-content-home.k012`
  EN: Pick a day and a time window. Two minutes.
  AR: اختر اليوم والفترة. دقيقتان فقط.
- `proof-clinic-content-home.k013`
  EN: We call you
  AR: نتصل بك
- `proof-clinic-content-home.k014`
  EN: A coordinator confirms the slot and answers questions.
  AR: منسّقة تؤكد الموعد وتجيب عن أسئلتك.
- `proof-clinic-content-home.k015`
  EN: See your doctor
  AR: قابل طبيبك
- `proof-clinic-content-home.k016`
  EN: A plan and a price on paper before any treatment.
  AR: خطة وسعر مكتوبان قبل أي علاج.
- `proof-clinic-content-home.k017`
  EN: What we treat
  AR: ما نعالجه
- `proof-clinic-content-home.k018`
  EN: See all services and prices
  AR: كل الخدمات والأسعار
- `proof-clinic-content-home.k019`
  EN: How a first visit works
  AR: كيف تسير الزيارة الأولى
- `proof-clinic-content-home.k020`
  EN: Meet the doctors
  AR: تعرّف على الأطباء
- `proof-clinic-content-home.k021`
  EN: Find us
  AR: موقعنا
- `proof-clinic-content-home.k022`
  EN: Ready when you are.
  AR: جاهزون متى شئت.
- `proof-clinic-content-home.k023`
  EN: Choose a day and we will do the rest.
  AR: اختر يوماً ونتولى الباقي.

### proof-clinic-content-pages (15 lines, waiting)

- `proof-clinic-content-pages.k001`
  EN: Services and prices
  AR: الخدمات والأسعار
- `proof-clinic-content-pages.k002`
  EN: Every price is a starting price and is confirmed in writing before
  treatment.
  AR: كل سعر هو سعر البداية، ويُؤكَّد كتابةً قبل العلاج.
- `proof-clinic-content-pages.k003`
  EN: From AED
  AR: ابتداءً من
- `proof-clinic-content-pages.k004`
  EN: min
  AR: دقيقة
- `proof-clinic-content-pages.k005`
  EN: Book a visit
  AR: احجز موعدك
- `proof-clinic-content-pages.k006`
  EN: Four dentists, one standard
  AR: أربعة أطباء، معيار واحد
- `proof-clinic-content-pages.k007`
  EN: You see the same doctor each time. Here is who does what, and the
  languages they speak.
  AR: ترى الطبيب نفسه في كل مرة. هذا ما يتقنه كل واحد منهم واللغات التي
  يتحدثها.
- `proof-clinic-content-pages.k008`
  EN: Speaks
  AR: اللغات
- `proof-clinic-content-pages.k009`
  EN: Book with a doctor
  AR: احجز مع طبيب
- `proof-clinic-content-pages.k010`
  EN: Book a visit
  AR: احجز موعدك
- `proof-clinic-content-pages.k011`
  EN: No payment now. We call within two working hours to confirm.
  AR: لا دفع الآن. نتصل بك خلال ساعتي عمل للتأكيد.
- `proof-clinic-content-pages.k012`
  EN: Prefer to talk? Call
  AR: تفضّل الاتصال؟
- `proof-clinic-content-pages.k013`
  EN: Demonstration site: nothing is sent.
  AR: موقع تجريبي: لا يُرسل شيء.
- `proof-clinic-content-pages.k014`
  EN: An invented clinic for a design proof. Not a real practice.
  AR: عيادة مُتخيَّلة لإثبات تصميم. ليست عيادة حقيقية.
- `proof-clinic-content-pages.k015`
  EN: Skip to content
  AR: تخطَّ إلى المحتوى

### proof-clinic-layout (1 line, waiting)

- `proof-clinic-layout.k001`
  EN: Main
  AR: التنقل

### proof-gpu-content (53 lines, waiting)

- `proof-gpu-content.k001`
  EN: Nuqta Water Engineering: where the sea becomes water
  AR: نقطة للهندسة المائية: حيث يصبح البحر ماءً
- `proof-gpu-content.k002`
  EN: Seawater reverse-osmosis plants for the Gulf, engineered from the intake
  channel to the brine return.
  AR: محطات تحلية مياه البحر بالتناضح العكسي للخليج، مصمَّمة من قناة السحب حتى
  تصريف المحلول الملحي.
- `proof-gpu-content.k003`
  EN: Skip to the content
  AR: انتقل إلى المحتوى
- `proof-gpu-content.k004`
  EN: Nuqta
  AR: نقطة
- `proof-gpu-content.k005`
  EN: Water Engineering
  AR: للهندسة المائية
- `proof-gpu-content.k006`
  EN: How a plant works
  AR: كيف تعمل المحطة
- `proof-gpu-content.k007`
  EN: Design basis
  AR: أساس التصميم
- `proof-gpu-content.k008`
  EN: Services
  AR: الخدمات
- `proof-gpu-content.k009`
  EN: Contact
  AR: تواصل معنا
- `proof-gpu-content.k010`
  EN: Seawater desalination engineering
  AR: هندسة تحلية مياه البحر
- `proof-gpu-content.k011`
  EN: Where the sea becomes water.
  AR: حيث يصبح البحر ماءً.
- `proof-gpu-content.k012`
  EN: Nuqta engineers seawater reverse-osmosis plants for the Gulf, from the
  intake channel to the brine return.
  AR: تصمّم نقطة محطات تحلية مياه البحر بالتناضح العكسي في الخليج، من قناة
  السحب حتى تصريف المحلول الملحي.
- `proof-gpu-content.k013`
  EN: Book a plant review
  AR: احجز مراجعة للمحطة
- `proof-gpu-content.k014`
  EN: See how a plant works
  AR: اكتشف كيف تعمل المحطة
- `proof-gpu-content.k015`
  EN: Salt: held back at the membrane
  AR: الملح: يُحجَز عند الغشاء
- `proof-gpu-content.k016`
  EN: Fresh water: passes through
  AR: الماء العذب: يعبر الغشاء
- `proof-gpu-content.k017`
  EN: An animated picture of the process. Particles of seawater flow towards a
  membrane. Salt, in amber, is held back and slides away as brine. Fresh
  water, in cyan, passes through and runs on. Moving the pointer pushes the
  particles aside.
  AR: صورة متحركة للعملية. جسيمات مياه البحر تتدفق نحو غشاء. الملح، بلون
  العنبر، يُحجَز وينزلق بعيدًا مع المحلول الملحي. والماء العذب، بالسماوي، يعبر
  ويواصل طريقه. تحريك المؤشر يدفع الجسيمات جانبًا.
- `proof-gpu-content.k018`
  EN: Drawn with WebGPU compute, {n} particles
  AR: مرسومة بحوسبة ⁨WebGPU⁩، {n} جسيم
- `proof-gpu-content.k019`
  EN: Drawn with WebGL2, {n} particles
  AR: مرسومة بـ ⁨WebGL⁩ الإصدار ٢، {n} جسيم
- `proof-gpu-content.k020`
  EN: Still picture, no animation
  AR: صورة ثابتة، بلا حركة
- `proof-gpu-content.k021`
  EN: Pause animation
  AR: أوقف الحركة
- `proof-gpu-content.k022`
  EN: Resume animation
  AR: استأنف الحركة
- `proof-gpu-content.k023`
  EN: From intake to brine return
  AR: من السحب إلى تصريف المحلول الملحي
- `proof-gpu-content.k024`
  EN: Four stages, each designed so the next one has less to do.
  AR: أربع مراحل، كل مرحلة مصمَّمة ليكون على التي تليها عمل أقل.
- `proof-gpu-content.k025`
  EN: Intake
  AR: السحب
- `proof-gpu-content.k026`
  EN: An open or beach-well intake, screened so shells, sand and weed stay out
  of the plant.
  AR: مأخذ مفتوح أو آبار شاطئية، مع حجز الأصداف والرمل والأعشاب خارج المحطة.
- `proof-gpu-content.k027`
  EN: Pre-treatment
  AR: المعالجة الأولية
- `proof-gpu-content.k028`
  EN: Filtration and dosing prepare the water, so the membranes stay clean and
  last longer.
  AR: الترشيح والجرعات يهيئان الماء، فتبقى الأغشية نظيفة وتدوم أطول.
- `proof-gpu-content.k029`
  EN: Membrane
  AR: الغشاء
- `proof-gpu-content.k030`
  EN: High pressure pushes water through the membrane. The salt stays behind
  in a concentrated stream.
  AR: الضغط العالي يدفع الماء عبر الغشاء، ويبقى الملح خلفه في تيار مركّز.
- `proof-gpu-content.k031`
  EN: Brine return
  AR: تصريف المحلول الملحي
- `proof-gpu-content.k032`
  EN: The concentrate is diluted and returned away from the intake, so the sea
  is not asked to take it twice.
  AR: يُخفَّف المركّز ويُعاد بعيدًا عن المأخذ، فلا يُطلب من البحر أن يستقبله
  مرتين.
- `proof-gpu-content.k033`
  EN: Design basis
  AR: أساس التصميم
- `proof-gpu-content.k034`
  EN: Typical ranges for seawater reverse osmosis, for orientation only. They
  are not a guarantee or a quotation.
  AR: نطاقات معتادة للتناضح العكسي لمياه البحر، للاسترشاد فقط. وهي ليست ضمانًا
  ولا عرض سعر.
- `proof-gpu-content.k035`
  EN: 40 to 50 %
  AR: ٤٠ إلى ٥٠٪
- `proof-gpu-content.k036`
  EN: of the intake leaves as fresh water
  AR: من مياه السحب تخرج ماءً عذبًا
- `proof-gpu-content.k037`
  EN: 3 to 4 kWh
  AR: ٣ إلى ٤ كيلوواط ساعة
- `proof-gpu-content.k038`
  EN: of energy for each cubic metre, in a modern plant
  AR: من الطاقة لكل متر مكعب في محطة حديثة
- `proof-gpu-content.k039`
  EN: of the salt held back by a seawater membrane
  AR: من الملح يحجزه غشاء مياه البحر
- `proof-gpu-content.k040`
  EN: What we do
  AR: ماذا نفعل
- `proof-gpu-content.k041`
  EN: Feasibility and pilot
  AR: الجدوى والتجربة الرائدة
- `proof-gpu-content.k042`
  EN: Site, water source and demand, tested on a small pilot before a large
  decision.
  AR: الموقع ومصدر الماء والطلب، تُختبر في تجربة صغيرة قبل قرار كبير.
- `proof-gpu-content.k043`
  EN: Detailed design
  AR: التصميم التفصيلي
- `proof-gpu-content.k044`
  EN: Process, hydraulics and layout drawn so the plant can be built, run and
  maintained.
  AR: العملية والهيدروليكا والتخطيط، مرسومة ليمكن بناء المحطة وتشغيلها
  وصيانتها.
- `proof-gpu-content.k045`
  EN: Commissioning support
  AR: دعم التشغيل التجريبي
- `proof-gpu-content.k046`
  EN: Engineers on site from first water to steady running.
  AR: مهندسون في الموقع من أول ماء حتى التشغيل المستقر.
- `proof-gpu-content.k047`
  EN: Book a plant review
  AR: احجز مراجعة للمحطة
- `proof-gpu-content.k048`
  EN: Tell us the site, the daily volume and the water source. We reply in
  writing.
  AR: أخبرنا بالموقع والكمية اليومية ومصدر الماء. نردّ كتابةً.
- `proof-gpu-content.k049`
  EN: Email the engineering team
  AR: راسل الفريق الهندسي
- `proof-gpu-content.k050`
  EN: Nuqta Water Engineering is an invented company; this is a demonstration
  site.
  AR: نقطة للهندسة المائية شركة مُختلَقة؛ وهذا موقع تجريبي.
- `proof-gpu-content.k051`
  EN: That page is not here.
  AR: هذه الصفحة غير موجودة.
- `proof-gpu-content.k052`
  EN: The address may have changed. The home page has the way in.
  AR: ربما تغيّر العنوان. الصفحة الرئيسية فيها الطريق.
- `proof-gpu-content.k053`
  EN: Back to the home page
  AR: العودة إلى الصفحة الرئيسية

### proof-gpu-page (1 line, waiting)

- `proof-gpu-page.k001`
  EN: Home
  AR: الرئيسية

### proof-law-content-article (52 lines, waiting)

- `proof-law-content-article.k001`
  EN: Five questions before you sign a supply agreement | Harbour Wynne
  AR: خمسة أسئلة قبل توقيع اتفاقية توريد | هاربر واين
- `proof-law-content-article.k002`
  EN: A practice note on reading a supply agreement before signing it.
  AR: مذكرة عملية في قراءة اتفاقية التوريد قبل توقيعها.
- `proof-law-content-article.k003`
  EN: Practice note, commercial contracts
  AR: مذكرة عملية، العقود التجارية
- `proof-law-content-article.k004`
  EN: Five questions to ask before you sign a supply agreement
  AR: خمسة أسئلة تطرحها قبل توقيع اتفاقية توريد
- `proof-law-content-article.k005`
  EN: Most supply disputes start in a clause nobody discussed. 
  AR: تبدأ معظم نزاعات التوريد في بند لم يناقشه أحد. 
- `proof-law-content-article.k006`
  EN: These five questions uncover that clause while it is still cheap to
  change.
  AR: تكشف هذه الأسئلة الخمسة ذلك البند ما دام تغييره زهيداً.
- `proof-law-content-article.k007`
  EN: By the commercial contracts team
  AR: فريق العقود التجارية
- `proof-law-content-article.k008`
  EN: Dated
  AR: بتاريخ
- `proof-law-content-article.k009`
  EN: 11 December 2026
  AR: 11 ديسمبر 2026
- `proof-law-content-article.k010`
  EN: Reading time
  AR: مدة القراءة
- `proof-law-content-article.k011`
  EN: 6 minutes
  AR: 6 دقائق
- `proof-law-content-article.k012`
  EN: Reference
  AR: المرجع
- `proof-law-content-article.k013`
  EN: In this note
  AR: في هذه المذكرة
- `proof-law-content-article.k014`
  EN: Who carries the risk while the goods move?
  AR: من يتحمل المخاطر أثناء نقل البضاعة؟
- `proof-law-content-article.k015`
  EN: Risk and title usually pass at two different moments, 
  AR: تنتقل المخاطر والملكية عادةً في لحظتين مختلفتين، 
- `proof-law-content-article.k016`
  EN: and the contract should name both. If it fixes a delivery term, check 
  AR: ويجب أن يذكر العقد كلتيهما. وإن حدّد شرط تسليم فتحقّق 
- `proof-law-content-article.k017`
  EN: that it agrees with the title-transfer clause.
  AR: من اتفاقه مع بند نقل الملكية.
- `proof-law-content-article.k018`
  EN: Ask what happens to goods lost in the gap between the two, 
  AR: اسأل عمّا يحدث للبضاعة المفقودة في الفترة الفاصلة 
- `proof-law-content-article.k019`
  EN: and who must insure them. A silent contract leaves both questions to the
  court.
  AR: ومن يلزمه التأمين عليها. العقد الصامت يترك السؤالين للمحكمة.
- `proof-law-content-article.k020`
  EN: What exactly counts as late?
  AR: ما الذي يُعدّ تأخيراً بالضبط؟
- `proof-law-content-article.k021`
  EN: A delivery date with no margin is a trap for the supplier; a margin with
  no limit is a trap 
  AR: موعد التسليم دون هامش فخٌّ للمورّد، وهامش بلا حدّ فخٌّ 
- `proof-law-content-article.k022`
  EN: for the buyer. Look for the day on which delay becomes breach.
  AR: للمشتري. ابحث عن اليوم الذي يصبح فيه التأخير إخلالاً.
- `proof-law-content-article.k023`
  EN: How is the price allowed to move?
  AR: كيف يُسمح للسعر بأن يتغير؟
- `proof-law-content-article.k024`
  EN: Fixed prices are rare in long agreements. 
  AR: الأسعار الثابتة نادرة في الاتفاقيات الطويلة. 
- `proof-law-content-article.k025`
  EN: Fix the formula, the index relied on and who may ask for a review.
  AR: حدّد المعادلة والمؤشر المعتمد ومن يحق له طلب المراجعة.
- `proof-law-content-article.k026`
  EN: Which law and which forum will decide?
  AR: أي قانون وأي جهة ستفصل؟
- `proof-law-content-article.k027`
  EN: Choose the governing law and the forum together. 
  AR: اختر القانون الواجب التطبيق وجهة الفصل معاً. 
- `proof-law-content-article.k028`
  EN: A clause that names one without the other creates the first dispute: 
  AR: البند الذي يسمّي أحدهما دون الآخر يصنع النزاع الأول: 
- `proof-law-content-article.k029`
  EN: where the dispute is heard.
  AR: أين يُنظر النزاع.
- `proof-law-content-article.k030`
  EN: How does it end, and what survives?
  AR: كيف ينتهي العقد، وما الذي يبقى بعده؟
- `proof-law-content-article.k031`
  EN: List what continues after termination: payment, confidentiality and
  stock 
  AR: عدّد ما يستمر بعد الإنهاء: السداد والسرية والمخزون 
- `proof-law-content-article.k032`
  EN: held for the other party. Then make sure each one survives in writing, 
  AR: المحتفظ به للطرف الآخر. ثم تأكد من بقاء كلٍّ منها بالكتابة 
- `proof-law-content-article.k033`
  EN: not by assumption.
  AR: لا بالافتراض.
- `proof-law-content-article.k034`
  EN: The clause nobody discussed is the clause that will be disputed.
  AR: البند الذي لم يناقشه أحد هو البند الذي سيُتنازع عليه.
- `proof-law-content-article.k035`
  EN: The five questions at a glance
  AR: الأسئلة الخمسة في لمحة
- `proof-law-content-article.k036`
  EN: Clause
  AR: البند
- `proof-law-content-article.k037`
  EN: Check
  AR: ما يُراجَع
- `proof-law-content-article.k038`
  EN: Days to settle
  AR: أيام الحسم
- `proof-law-content-article.k039`
  EN: Risk transfer
  AR: نقل المخاطر
- `proof-law-content-article.k040`
  EN: Delivery term and insurance
  AR: شرط التسليم والتأمين
- `proof-law-content-article.k041`
  EN: Late delivery
  AR: التأخير
- `proof-law-content-article.k042`
  EN: Tolerance and breach date
  AR: الهامش وتاريخ الإخلال
- `proof-law-content-article.k043`
  EN: Price review
  AR: مراجعة السعر
- `proof-law-content-article.k044`
  EN: Index and who may call
  AR: المؤشر ومن يحق له الطلب
- `proof-law-content-article.k045`
  EN: Law and forum
  AR: القانون والجهة
- `proof-law-content-article.k046`
  EN: Both named, and agreeing
  AR: تسمية كليهما واتفاقهما
- `proof-law-content-article.k047`
  EN: Termination
  AR: الإنهاء
- `proof-law-content-article.k048`
  EN: What survives, in writing
  AR: ما يبقى، كتابةً
- `proof-law-content-article.k049`
  EN: Illustrative text for a demonstration site of a fictional firm. 
  AR: نص توضيحي لموقع تجريبي من مكتب افتراضي. 
- `proof-law-content-article.k050`
  EN: It is not legal advice and does not rest on any particular law.
  AR: ليس استشارة قانونية ولا يستند إلى نظام بعينه.
- `proof-law-content-article.k051`
  EN: Questions about a draft in front of you? Write to
  AR: لديك أسئلة عن مسودة بين يديك؟ اكتب إلى
- `proof-law-content-article.k052`
  EN: All notes on the home page
  AR: كل الملاحظات في الرئيسية

### proof-law-content-common (18 lines, waiting)

- `proof-law-content-common.k001`
  EN: Harbour Wynne Advocates
  AR: هاربر واين للمحاماة
- `proof-law-content-common.k002`
  EN: Harbour Wynne
  AR: هاربر واين
- `proof-law-content-common.k003`
  EN: Expertise
  AR: مجالات الخبرة
- `proof-law-content-common.k004`
  EN: Notes
  AR: ملاحظات
- `proof-law-content-common.k005`
  EN: Contact
  AR: تواصل معنا
- `proof-law-content-common.k006`
  EN: Skip to content
  AR: تخطَّ إلى المحتوى
- `proof-law-content-common.k007`
  EN: Main
  AR: القائمة الرئيسية
- `proof-law-content-common.k008`
  EN: Office
  AR: المكتب
- `proof-law-content-common.k009`
  EN: Level 14, Tower B, Al Maryah Island, Abu Dhabi
  AR: الطابق 14، البرج ب، جزيرة الماريه، أبوظبي
- `proof-law-content-common.k010`
  EN: Sunday to Thursday, 8:30 to 17:30
  AR: من الأحد إلى الخميس، 8:30 إلى 17:30
- `proof-law-content-common.k011`
  EN: This is a demonstration site of a fictional firm. 
  AR: هذا موقع تجريبي لمكتب افتراضي. 
- `proof-law-content-common.k012`
  EN: No content on it is legal advice.
  AR: لا يُعدّ أي محتوى فيه استشارة قانونية.
- `proof-law-content-common.k013`
  EN: Contact
  AR: تواصل معنا
- `proof-law-content-common.k014`
  EN: Tell us what you are about to sign.
  AR: أخبرنا بما أنت على وشك توقيعه.
- `proof-law-content-common.k015`
  EN: A partner reads every first message and replies within one working day, 
  AR: يقرأ أحد الشركاء كل رسالة أولى ويرد خلال يوم عمل واحد، 
- `proof-law-content-common.k016`
  EN: with the questions we will ask next.
  AR: مع الأسئلة التي سنطرحها بعد ذلك.
- `proof-law-content-common.k017`
  EN: Write to the desk
  AR: اكتب إلى المكتب
- `proof-law-content-common.k018`
  EN: Or call
  AR: أو اتصل

### proof-law-content-expertise (8 lines, waiting)

- `proof-law-content-expertise.k001`
  EN: Expertise | Harbour Wynne Advocates
  AR: مجالات الخبرة | هاربر واين للمحاماة
- `proof-law-content-expertise.k002`
  EN: Six areas of commercial law, each led by a partner.
  AR: ستة مجالات من القانون التجاري، يقود كلاً منها شريك.
- `proof-law-content-expertise.k003`
  EN: Expertise
  AR: مجالات الخبرة
- `proof-law-content-expertise.k004`
  EN: Six areas, one standard of drafting.
  AR: ستة مجالات، ومعيار واحد للصياغة.
- `proof-law-content-expertise.k005`
  EN: Each area is led by a partner. Each is written the same way.
  AR: يقود كل مجال شريك، ويُكتب كلٌّ منها بالطريقة نفسها.
- `proof-law-content-expertise.k006`
  EN: Typical work
  AR: أعمال معتادة
- `proof-law-content-expertise.k007`
  EN: On this page
  AR: في هذه الصفحة
- `proof-law-content-expertise.k008`
  EN: Ask about this area
  AR: اسأل عن هذا المجال

### proof-law-content-home (69 lines, waiting)

- `proof-law-content-home.k001`
  EN: Harbour Wynne Advocates | Commercial law in Abu Dhabi
  AR: هاربر واين للمحاماة | القانون التجاري في أبوظبي
- `proof-law-content-home.k002`
  EN: Commercial law advice in Abu Dhabi, written to be understood: 
  AR: استشارات القانون التجاري في أبوظبي تُكتب ليُفهم مضمونها: 
- `proof-law-content-home.k003`
  EN: contracts, disputes and company structuring in Arabic and English.
  AR: العقود والنزاعات وهيكلة الشركات بالعربية والإنجليزية.
- `proof-law-content-home.k004`
  EN: Commercial law, Abu Dhabi
  AR: القانون التجاري، أبوظبي
- `proof-law-content-home.k005`
  EN: Commercial law, written to be read.
  AR: قانون تجاري يُكتب ليُفهم.
- `proof-law-content-home.k006`
  EN: We advise companies on contracts, disputes and the structure of what
  they build. 
  AR: نقدّم المشورة للشركات في العقود والنزاعات وهيكلة ما تبنيه. 
- `proof-law-content-home.k007`
  EN: Our advice is short and dated, and signed by the partner who gave it.
  AR: مشورتنا موجزة ومؤرخة، ويوقّعها الشريك الذي قدّمها.
- `proof-law-content-home.k008`
  EN: Speak to a partner
  AR: تحدّث إلى شريك
- `proof-law-content-home.k009`
  EN: Founded in Abu Dhabi
  AR: تأسس في أبوظبي
- `proof-law-content-home.k010`
  EN: Lawyers, 9 of them partners
  AR: محامياً، منهم 9 شركاء
- `proof-law-content-home.k011`
  EN: Languages, drafted side by side
  AR: لغتان تُصاغان جنباً إلى جنب
- `proof-law-content-home.k012`
  EN: What we advise on
  AR: ما نقدّم فيه المشورة
- `proof-law-content-home.k013`
  EN: Six areas, each led by a partner who still drafts.
  AR: ستة مجالات، يقود كلاً منها شريك ما زال يصوغ بنفسه.
- `proof-law-content-home.k014`
  EN: All areas of expertise
  AR: كل مجالات الخبرة
- `proof-law-content-home.k015`
  EN: How we work
  AR: كيف نعمل
- `proof-law-content-home.k016`
  EN: Say it once
  AR: قلها مرة واحدة
- `proof-law-content-home.k017`
  EN: A clause that can be read two ways is a clause that will be disputed. 
  AR: البند الذي يحتمل قراءتين بندٌ سيُتنازع عليه. 
- `proof-law-content-home.k018`
  EN: We write for one reading.
  AR: نكتب لقراءة واحدة.
- `proof-law-content-home.k019`
  EN: Date the advice
  AR: أرّخ المشورة
- `proof-law-content-home.k020`
  EN: Every memo carries the day it was correct. The law changes, 
  AR: تحمل كل مذكرة يوم صحّتها. القانون يتغير، 
- `proof-law-content-home.k021`
  EN: and so does a reader's trust in what is old.
  AR: وكذلك ثقة القارئ فيما قدُم.
- `proof-law-content-home.k022`
  EN: Two languages, one text
  AR: لغتان ونص واحد
- `proof-law-content-home.k023`
  EN: Arabic and English are drafted together, not translated afterwards. 
  AR: تُصاغ العربية والإنجليزية معاً لا ترجمةً لاحقة. 
- `proof-law-content-home.k024`
  EN: A lawyer reads both versions.
  AR: ويقرأ محامٍ كلتا النسختين.
- `proof-law-content-home.k025`
  EN: From the notes
  AR: من الملاحظات
- `proof-law-content-home.k026`
  EN: Practice note
  AR: مذكرة عملية
- `proof-law-content-home.k027`
  EN: Read the note
  AR: اقرأ المذكرة
- `proof-law-content-home.k028`
  EN: Commercial contracts
  AR: العقود التجارية
- `proof-law-content-home.k029`
  EN: Supply, distribution, agency and services.
  AR: التوريد والتوزيع والوكالة والخدمات.
- `proof-law-content-home.k030`
  EN: We draft and negotiate the agreements a business rests on, 
  AR: نصوغ ونفاوض الاتفاقيات التي تقوم عليها الأعمال، 
- `proof-law-content-home.k031`
  EN: and show plainly which clause carries the risk.
  AR: ونبيّن بوضوح أي بند يحمل المخاطر.
- `proof-law-content-home.k032`
  EN: Supply and distribution agreements
  AR: اتفاقيات التوريد والتوزيع
- `proof-law-content-home.k033`
  EN: Agency and franchise arrangements
  AR: ترتيبات الوكالة والامتياز
- `proof-law-content-home.k034`
  EN: Standard terms and their enforceability
  AR: الشروط العامة وقابليتها للتنفيذ
- `proof-law-content-home.k035`
  EN: Disputes and arbitration
  AR: النزاعات والتحكيم
- `proof-law-content-home.k036`
  EN: Courts, arbitration and settlement.
  AR: المحاكم والتحكيم والتسوية.
- `proof-law-content-home.k037`
  EN: We advise on choosing the forum before a dispute begins, 
  AR: نشير في اختيار جهة الفصل قبل أن يبدأ النزاع، 
- `proof-law-content-home.k038`
  EN: and run the case on a budget the client has seen.
  AR: وندير القضية بميزانية اطّلع عليها العميل.
- `proof-law-content-home.k039`
  EN: Pre-action advice and negotiation
  AR: المشورة والتفاوض قبل التقاضي
- `proof-law-content-home.k040`
  EN: Arbitration seated in the region
  AR: التحكيم في المنطقة
- `proof-law-content-home.k041`
  EN: Enforcement of awards and judgments
  AR: تنفيذ أحكام التحكيم والقضاء
- `proof-law-content-home.k042`
  EN: Company structure
  AR: هيكلة الشركات
- `proof-law-content-home.k043`
  EN: Formation, shareholders and governance.
  AR: التأسيس والشركاء والحوكمة.
- `proof-law-content-home.k044`
  EN: We set up the entity and then draft the agreement between its owners, 
  AR: نؤسس الكيان ثم نصوغ الاتفاق بين مالكيه، 
- `proof-law-content-home.k045`
  EN: the document that matters later.
  AR: وهو الوثيقة التي تهمّ لاحقاً.
- `proof-law-content-home.k046`
  EN: Onshore and free-zone formation
  AR: التأسيس في البر الرئيسي والمناطق الحرة
- `proof-law-content-home.k047`
  EN: Shareholders' agreements
  AR: اتفاقيات المساهمين
- `proof-law-content-home.k048`
  EN: Family business governance
  AR: حوكمة الشركات العائلية
- `proof-law-content-home.k049`
  EN: Transactions
  AR: الصفقات
- `proof-law-content-home.k050`
  EN: Acquisitions, joint ventures and investment.
  AR: الاستحواذ والمشاريع المشتركة والاستثمار.
- `proof-law-content-home.k051`
  EN: We lead the review and the drafting together, 
  AR: نقود التدقيق والصياغة معاً، 
- `proof-law-content-home.k052`
  EN: so what we find is priced into what is signed.
  AR: فيُسعَّر ما نكتشفه ضمن ما يُوقَّع.
- `proof-law-content-home.k053`
  EN: Acquisitions and disposals
  AR: الاستحواذ والتخارج
- `proof-law-content-home.k054`
  EN: Joint ventures
  AR: المشاريع المشتركة
- `proof-law-content-home.k055`
  EN: Minority investment terms
  AR: شروط استثمار الأقلية
- `proof-law-content-home.k056`
  EN: Employment
  AR: العمل
- `proof-law-content-home.k057`
  EN: Contracts, policies and exits.
  AR: العقود واللوائح وإنهاء الخدمة.
- `proof-law-content-home.k058`
  EN: We keep working documents short enough 
  AR: نُبقي وثائق العمل موجزة بما يكفي 
- `proof-law-content-home.k059`
  EN: for the people they govern to read them.
  AR: ليقرأها من تحكمهم.
- `proof-law-content-home.k060`
  EN: Employment contracts and policies
  AR: عقود العمل واللوائح
- `proof-law-content-home.k061`
  EN: Restrictive covenants
  AR: التزامات عدم المنافسة
- `proof-law-content-home.k062`
  EN: Terminations and settlements
  AR: إنهاء الخدمة والتسويات
- `proof-law-content-home.k063`
  EN: Real estate
  AR: العقارات
- `proof-law-content-home.k064`
  EN: Leases, development and finance.
  AR: الإيجار والتطوير والتمويل.
- `proof-law-content-home.k065`
  EN: We act for owners, tenants and developers in leases, 
  AR: نمثّل الملّاك والمستأجرين والمطوّرين في عقود الإيجار 
- `proof-law-content-home.k066`
  EN: off-plan sales and their financing.
  AR: والبيع على الخارطة وتمويلها.
- `proof-law-content-home.k067`
  EN: Commercial leases
  AR: عقود الإيجار التجاري
- `proof-law-content-home.k068`
  EN: Development agreements
  AR: اتفاقيات التطوير
- `proof-law-content-home.k069`
  EN: Secured lending
  AR: التمويل المضمون

### proof-law-content-redline (11 lines, waiting)

- `proof-law-content-redline.k001`
  EN: Say it once
  AR: قلها مرة واحدة
- `proof-law-content-redline.k002`
  EN: The same clause, edited.
  AR: البند نفسه، بعد التحرير.
- `proof-law-content-redline.k003`
  EN: Draft as received
  AR: المسودة كما وردت
- `proof-law-content-redline.k004`
  EN: As we would write it
  AR: كما كنا سنكتبه
- `proof-law-content-redline.k005`
  EN: An invented clause, shown to illustrate the method.
  AR: بند افتراضي يُعرض لتوضيح الأسلوب.
- `proof-law-content-redline.k006`
  EN: The Supplier shall, 
  AR: يلتزم المورّد، 
- `proof-law-content-redline.k007`
  EN: subject to the foregoing and 
  AR: مع مراعاة ما تقدّم ودون الإخلال بأي حق أو تعويض آخر يكون متاحاً للمشتري،
- `proof-law-content-redline.k008`
  EN: without prejudice to any other right or remedy available to the Buyer, 
  AR: ببذل العناية المعقولة 
- `proof-law-content-redline.k009`
  EN: for delivery of the goods on the delivery date 
  AR: لتسليم البضاعة في تاريخ التسليم 
- `proof-law-content-redline.k010`
  EN: or within a margin of that date
  AR: أو في حدود ذلك التاريخ
- `proof-law-content-redline.k011`
  EN: The supplier delivers the goods on the delivery date.
  AR: يسلّم المورّد البضاعة في تاريخ التسليم.

### proof-scroll-copy (28 lines, waiting)

- `proof-scroll-copy.k001`
  EN: Maison Oudara: a house of slow scent
  AR: ميزون عودارا: دار للعطر البطيء
- `proof-scroll-copy.k002`
  EN: Maison Oudara
  AR: ميزون عودارا
- `proof-scroll-copy.k003`
  EN: A scent that opens like a room at dusk
  AR: عطر ينفتح كغرفة عند الغروب
- `proof-scroll-copy.k004`
  EN: One perfume house, one flacon, poured by hand in small lots.
  AR: دار عطور واحدة، وقارورة واحدة، تُسكب باليد في دفعات صغيرة.
- `proof-scroll-copy.k005`
  EN: Book a private fitting
  AR: احجز تجربة خاصة
- `proof-scroll-copy.k006`
  EN: Made slowly, on purpose
  AR: نصنعه ببطء وعن قصد
- `proof-scroll-copy.k007`
  EN: We blend in the cold hours, when the air is still and the nose is
  honest. Every lot rests for forty days before it is poured, and no two lots
  are asked to smell the same.
  AR: نمزج العطر في ساعات البرد حين يسكن الهواء وتصدق الأنف. ترتاح كل دفعة
  أربعين يوما قبل سكبها، ولا نطلب من دفعتين أن تتشابها.
- `proof-scroll-copy.k008`
  EN: Three notes, one evening
  AR: ثلاث نفحات في مساء واحد
- `proof-scroll-copy.k009`
  EN: Top
  AR: الافتتاح
- `proof-scroll-copy.k010`
  EN: Bergamot and cardamom
  AR: برغموت وهيل
- `proof-scroll-copy.k011`
  EN: Bright and green. It lasts the length of a greeting.
  AR: ساطع وأخضر. يبقى بقدر تحية.
- `proof-scroll-copy.k012`
  EN: Heart
  AR: القلب
- `proof-scroll-copy.k013`
  EN: Damask rose and saffron
  AR: ورد دمشقي وزعفران
- `proof-scroll-copy.k014`
  EN: Warm and round. It stays through dinner.
  AR: دافئ ومستدير. يبقى طوال العشاء.
- `proof-scroll-copy.k015`
  EN: Base
  AR: القاعدة
- `proof-scroll-copy.k016`
  EN: Aged oud and amber
  AR: عود معتق وعنبر
- `proof-scroll-copy.k017`
  EN: Dark and calm. It is still there at the door.
  AR: داكن وهادئ. ما زال حاضرا عند الباب.
- `proof-scroll-copy.k018`
  EN: Where it is made
  AR: أين يُصنع
- `proof-scroll-copy.k019`
  EN: The cold room
  AR: الغرفة الباردة
- `proof-scroll-copy.k020`
  EN: Small lots, rested forty days before pouring.
  AR: دفعات صغيرة ترتاح أربعين يوما قبل السكب.
- `proof-scroll-copy.k021`
  EN: The pouring bench
  AR: طاولة السكب
- `proof-scroll-copy.k022`
  EN: Each flacon is filled and sealed by hand.
  AR: تُملأ كل قارورة وتُختم باليد.
- `proof-scroll-copy.k023`
  EN: Come and smell it
  AR: تعال وشمّه
- `proof-scroll-copy.k024`
  EN: Private fittings last forty minutes. We pour, you decide.
  AR: تستغرق التجربة الخاصة أربعين دقيقة. نسكب ونترك لك القرار.
- `proof-scroll-copy.k025`
  EN: Reserve a fitting
  AR: احجز تجربة
- `proof-scroll-copy.k026`
  EN: Maison Oudara is an invented house made for a design test.
  AR: ميزون عودارا دار متخيلة صُنعت لاختبار تصميم.
- `proof-scroll-copy.k027`
  EN: A glass flacon with its stopper rising and petals opening
  AR: قارورة زجاج يرتفع سدادها وتتفتح حولها بتلات
- `proof-scroll-copy.k028`
  EN: Skip to content
  AR: انتقل إلى المحتوى

### services-support-answer (5 lines, waiting)

- `services-support-answer.k001`
  EN: 1 working day
  AR: يوم عمل واحد
- `services-support-answer.k002`
  EN: 2 working days
  AR: يومَي عمل
- `services-support-answer.k003`
  EN: {s0} working days
  AR: {s0} أيام عمل
- `services-support-answer.k004`
  EN: {s0} working days
  AR: {s0} يوم عمل
- `services-support-answer.k005`
  EN: This needs a decision from MubinFlow's management; you will hear back
  within {s0}.
  AR: يحتاج هذا الأمر إلى قرار من إدارة MubinFlow، وسيصلك الرد خلال {s0}.

### services-support-decide (2 lines, waiting)

- `services-support-decide.k001`
  EN: Management has approved your request. We will carry it out and write to
  you with the details.
  AR: وافقت الإدارة على طلبك. سنقوم بتنفيذه ونراسلك بالتفاصيل.
- `services-support-decide.k002`
  EN: Management has looked at your request and cannot approve it. Everything
  agreed in your order stays as it is.
  AR: نظرت الإدارة في طلبك وتعذّرت الموافقة عليه. ويبقى كل ما اتُّفق عليه في
  طلبك كما هو.

### services-support-entry (2 lines, waiting)

- `services-support-entry.k001`
  EN: We have your message and will reply by e-mail.
  AR: استلمنا رسالتك وسنرد عليك عبر البريد الإلكتروني.
- `services-support-entry.k002`
  EN: Support entry {s0}: {s1}
  AR: طلب دعم {s0}: {s1}

### signup-invoice (17 lines, waiting)

- `signup-invoice.k001`
  EN: Tax invoice
  AR: فاتورة ضريبية
- `signup-invoice.k002`
  EN: Invoice
  AR: فاتورة
- `signup-invoice.k003`
  EN: Number
  AR: الرقم
- `signup-invoice.k004`
  EN: Date
  AR: التاريخ
- `signup-invoice.k005`
  EN: From
  AR: من
- `signup-invoice.k006`
  EN: Address
  AR: العنوان
- `signup-invoice.k007`
  EN: Contact
  AR: التواصل
- `signup-invoice.k008`
  EN: Registration number
  AR: رقم السجل
- `signup-invoice.k009`
  EN: Tax number
  AR: الرقم الضريبي
- `signup-invoice.k010`
  EN: To
  AR: إلى
- `signup-invoice.k011`
  EN: Total (AED)
  AR: الإجمالي بالدرهم
- `signup-invoice.k012`
  EN: Credit for the study fee paid (AED)
  AR: رصيد رسوم الدراسة المدفوعة بالدرهم
- `signup-invoice.k013`
  EN: Amount due (AED)
  AR: المبلغ المستحق بالدرهم
- `signup-invoice.k014`
  EN: Supplier details are placeholders.
  AR: بيانات المورّد نصوص بديلة.
- `signup-invoice.k015`
  EN: content
  AR: محتوى
- `signup-invoice.k016`
  EN: boosting
  AR: ترويج
- `signup-invoice.k017`
  EN: service
  AR: خدمة

### signup-terms-plain (11 lines, waiting)

- `signup-terms-plain.k001`
  EN: We do the work you selected and asked for in the order chat.
  AR: يُنفَّذ العمل وفق ما اخترتَه وطلبتَه في المحادثة.
- `signup-terms-plain.k002`
  EN: The chat is kept as the record of what you selected.
  AR: تُحفظ المحادثة سجلًّا لما اخترتَه وطلبتَه.
- `signup-terms-plain.k003`
  EN: It cannot be changed after you pay.
  AR: ولا يمكن تغييرها بعد الدفع.
- `signup-terms-plain.k004`
  EN: We check our delivery against it.
  AR: ونتحقق من التسليم بالرجوع إليها.
- `signup-terms-plain.k005`
  EN: The price includes one minor revision.
  AR: يشمل السعر مراجعة واحدة بسيطة.
- `signup-terms-plain.k006`
  EN: Your feedback must be clear: name the points to change.
  AR: يجب أن تكون ملاحظاتك واضحة: حدّد النقاط المطلوب تغييرها.
- `signup-terms-plain.k007`
  EN: Anything more is a paid new order.
  AR: أي طلب إضافي هو أمر تغيير مدفوع.
- `signup-terms-plain.k008`
  EN: You pay for it before the work starts.
  AR: تدفع قيمته قبل بدء العمل.
- `signup-terms-plain.k009`
  EN: Payments are not refunded.
  AR: لا تُرَدّ المبالغ المدفوعة.
- `signup-terms-plain.k010`
  EN: We give no credits.
  AR: ولا نمنح أرصدة.
- `signup-terms-plain.k011`
  EN: Where a law gives you a right, the law applies.
  AR: وحيثما يمنحك القانون حقًّا، يسري القانون.

### site-deploy-scheduler-words (5 lines, waiting)

- `site-deploy-scheduler-words.k001`
  EN: reply to our last question
  AR: الرد على سؤالنا الأخير
- `site-deploy-scheduler-words.k002`
  EN: A reminder from us: to carry on with your order we need you to {s0}. We
  will remind you once a day until you do.
  AR: تذكير منا: لنواصل العمل على طلبك نحتاج منك {s0}. سنذكّرك مرة كل يوم إلى
  أن يتم ذلك.
- `site-deploy-scheduler-words.k003`
  EN: Your order is now closed: we have not heard from you for 30 days since
  you paid. As the terms say, there is no refund. To go ahead, please place a
  new order.
  AR: تم إغلاق طلبك: لم نتلقَّ ردًّا منك منذ 30 يومًا من تاريخ الدفع. وكما تنص
  الشروط، لا يوجد استرداد للمبلغ. للمتابعة، يرجى تقديم طلب جديد.
- `site-deploy-scheduler-words.k004`
  EN: You have used both rounds of changes and we have not received your
  approval. What exactly is the issue? Please reply and tell us. A senior
  member of our team will read your answer.{s0}
  AR: لقد استخدمتَ جولتَي التعديل ولم يصلنا اعتمادك. ما المشكلة بالتحديد؟ نرجو
  أن تردّ علينا وتخبرنا بها. سيقرأ ردَّك أحد كبار العاملين في فريقنا.{s0}
- `site-deploy-scheduler-words.k901`
  EN: You can also write to us here: {s0}
  AR: ويمكنك أيضًا مراسلتنا من هنا: {s0}

### site-editor-i18n (33 lines, waiting)

- `site-editor-i18n.k001`
  EN: Live editor
  AR: المحرر المباشر
- `site-editor-i18n.k002`
  EN: Effect
  AR: التأثير
- `site-editor-i18n.k003`
  EN: Language
  AR: اللغة
- `site-editor-i18n.k004`
  EN: Edit as a page section
  AR: التحرير كقسم في الصفحة
- `site-editor-i18n.k005`
  EN: Settings
  AR: الإعدادات
- `site-editor-i18n.k006`
  EN: Live preview
  AR: معاينة مباشرة
- `site-editor-i18n.k007`
  EN: Goes into the export
  AR: يدخل في التصدير
- `site-editor-i18n.k008`
  EN: Preview only
  AR: للمعاينة فقط
- `site-editor-i18n.k009`
  EN: Copy export
  AR: نسخ التصدير
- `site-editor-i18n.k010`
  EN: Copied
  AR: تم النسخ
- `site-editor-i18n.k011`
  EN: Export
  AR: تصدير
- `site-editor-i18n.k012`
  EN: Exported code
  AR: الشيفرة المصدّرة
- `site-editor-i18n.k013`
  EN: Reset
  AR: إعادة الضبط
- `site-editor-i18n.k014`
  EN: On
  AR: مفعّل
- `site-editor-i18n.k015`
  EN: Off
  AR: معطّل
- `site-editor-i18n.k016`
  EN: Colour
  AR: اللون
- `site-editor-i18n.k017`
  EN: Scroll rate
  AR: معدل التمرير
- `site-editor-i18n.k018`
  EN: Sharpness
  AR: الحدّة
- `site-editor-i18n.k019`
  EN: Slow-device guard
  AR: حماية الأجهزة البطيئة
- `site-editor-i18n.k020`
  EN: Card pictures
  AR: صور البطاقات
- `site-editor-i18n.k021`
  EN: Headline
  AR: العنوان
- `site-editor-i18n.k022`
  EN: Lead line
  AR: السطر التمهيدي
- `site-editor-i18n.k023`
  EN: Layout
  AR: التخطيط
- `site-editor-i18n.k024`
  EN: Dark page
  AR: صفحة داكنة
- `site-editor-i18n.k025`
  EN: Pause preview
  AR: إيقاف المعاينة مؤقتًا
- `site-editor-i18n.k026`
  EN: Time (seconds)
  AR: الزمن (بالثواني)
- `site-editor-i18n.k027`
  EN: Pointer, across
  AR: المؤشر، أفقيًا
- `site-editor-i18n.k028`
  EN: Pointer, up
  AR: المؤشر، عموديًا
- `site-editor-i18n.k029`
  EN: Band
  AR: شريط
- `site-editor-i18n.k030`
  EN: Side
  AR: جانبي
- `site-editor-i18n.k031`
  EN: Full
  AR: كامل
- `site-editor-i18n.k032`
  EN: Size
  AR: الحجم
- `site-editor-i18n.k033`
  EN: This browser cannot draw the preview.
  AR: لا يستطيع هذا المتصفح رسم المعاينة.

### tools-client-questions (6 lines, waiting)

- `tools-client-questions.hold`
  EN: Some of our work waits for your answer.
  AR: يتوقف جزء من عملنا على إجابتكم.
- `tools-client-questions.reminder`
  EN: Gentle reminder, still waiting for you. 
  AR: تذكير لطيف: لا يزال هذا السؤال بانتظار ردكم. 
- `tools-client-questions.tap-options`
  EN: Tap one answer, or reply in your own words.
  AR: اختاروا إجابة بنقرة واحدة، أو اكتبوا ردكم بكلماتكم.
- `tools-client-questions.tap-free`
  EN: Reply in your own words.
  AR: اكتبوا ردكم بكلماتكم.
- `tools-client-questions.question`
  EN: Question about your order: 
  AR: سؤال عن طلبكم: 
- `tools-client-questions.why`
  EN: Why we ask: 
  AR: سبب السؤال: 

### tools-watermark (1 line, waiting)

- `tools-watermark.line`
  EN: MubinFlow · Concept preview
  AR: مبين فلو · معاينة

### ui-library-samples-ar (295 lines, waiting)

- `ui-library-samples-ar.k001`
  EN: Your brand
  AR: علامتك التجارية
- `ui-library-samples-ar.k002`
  EN: #services
  AR: الخدمات
- `ui-library-samples-ar.k003`
  EN: #pricing
  AR: الأسعار
- `ui-library-samples-ar.k004`
  EN: #work
  AR: أعمالنا
- `ui-library-samples-ar.k005`
  EN: #contact
  AR: تواصل معنا
- `ui-library-samples-ar.k006`
  EN: #contact
  AR: احجز مكالمة
- `ui-library-samples-ar.k007`
  EN: Marketing for Dubai and Abu Dhabi
  AR: تسويق لأعمالك في دبي وأبوظبي
- `ui-library-samples-ar.k008`
  EN: Customers who find you, then come back
  AR: عملاء يجدونك ثم يعودون إليك
- `ui-library-samples-ar.k009`
  EN: One team for your website, search, social media and ads, in Arabic and
  English.
  AR: فريق واحد لموقعك والبحث والتواصل الاجتماعي والإعلانات، بالعربية
  والإنجليزية.
- `ui-library-samples-ar.k010`
  EN: #contact
  AR: احجز مكالمة
- `ui-library-samples-ar.k011`
  EN: #work
  AR: شاهد أعمالنا
- `ui-library-samples-ar.k012`
  EN: Replies within one working day.
  AR: نردّ خلال يوم عمل واحد.
- `ui-library-samples-ar.k013`
  EN: Get the checklist
  AR: احصل على قائمة المراجعة
- `ui-library-samples-ar.k014`
  EN: Work email
  AR: البريد الإلكتروني للعمل
- `ui-library-samples-ar.k015`
  EN: Send me the checklist
  AR: أرسلوا لي القائمة
- `ui-library-samples-ar.k016`
  EN: Arabic and English
  AR: عربية وإنجليزية
- `ui-library-samples-ar.k017`
  EN: Every page is written for each language, not translated.
  AR: تُكتب كل صفحة لكل لغة على حدة، لا تُترجم.
- `ui-library-samples-ar.k018`
  EN: Prices in dirhams
  AR: أسعار بالدرهم
- `ui-library-samples-ar.k019`
  EN: Clear prices for a set period, with no surprise add-ons.
  AR: أسعار واضحة لمدة محددة دون إضافات مفاجئة.
- `ui-library-samples-ar.k020`
  EN: Fast on phones
  AR: سريع على الهاتف
- `ui-library-samples-ar.k021`
  EN: Pages open quickly on the networks people really use.
  AR: صفحات تفتح بسرعة على الشبكات التي يستخدمها الناس.
- `ui-library-samples-ar.k022`
  EN: Found on maps
  AR: حاضر على الخرائط
- `ui-library-samples-ar.k023`
  EN: Your listings stay correct across search and maps.
  AR: تبقى بياناتك صحيحة في البحث والخرائط.
- `ui-library-samples-ar.k024`
  EN: Chat that answers
  AR: محادثة تجيب
- `ui-library-samples-ar.k025`
  EN: Questions from your site reach you where you already work.
  AR: تصلك أسئلة الموقع حيث تعمل أصلًا.
- `ui-library-samples-ar.k026`
  EN: Reports you read
  AR: تقارير تقرؤها
- `ui-library-samples-ar.k027`
  EN: One page each month: what changed and what is next.
  AR: صفحة واحدة كل شهر: ما تغيّر وما التالي.
- `ui-library-samples-ar.k028`
  EN: A site that explains itself
  AR: موقع يشرح نفسه
- `ui-library-samples-ar.k029`
  EN: Short pages, plain words and one clear next step on every screen.
  AR: صفحات قصيرة وكلمات بسيطة وخطوة تالية واحدة واضحة في كل شاشة.
- `ui-library-samples-ar.k030`
  EN: Search that brings buyers
  AR: بحث يجلب المشترين
- `ui-library-samples-ar.k031`
  EN: We write for the questions people type, in both languages.
  AR: نكتب لما يبحث عنه الناس فعلًا، باللغتين.
- `ui-library-samples-ar.k032`
  EN: Ads with a ceiling
  AR: إعلانات بسقف ثابت
- `ui-library-samples-ar.k033`
  EN: You set the monthly limit; we never pass it.
  AR: أنت تحدد الحد الشهري ونحن لا نتجاوزه.
- `ui-library-samples-ar.k034`
  EN: Pages in Arabic and English
  AR: صفحات بالعربية والإنجليزية
- `ui-library-samples-ar.k035`
  EN: Mobile first design
  AR: تصميم يبدأ بالهاتف
- `ui-library-samples-ar.k036`
  EN: Contact form and chat link
  AR: نموذج تواصل ورابط محادثة
- `ui-library-samples-ar.k037`
  EN: Search basics set up
  AR: إعداد أساسيات البحث
- `ui-library-samples-ar.k038`
  EN: Monthly report
  AR: تقرير شهري
- `ui-library-samples-ar.k039`
  EN: Support by email
  AR: دعم عبر البريد
- `ui-library-samples-ar.k040`
  EN: Start
  AR: البداية
- `ui-library-samples-ar.k041`
  EN: For one location.
  AR: لموقع واحد.
- `ui-library-samples-ar.k042`
  EN: secondary
  AR: اختر البداية
- `ui-library-samples-ar.k043`
  EN: One-page site
  AR: موقع من صفحة واحدة
- `ui-library-samples-ar.k044`
  EN: Business listing
  AR: بيانات النشاط
- `ui-library-samples-ar.k045`
  EN: Monthly report
  AR: تقرير شهري
- `ui-library-samples-ar.k046`
  EN: Grow
  AR: النمو
- `ui-library-samples-ar.k047`
  EN: For a team that sells weekly.
  AR: لفريق يبيع كل أسبوع.
- `ui-library-samples-ar.k048`
  EN: Choose Growth
  AR: اختر النمو
- `ui-library-samples-ar.k049`
  EN: Five-page site
  AR: موقع من خمس صفحات
- `ui-library-samples-ar.k050`
  EN: Search content
  AR: محتوى للبحث
- `ui-library-samples-ar.k051`
  EN: Social posts
  AR: منشورات اجتماعية
- `ui-library-samples-ar.k052`
  EN: Monthly call
  AR: مكالمة شهرية
- `ui-library-samples-ar.k053`
  EN: Lead
  AR: الريادة
- `ui-library-samples-ar.k054`
  EN: For several branches.
  AR: لعدة فروع.
- `ui-library-samples-ar.k055`
  EN: secondary
  AR: اختر الريادة
- `ui-library-samples-ar.k056`
  EN: Everything in Grow
  AR: كل ما في النمو
- `ui-library-samples-ar.k057`
  EN: Paid ads
  AR: إعلانات مدفوعة
- `ui-library-samples-ar.k058`
  EN: Photo and video days
  AR: أيام تصوير
- `ui-library-samples-ar.k059`
  EN: Weekly check-in
  AR: متابعة أسبوعية
- `ui-library-samples-ar.k060`
  EN: What each plan includes
  AR: ما تشمله كل باقة
- `ui-library-samples-ar.k061`
  EN: Start
  AR: البداية
- `ui-library-samples-ar.k062`
  EN: Grow
  AR: النمو
- `ui-library-samples-ar.k063`
  EN: Lead
  AR: الريادة
- `ui-library-samples-ar.k064`
  EN: Website pages
  AR: صفحات الموقع
- `ui-library-samples-ar.k065`
  EN: Arabic and English
  AR: عربية وإنجليزية
- `ui-library-samples-ar.k066`
  EN: Search content
  AR: محتوى للبحث
- `ui-library-samples-ar.k067`
  EN: Paid ads
  AR: إعلانات مدفوعة
- `ui-library-samples-ar.k068`
  EN: Calls
  AR: المكالمات
- `ui-library-samples-ar.k069`
  EN: None
  AR: لا يوجد
- `ui-library-samples-ar.k070`
  EN: Monthly
  AR: شهرية
- `ui-library-samples-ar.k071`
  EN: Weekly
  AR: أسبوعية
- `ui-library-samples-ar.k072`
  EN: Starter site
  AR: موقع البداية
- `ui-library-samples-ar.k073`
  EN: Arabic writing
  AR: كتابة عربية
- `ui-library-samples-ar.k074`
  EN: Logo refresh
  AR: تحديث الشعار
- `ui-library-samples-ar.k075`
  EN: Photo day
  AR: يوم تصوير
- `ui-library-samples-ar.k076`
  EN: Enquiries doubled, and half of them now reach us in Arabic.
  AR: تضاعفت الاستفسارات، ونصفها يصلنا الآن بالعربية.
- `ui-library-samples-ar.k077`
  EN: Clinic owner
  AR: مالك عيادة
- `ui-library-samples-ar.k078`
  EN: Dental clinic, Dubai
  AR: عيادة أسنان، دبي
- `ui-library-samples-ar.k079`
  EN: The monthly page is the only report I need to read.
  AR: الصفحة الشهرية هي التقرير الوحيد الذي أحتاج إلى قراءته.
- `ui-library-samples-ar.k080`
  EN: Managing partner
  AR: شريك مدير
- `ui-library-samples-ar.k081`
  EN: Property agency, Abu Dhabi
  AR: وكالة عقارية، أبوظبي
- `ui-library-samples-ar.k082`
  EN: They answered every question before we asked it.
  AR: أجابوا عن كل سؤال قبل أن نسأله.
- `ui-library-samples-ar.k083`
  EN: Founder
  AR: مؤسس
- `ui-library-samples-ar.k084`
  EN: Coffee roaster, Sharjah
  AR: محمصة قهوة، الشارقة
- `ui-library-samples-ar.k085`
  EN: Coffee roaster
  AR: محمصة قهوة
- `ui-library-samples-ar.k086`
  EN: Dental clinic
  AR: عيادة أسنان
- `ui-library-samples-ar.k087`
  EN: Property agency
  AR: وكالة عقارية
- `ui-library-samples-ar.k088`
  EN: Fashion label
  AR: علامة أزياء
- `ui-library-samples-ar.k089`
  EN: Law office
  AR: مكتب محاماة
- `ui-library-samples-ar.k090`
  EN: Fitness studio
  AR: نادٍ رياضي
- `ui-library-samples-ar.k091`
  EN: One working day
  AR: يوم عمل واحد
- `ui-library-samples-ar.k092`
  EN: Every message gets a reply.
  AR: كل رسالة تصلها إجابة.
- `ui-library-samples-ar.k093`
  EN: Prices in AED
  AR: أسعار بالدرهم
- `ui-library-samples-ar.k094`
  EN: Monthly, with no hidden fees.
  AR: شهريًا دون رسوم خفية.
- `ui-library-samples-ar.k095`
  EN: Arabic and English
  AR: عربية وإنجليزية
- `ui-library-samples-ar.k096`
  EN: Written natively in both.
  AR: كتابة أصلية باللغتين.
- `ui-library-samples-ar.k097`
  EN: You own it all
  AR: كل شيء ملكك
- `ui-library-samples-ar.k098`
  EN: Site, accounts and content are yours.
  AR: الموقع والحسابات والمحتوى لك.
- `ui-library-samples-ar.k099`
  EN: How long does a new site take?
  AR: كم يستغرق إنشاء موقع جديد؟
- `ui-library-samples-ar.k100`
  EN: Most sites are live within three weeks of your content.
  AR: يُطلق معظم المواقع خلال ثلاثة أسابيع من تسلّم محتواك.
- `ui-library-samples-ar.k101`
  EN: Can I change plan later?
  AR: هل أستطيع تغيير الباقة لاحقًا؟
- `ui-library-samples-ar.k102`
  EN: Yes. Change or stop at the end of any month.
  AR: نعم. يمكنك التغيير أو التوقف في نهاية أي شهر.
- `ui-library-samples-ar.k103`
  EN: Do you write the Arabic text?
  AR: هل تكتبون النص العربي؟
- `ui-library-samples-ar.k104`
  EN: Yes. Writers who work in Arabic directly write it.
  AR: نعم. يكتبه كتّاب يعملون بالعربية مباشرة.
- `ui-library-samples-ar.k105`
  EN: Who owns the website?
  AR: من يملك الموقع؟
- `ui-library-samples-ar.k106`
  EN: You do, including the domain and every account.
  AR: أنت، بما في ذلك النطاق وكل الحسابات.
- `ui-library-samples-ar.k107`
  EN: How do I pay?
  AR: كيف أدفع؟
- `ui-library-samples-ar.k108`
  EN: By card or bank transfer, in dirhams.
  AR: بالبطاقة أو بالتحويل المصرفي، بالدرهم.
- `ui-library-samples-ar.k109`
  EN: Sites launched
  AR: موقعًا أُطلق
- `ui-library-samples-ar.k110`
  EN: k
  AR: ألف
- `ui-library-samples-ar.k111`
  EN: Enquiries a year
  AR: استفسار في السنة
- `ui-library-samples-ar.k112`
  EN: Clients who stay
  AR: عملاء يستمرون معنا
- `ui-library-samples-ar.k113`
  EN: h
  AR: ساعة
- `ui-library-samples-ar.k114`
  EN: Longest reply time
  AR: أطول مدة للرد
- `ui-library-samples-ar.k115`
  EN: Pages that load in under 3 seconds
  AR: صفحات تفتح في أقل من 3 ثوانٍ
- `ui-library-samples-ar.k116`
  EN: Posts published on time
  AR: منشورات في موعدها
- `ui-library-samples-ar.k117`
  EN: Enquiries answered in a day
  AR: استفسارات يُردّ عليها في يوم
- `ui-library-samples-ar.k118`
  EN: Week 1
  AR: الأسبوع 1
- `ui-library-samples-ar.k119`
  EN: Kick-off
  AR: الانطلاق
- `ui-library-samples-ar.k120`
  EN: We learn your customers and goals.
  AR: نتعرّف إلى عملائك وأهدافك.
- `ui-library-samples-ar.k121`
  EN: Week 2
  AR: الأسبوع 2
- `ui-library-samples-ar.k122`
  EN: Design
  AR: التصميم
- `ui-library-samples-ar.k123`
  EN: You see the pages in both languages.
  AR: ترى الصفحات باللغتين.
- `ui-library-samples-ar.k124`
  EN: Week 3
  AR: الأسبوع 3
- `ui-library-samples-ar.k125`
  EN: Build
  AR: البناء
- `ui-library-samples-ar.k126`
  EN: We build, test on phones and fix.
  AR: نبني ونجرّب على الهواتف ونصحّح.
- `ui-library-samples-ar.k127`
  EN: Week 4
  AR: الأسبوع 4
- `ui-library-samples-ar.k128`
  EN: Launch
  AR: الإطلاق
- `ui-library-samples-ar.k129`
  EN: Go live, with a report a month later.
  AR: نبدأ العمل، ويصلك تقرير بعد شهر.
- `ui-library-samples-ar.k130`
  EN: Listen
  AR: نصغي
- `ui-library-samples-ar.k131`
  EN: A call about your customers.
  AR: مكالمة عن عملائك.
- `ui-library-samples-ar.k132`
  EN: Plan
  AR: نخطط
- `ui-library-samples-ar.k133`
  EN: A one-page plan with prices.
  AR: خطة من صفحة واحدة بالأسعار.
- `ui-library-samples-ar.k134`
  EN: Make
  AR: ننفّذ
- `ui-library-samples-ar.k135`
  EN: Pages, posts and ads, in review.
  AR: صفحات ومنشورات وإعلانات تحت مراجعتك.
- `ui-library-samples-ar.k136`
  EN: Report
  AR: نعرض
- `ui-library-samples-ar.k137`
  EN: One page a month, in plain words.
  AR: صفحة كل شهر بكلمات بسيطة.
- `ui-library-samples-ar.k138`
  EN: Websites
  AR: المواقع
- `ui-library-samples-ar.k139`
  EN: Fast sites in Arabic and English.
  AR: مواقع سريعة بالعربية والإنجليزية.
- `ui-library-samples-ar.k140`
  EN: Search
  AR: البحث
- `ui-library-samples-ar.k141`
  EN: Be found by people near you.
  AR: ليجدك الناس القريبون منك.
- `ui-library-samples-ar.k142`
  EN: Social
  AR: التواصل الاجتماعي
- `ui-library-samples-ar.k143`
  EN: Posts that sound like you.
  AR: منشورات بصوتك أنت.
- `ui-library-samples-ar.k144`
  EN: Team member
  AR: عضو في الفريق
- `ui-library-samples-ar.k145`
  EN: Strategy
  AR: الاستراتيجية
- `ui-library-samples-ar.k146`
  EN: Plans the work around your goals.
  AR: يخطط العمل وفق أهدافك.
- `ui-library-samples-ar.k147`
  EN: Team member
  AR: عضو في الفريق
- `ui-library-samples-ar.k148`
  EN: Arabic writing
  AR: الكتابة العربية
- `ui-library-samples-ar.k149`
  EN: Written in contemporary Modern Standard Arabic.
  AR: يكتب بالعربية الفصحى المعاصرة.
- `ui-library-samples-ar.k150`
  EN: Team member
  AR: عضو في الفريق
- `ui-library-samples-ar.k151`
  EN: Design
  AR: التصميم
- `ui-library-samples-ar.k152`
  EN: Makes pages that read well on phones.
  AR: يصمم صفحات تُقرأ جيدًا على الهاتف.
- `ui-library-samples-ar.k153`
  EN: Five checks before you launch
  AR: خمس مراجعات قبل الإطلاق
- `ui-library-samples-ar.k154`
  EN: A short list to run on every new page.
  AR: قائمة قصيرة تراجع بها كل صفحة جديدة.
- `ui-library-samples-ar.k155`
  EN: 4 min read
  AR: قراءة 4 دقائق
- `ui-library-samples-ar.k156`
  EN: Writing for search in Arabic
  AR: الكتابة للبحث بالعربية
- `ui-library-samples-ar.k157`
  EN: Why direct writing beats translation.
  AR: لماذا تتفوق الكتابة المباشرة على الترجمة.
- `ui-library-samples-ar.k158`
  EN: 6 min read
  AR: قراءة 6 دقائق
- `ui-library-samples-ar.k159`
  EN: What a monthly report should say
  AR: ماذا يقول التقرير الشهري
- `ui-library-samples-ar.k160`
  EN: Three numbers and one decision.
  AR: ثلاثة أرقام وقرار واحد.
- `ui-library-samples-ar.k161`
  EN: 3 min read
  AR: قراءة 3 دقائق
- `ui-library-samples-ar.k162`
  EN: Starter site pack
  AR: حزمة موقع البداية
- `ui-library-samples-ar.k163`
  EN: Sale
  AR: تخفيض
- `ui-library-samples-ar.k164`
  EN: Was
  AR: كان
- `ui-library-samples-ar.k165`
  EN: Photo day
  AR: يوم تصوير
- `ui-library-samples-ar.k166`
  EN: Was
  AR: كان
- `ui-library-samples-ar.k167`
  EN: Search audit
  AR: مراجعة البحث
- `ui-library-samples-ar.k168`
  EN: Was
  AR: كان
- `ui-library-samples-ar.k169`
  EN: A clinic fills its week
  AR: عيادة تمتلئ مواعيدها
- `ui-library-samples-ar.k170`
  EN: More booked visits in four months.
  AR: زيارات محجوزة أكثر خلال أربعة أشهر.
- `ui-library-samples-ar.k171`
  EN: A roaster sells online
  AR: محمصة تبيع عبر الإنترنت
- `ui-library-samples-ar.k172`
  EN: 3x
  AR: 3 أضعاف
- `ui-library-samples-ar.k173`
  EN: Online orders in the first season.
  AR: طلبات إلكترونية في الموسم الأول.
- `ui-library-samples-ar.k174`
  EN: Dubai
  AR: دبي
- `ui-library-samples-ar.k175`
  EN: Business Bay, Dubai
  AR: الخليج التجاري، دبي
- `ui-library-samples-ar.k176`
  EN: Sunday to Thursday, 9:00 to 18:00
  AR: من الأحد إلى الخميس، 9:00 إلى 18:00
- `ui-library-samples-ar.k177`
  EN: Open map
  AR: افتح الخريطة
- `ui-library-samples-ar.k178`
  EN: Abu Dhabi
  AR: أبوظبي
- `ui-library-samples-ar.k179`
  EN: Al Maryah Island, Abu Dhabi
  AR: جزيرة المارية، أبوظبي
- `ui-library-samples-ar.k180`
  EN: Sunday to Thursday, 9:00 to 18:00
  AR: من الأحد إلى الخميس، 9:00 إلى 18:00
- `ui-library-samples-ar.k181`
  EN: Open map
  AR: افتح الخريطة
- `ui-library-samples-ar.k182`
  EN: Project {s0}
  AR: المشروع {s0}
- `ui-library-samples-ar.k183`
  EN: Project {s0}, completed this year.
  AR: المشروع {s0}، أُنجز هذا العام.
- `ui-library-samples-ar.k184`
  EN: Home
  AR: الرئيسية
- `ui-library-samples-ar.k185`
  EN: /services
  AR: الخدمات
- `ui-library-samples-ar.k186`
  EN: /services/websites
  AR: المواقع
- `ui-library-samples-ar.k187`
  EN: Websites
  AR: المواقع
- `ui-library-samples-ar.k188`
  EN: Fast, clear pages.
  AR: صفحات سريعة وواضحة.
- `ui-library-samples-ar.k189`
  EN: Search
  AR: البحث
- `ui-library-samples-ar.k190`
  EN: Found by people near you.
  AR: ليجدك الناس القريبون.
- `ui-library-samples-ar.k191`
  EN: Ads
  AR: الإعلانات
- `ui-library-samples-ar.k192`
  EN: A monthly limit you set.
  AR: حد شهري تحدده أنت.
- `ui-library-samples-ar.k193`
  EN: Services
  AR: الخدمات
- `ui-library-samples-ar.k194`
  EN: Websites
  AR: المواقع
- `ui-library-samples-ar.k195`
  EN: Fast pages in two languages
  AR: صفحات سريعة بلغتين
- `ui-library-samples-ar.k196`
  EN: Search
  AR: البحث
- `ui-library-samples-ar.k197`
  EN: Be found nearby
  AR: كن حاضرًا بالقرب منك
- `ui-library-samples-ar.k198`
  EN: Social
  AR: التواصل الاجتماعي
- `ui-library-samples-ar.k199`
  EN: Posts that sound like you
  AR: منشورات تشبهك
- `ui-library-samples-ar.k200`
  EN: Reports
  AR: التقارير
- `ui-library-samples-ar.k201`
  EN: One page a month
  AR: صفحة واحدة كل شهر
- `ui-library-samples-ar.k202`
  EN: Search the site
  AR: ابحث في الموقع
- `ui-library-samples-ar.k203`
  EN: Search pages and answers
  AR: ابحث في الصفحات والإجابات
- `ui-library-samples-ar.k204`
  EN: Search
  AR: بحث
- `ui-library-samples-ar.k205`
  EN: Popular searches
  AR: عمليات بحث شائعة
- `ui-library-samples-ar.k206`
  EN: #pricing
  AR: الأسعار
- `ui-library-samples-ar.k207`
  EN: #arabic
  AR: الصفحات العربية
- `ui-library-samples-ar.k208`
  EN: #reports
  AR: التقارير
- `ui-library-samples-ar.k209`
  EN: Find a page
  AR: ابحث عن صفحة
- `ui-library-samples-ar.k210`
  EN: Type to find a page
  AR: اكتب للبحث عن صفحة
- `ui-library-samples-ar.k211`
  EN: Nothing matches that.
  AR: لا شيء يطابق ذلك.
- `ui-library-samples-ar.k212`
  EN: Pages
  AR: الصفحات
- `ui-library-samples-ar.k213`
  EN: Services
  AR: الخدمات
- `ui-library-samples-ar.k214`
  EN: Pricing
  AR: الأسعار
- `ui-library-samples-ar.k215`
  EN: Contact
  AR: تواصل معنا
- `ui-library-samples-ar.k216`
  EN: Help
  AR: مساعدة
- `ui-library-samples-ar.k217`
  EN: How we price
  AR: كيف نحدد السعر
- `ui-library-samples-ar.k218`
  EN: Set periods
  AR: فترات محددة
- `ui-library-samples-ar.k219`
  EN: Book a call
  AR: احجز مكالمة
- `ui-library-samples-ar.k220`
  EN: Announcement
  AR: إعلان
- `ui-library-samples-ar.k221`
  EN: Booking now for January.
  AR: الحجز مفتوح لشهر يناير.
- `ui-library-samples-ar.k222`
  EN: #how
  AR: اعرف كيف
- `ui-library-samples-ar.k223`
  EN: Services
  AR: الخدمات
- `ui-library-samples-ar.k224`
  EN: A home page before and after
  AR: صفحة رئيسية قبل التعديل وبعده
- `ui-library-samples-ar.k225`
  EN: Before
  AR: قبل
- `ui-library-samples-ar.k226`
  EN: After
  AR: بعد
- `ui-library-samples-ar.k227`
  EN: How we price
  AR: كيف نسعّر
- `ui-library-samples-ar.k228`
  EN: How we price
  AR: كيف نسعّر
- `ui-library-samples-ar.k229`
  EN: A fixed price for a set number of days. You can stop when the period
  ends.
  AR: سعر ثابت لعدد محدد من الأيام. يمكنك التوقف عند انتهاء المدة.
- `ui-library-samples-ar.k230`
  EN: Cookies
  AR: ملفات تعريف الارتباط
- `ui-library-samples-ar.k231`
  EN: We use cookies to count visits.
  AR: نستخدم ملفات تعريف الارتباط لعدّ الزيارات.
- `ui-library-samples-ar.k232`
  EN: /cookies
  AR: اقرأ المزيد
- `ui-library-samples-ar.k233`
  EN: © 2026 Your Brand. All rights reserved.
  AR: © 2026 علامتك التجارية. جميع الحقوق محفوظة.
- `ui-library-samples-ar.k234`
  EN: Marketing for businesses in the UAE.
  AR: تسويق للأعمال في الإمارات.
- `ui-library-samples-ar.k235`
  EN: /privacy
  AR: الخصوصية
- `ui-library-samples-ar.k236`
  EN: /terms
  AR: الشروط
- `ui-library-samples-ar.k237`
  EN: Quick contact
  AR: تواصل سريع
- `ui-library-samples-ar.k238`
  EN: Ready when you are.
  AR: نحن جاهزون متى شئت.
- `ui-library-samples-ar.k239`
  EN: Tell us what you need
  AR: أخبرنا بما تحتاج
- `ui-library-samples-ar.k240`
  EN: We reply within one working day.
  AR: نردّ خلال يوم عمل واحد.
- `ui-library-samples-ar.k241`
  EN: Send message
  AR: إرسال الرسالة
- `ui-library-samples-ar.k242`
  EN: Your name
  AR: اسمك
- `ui-library-samples-ar.k243`
  EN: Email
  AR: البريد الإلكتروني
- `ui-library-samples-ar.k244`
  EN: Phone
  AR: الهاتف
- `ui-library-samples-ar.k245`
  EN: Message
  AR: الرسالة
- `ui-library-samples-ar.k246`
  EN: One useful email a month
  AR: بريد مفيد واحد كل شهر
- `ui-library-samples-ar.k247`
  EN: Email
  AR: البريد الإلكتروني
- `ui-library-samples-ar.k248`
  EN: Subscribe
  AR: اشترك
- `ui-library-samples-ar.k249`
  EN: No spam. Leave any time.
  AR: بلا رسائل مزعجة. يمكنك التوقف متى شئت.
- `ui-library-samples-ar.k250`
  EN: Ask for a quote
  AR: اطلب عرض سعر
- `ui-library-samples-ar.k251`
  EN: Request quote
  AR: اطلب العرض
- `ui-library-samples-ar.k252`
  EN: What do you need?
  AR: ماذا تحتاج؟
- `ui-library-samples-ar.k253`
  EN: Monthly budget
  AR: الميزانية الشهرية
- `ui-library-samples-ar.k254`
  EN: Anything we should know?
  AR: هل من تفاصيل نعرفها؟
- `ui-library-samples-ar.k255`
  EN: Email
  AR: البريد الإلكتروني
- `ui-library-samples-ar.k256`
  EN: Website
  AR: موقع
- `ui-library-samples-ar.k257`
  EN: Search
  AR: بحث
- `ui-library-samples-ar.k258`
  EN: Social
  AR: تواصل اجتماعي
- `ui-library-samples-ar.k259`
  EN: Ads
  AR: إعلانات
- `ui-library-samples-ar.k260`
  EN: Under AED 2,000
  AR: أقل من 2,000 درهم
- `ui-library-samples-ar.k261`
  EN: AED 2,000 to 5,000
  AR: من 2,000 إلى 5,000 درهم
- `ui-library-samples-ar.k262`
  EN: Above AED 5,000
  AR: أكثر من 5,000 درهم
- `ui-library-samples-ar.k263`
  EN: Chat with us
  AR: تحدث معنا
- `ui-library-samples-ar.k264`
  EN: Send a message and we will answer in the same chat.
  AR: أرسل رسالة وسنجيبك في المحادثة نفسها.
- `ui-library-samples-ar.k265`
  EN: Hello, I have a question.
  AR: مرحبًا، لدي سؤال.
- `ui-library-samples-ar.k266`
  EN: Open chat
  AR: افتح المحادثة
- `ui-library-samples-ar.k267`
  EN: Ready for more customers?
  AR: هل تريد عملاء أكثر؟
- `ui-library-samples-ar.k268`
  EN: Book a free call. Leave with a plan.
  AR: احجز مكالمة مجانية واخرج بخطة.
- `ui-library-samples-ar.k269`
  EN: #contact
  AR: احجز مكالمة
- `ui-library-samples-ar.k270`
  EN: #wa
  AR: تحدث عبر واتساب
- `ui-library-samples-ar.k271`
  EN: What you get
  AR: ما تحصل عليه
- `ui-library-samples-ar.k272`
  EN: Built around you
  AR: مصمم حولك
- `ui-library-samples-ar.k273`
  EN: How we work
  AR: كيف نعمل
- `ui-library-samples-ar.k274`
  EN: Included in every plan
  AR: مشمول في كل باقة
- `ui-library-samples-ar.k275`
  EN: Simple prices for a set period
  AR: أسعار بسيطة لمدة محددة
- `ui-library-samples-ar.k276`
  EN: Compare plans
  AR: قارن بين الباقات
- `ui-library-samples-ar.k277`
  EN: Build your package
  AR: ابنِ باقتك
- `ui-library-samples-ar.k278`
  EN: What clients say
  AR: ماذا يقول عملاؤنا
- `ui-library-samples-ar.k279`
  EN: A client's words
  AR: كلمات أحد العملاء
- `ui-library-samples-ar.k280`
  EN: Businesses we serve
  AR: أعمال نخدمها
- `ui-library-samples-ar.k281`
  EN: Our promises
  AR: وعودنا
- `ui-library-samples-ar.k282`
  EN: In numbers
  AR: بالأرقام
- `ui-library-samples-ar.k283`
  EN: Our standards
  AR: معاييرنا
- `ui-library-samples-ar.k284`
  EN: Your first month
  AR: شهرك الأول
- `ui-library-samples-ar.k285`
  EN: How it runs
  AR: كيف يسير العمل
- `ui-library-samples-ar.k286`
  EN: Questions, answered
  AR: أسئلة وأجوبة
- `ui-library-samples-ar.k287`
  EN: Services
  AR: الخدمات
- `ui-library-samples-ar.k288`
  EN: The team
  AR: الفريق
- `ui-library-samples-ar.k289`
  EN: From the journal
  AR: من المدونة
- `ui-library-samples-ar.k290`
  EN: Packs
  AR: الحزم
- `ui-library-samples-ar.k291`
  EN: Results
  AR: النتائج
- `ui-library-samples-ar.k292`
  EN: Visit us
  AR: زرنا
- `ui-library-samples-ar.k293`
  EN: Selected work
  AR: أعمال مختارة
- `ui-library-samples-ar.k294`
  EN: Offer countdown
  AR: العد التنازلي للعرض
- `ui-library-samples-ar.k295`
  EN: See the difference
  AR: شاهد الفرق

### ui-library-strings (37 lines, waiting)

- `ui-library-strings.k001`
  EN: Menu
  AR: القائمة
- `ui-library-strings.k002`
  EN: Close menu
  AR: إغلاق القائمة
- `ui-library-strings.k003`
  EN: Close
  AR: إغلاق
- `ui-library-strings.k004`
  EN: Previous
  AR: السابق
- `ui-library-strings.k005`
  EN: Next
  AR: التالي
- `ui-library-strings.k006`
  EN: Play
  AR: تشغيل
- `ui-library-strings.k007`
  EN: Pause
  AR: إيقاف مؤقت
- `ui-library-strings.k008`
  EN: Skip to content
  AR: انتقل إلى المحتوى
- `ui-library-strings.k009`
  EN: for one day
  AR: لمدة يوم واحد
- `ui-library-strings.k010`
  EN: for two days
  AR: لمدة يومين
- `ui-library-strings.k011`
  EN: for {s0} days
  AR: لمدة {s0} أيام
- `ui-library-strings.k012`
  EN: for {s0} days
  AR: لمدة {s0} يومًا
- `ui-library-strings.k013`
  EN: Most chosen
  AR: الأكثر اختيارًا
- `ui-library-strings.k014`
  EN: required
  AR: مطلوب
- `ui-library-strings.k015`
  EN: Thank you. We received it.
  AR: شكرًا لك. استلمنا طلبك.
- `ui-library-strings.k016`
  EN: Dismiss
  AR: تجاهل
- `ui-library-strings.k017`
  EN: Breadcrumb
  AR: مسار التصفح
- `ui-library-strings.k018`
  EN: Pages
  AR: الصفحات
- `ui-library-strings.k019`
  EN: Page
  AR: صفحة
- `ui-library-strings.k020`
  EN: Slide
  AR: شريحة
- `ui-library-strings.k021`
  EN: of
  AR: من
- `ui-library-strings.k022`
  EN: View larger
  AR: عرض أكبر
- `ui-library-strings.k023`
  EN: Compare before and after
  AR: قارن بين قبل وبعد
- `ui-library-strings.k024`
  EN: Accept
  AR: موافق
- `ui-library-strings.k025`
  EN: Decline
  AR: رفض
- `ui-library-strings.k026`
  EN: days
  AR: أيام
- `ui-library-strings.k027`
  EN: hours
  AR: ساعات
- `ui-library-strings.k028`
  EN: minutes
  AR: دقائق
- `ui-library-strings.k029`
  EN: seconds
  AR: ثوانٍ
- `ui-library-strings.k030`
  EN: Offer ends in
  AR: ينتهي العرض بعد
- `ui-library-strings.k031`
  EN: Language
  AR: اللغة
- `ui-library-strings.k032`
  EN: Included
  AR: مشمول
- `ui-library-strings.k033`
  EN: Not included
  AR: غير مشمول
- `ui-library-strings.k034`
  EN: Step
  AR: الخطوة
- `ui-library-strings.k035`
  EN: Total
  AR: المجموع
- `ui-library-strings.k036`
  EN: Before
  AR: قبل
- `ui-library-strings.k037`
  EN: After
  AR: بعد

### worker-service-logo-watch (5 lines, waiting)

- `worker-service-logo-watch.k001`
  EN: answer our questions about your business
  AR: الإجابة عن أسئلتنا حول نشاطك
- `worker-service-logo-watch.k002`
  EN: confirm your brief
  AR: تأكيد ملخص طلبك
- `worker-service-logo-watch.k003`
  EN: complete your payment
  AR: إتمام الدفع
- `worker-service-logo-watch.k004`
  EN: pick your logo
  AR: اختيار شعارك
- `worker-service-logo-watch.k005`
  EN: approve your logo kit or tell us what to change
  AR: اعتماد حقيبة شعارك أو إخبارنا بما نغيّره

### worker-service-schedule-order-texts (12 lines, waiting)

- `worker-service-schedule-order-texts.k001`
  EN: To start, link your own accounts with one tap each: {s0}. We only ask
  for the right to post.
  AR: للبدء، اربطوا حساباتكم الخاصة بنقرة واحدة لكل حساب: {s0}. نطلب فقط
  صلاحية النشر.
- `worker-service-schedule-order-texts.k002`
  EN: Your scheduling service starts once the payment is made. Nothing is
  posted before then.
  AR: تبدأ خدمة الجدولة بعد إتمام الدفع. لن يُنشر شيء قبل ذلك.
- `worker-service-schedule-order-texts.k003`
  EN: Your posting calendar is ready: {s0} posts, the first on {s1}. Each one
  goes out only after you approve it.
  AR: جدول النشر جاهز: {s0} منشورات، أولها بتاريخ {s1}. لا يُنشر أي منها إلا
  بعد موافقتكم.
- `worker-service-schedule-order-texts.k004`
  EN: The post "{s0}" waits for you. If we hear nothing by {s1} it goes out as
  approved. Sign in to approve it or ask for a change.
  AR: المنشور "{s0}" بانتظاركم. إن لم نسمع منكم قبل {s1} سيُنشر كما هو. ادخلوا
  للموافقة أو لطلب تعديل.
- `worker-service-schedule-order-texts.k005`
  EN: The post "{s0}" is scheduled for {s1} (Gulf time) on your own account.
  AR: المنشور "{s0}" مجدول في {s1} (بتوقيت الخليج) على حسابكم.
- `worker-service-schedule-order-texts.k006`
  EN: The post "{s0}" was not sent: {s1}. We are fixing it.
  AR: لم يُرسل المنشور "{s0}": {s1}. نعمل على إصلاحه.
- `worker-service-schedule-order-texts.k007`
  EN: We suggest boosting one post for {s0} days at AED {s1} a day, from your
  own ad account. Nothing is spent until you approve it.
  AR: نقترح الترويج لمنشور واحد لمدة {s0} أيام بمبلغ {s1} درهماً يومياً من
  حسابكم الإعلاني. لن يُصرف شيء قبل موافقتكم.
- `worker-service-schedule-order-texts.k008`
  EN: Your campaign has used AED {s0} of the AED {s1} you approved. It stops
  at the full amount.
  AR: استهلكت حملتكم {s0} درهماً من أصل {s1} درهماً وافقتم عليها. ستتوقف عند
  المبلغ كاملاً.
- `worker-service-schedule-order-texts.k009`
  EN: Your campaign reached the AED {s0} you approved and was paused.
  AR: بلغت حملتكم {s0} درهماً التي وافقتم عليها وتم إيقافها.
- `worker-service-schedule-order-texts.k010`
  EN: there is no earlier period to compare with
  AR: لا توجد فترة سابقة للمقارنة
- `worker-service-schedule-order-texts.k011`
  EN: reach changed by {s0} per cent against the period before we started
  AR: تغيّر الوصول بنسبة {s0} بالمئة مقارنة بالفترة التي سبقت بدايتنا
- `worker-service-schedule-order-texts.k012`
  EN: Your report for {s0} to {s1}: {s2} posts, reach {s3}, {s4} engagements;
  {s5}.
  AR: تقريركم عن الفترة من {s0} إلى {s1}: {s2} منشورات، الوصول {s3}، {s4}
  تفاعلاً؛ {s5}.

## A2. Data files read through marketingGatePairs

Run: `node tools/arabic-gate.mjs run data:<name>`; the group is
`data-<name>` in gated.json. The Arabic stays in the file.

### data-service-chats (8 lines, waiting)

Source: `org/service-chats.json`

- `data-service-chats:services[0].name`
  EN: Website
  AR: الموقع الإلكتروني
- `data-service-chats:services[1].name`
  EN: Logo and identity (business cards, email signatures, stamps)
  AR: الشعار والهوية البصرية (بطاقات الأعمال وتواقيع البريد والأختام)
- `data-service-chats:services[2].name`
  EN: Social media content creation
  AR: إنشاء محتوى وسائل التواصل الاجتماعي
- `data-service-chats:services[3].name`
  EN: SEO, GEO and related services
  AR: تحسين محركات البحث (SEO) و(GEO) والخدمات ذات الصلة
- `data-service-chats:services[4].name`
  EN: Social media scheduling and campaign management
  AR: جدولة المحتوى وإدارة الحملات على وسائل التواصل الاجتماعي
- `data-service-chats:services[5].name`
  EN: UGC
  AR: محتوى صنّاع المحتوى (UGC)
- `data-service-chats:services[6].name`
  EN: Photography
  AR: التصوير الفوتوغرافي
- `data-service-chats:services[7].name`
  EN: Videography
  AR: التصوير بالفيديو

### data-social-client-lines (40 lines, waiting)

Source: `org/social-client-lines.json`

- `data-social-client-lines:lines.intake`
  EN: Tell us about your business and what you want to post. Your brief is
  read back to you before anything is made.
  AR: أخبرنا عن نشاطك التجاري وما تريد نشره. نعرض عليك ملخص طلبك قبل البدء بأي
  عمل.
- `data-social-client-lines:lines.payment`
  EN: Your brief is confirmed. Pay for your content package to start: your
  first posts are ready minutes after payment.
  AR: تم تأكيد طلبك. ادفع ثمن باقة المحتوى لنبدأ: تصلك أولى منشوراتك بعد دقائق
  من الدفع.
- `data-social-client-lines:lines.making`
  EN: Payment received. We are writing and designing your first {count} posts
  now, in English and Arabic.
  AR: وصلنا الدفع. نكتب ونصمم الآن أولى منشوراتك وعددها {count}، بالإنجليزية
  والعربية.
- `data-social-client-lines:lines.preview`
  EN: Your post for {day} on {platform} is ready. Sign in to approve it or
  tell us what to change. Posts with no answer in {hours} hours are approved
  for you.
  AR: منشورك ليوم {day} على {platform} جاهز. سجّل الدخول لاعتماده أو لإخبارنا
  بما تريد تغييره. المنشور الذي لا يصلنا ردٌّ عليه خلال {hours} ساعة نعتمده
  نيابةً عنك.
- `data-social-client-lines:lines.reminder`
  EN: A reminder: your post for {day} on {platform} is waiting for you. With
  no answer it is approved for you in {left} hours.
  AR: تذكير: منشورك ليوم {day} على {platform} بانتظارك. إن لم يصلنا ردّ
  فسنعتمده نيابةً عنك بعد {left} ساعة.
- `data-social-client-lines:lines.silence`
  EN: You did not answer in {hours} hours, so your post for {day} on
  {platform} was approved as agreed.
  AR: لم يصلنا ردّ خلال {hours} ساعة، فاعتمدنا منشورك ليوم {day} على
  {platform} كما هو متفق عليه.
- `data-social-client-lines:lines.revising`
  EN: Thank you. We are changing your post for {day} on {platform} as you
  asked. This is your one free change for it.
  AR: شكرًا لك. نعدّل الآن منشورك ليوم {day} على {platform} كما طلبت. هذا
  تعديلك المجاني الوحيد عليه.
- `data-social-client-lines:lines.revised`
  EN: Your changed post for {day} on {platform} is ready. Sign in to approve
  it. With no answer it is approved for you in {hours} hours.
  AR: منشورك المعدَّل ليوم {day} على {platform} جاهز. سجّل الدخول لاعتماده. إن
  لم يصلنا ردّ فسنعتمده نيابةً عنك بعد {hours} ساعة.
- `data-social-client-lines:lines.revision-used`
  EN: This post has had its one free change. We would be glad to make you a
  new post instead.
  AR: استُخدم التعديل المجاني الوحيد على هذا المنشور. يسعدنا أن نصنع لك
  منشورًا جديدًا بدلاً منه.
- `data-social-client-lines:lines.delivery`
  EN: All your posts are approved. Download your content package from your
  order page. It holds every post, its pictures, a schedule and a short guide
  on using them. We make your content; we do not post it.
  AR: اعتُمدت جميع منشوراتك. حمّل باقة المحتوى من صفحة طلبك. تضم كل منشور
  وصوره وجدولًا ودليلًا قصيرًا لاستخدامها. نحن نصنع المحتوى ولا ننشره.
- `data-social-client-lines:lines.done`
  EN: Your content order is complete. Thank you.
  AR: اكتمل طلب المحتوى الخاص بك. شكرًا لك.
- `data-social-client-lines:lines.hold`
  EN: We are polishing your post for {day} on {platform} before you see it. It
  will reach you shortly.
  AR: نصقل منشورك ليوم {day} على {platform} قبل أن تراه. سيصلك قريبًا.
- `data-social-client-lines:guide.title`
  EN: How to use your content package
  AR: كيف تستخدم باقة المحتوى
- `data-social-client-lines:guide.inside`
  EN: What is inside
  AR: محتويات الباقة
- `data-social-client-lines:guide.folders`
  EN: One folder for each post, named by its day and network. Each holds the
  caption in English (caption-en.txt) and in Arabic (caption-ar.txt), and the
  pictures.
  AR: مجلد لكل منشور باسم يومه وشبكته. يضم كل مجلد النص بالإنجليزية
  (caption-en.txt) وبالعربية (caption-ar.txt) والصور.
- `data-social-client-lines:guide.schedule`
  EN: schedule.csv: every post with its day, network, folder and both
  captions, to load into any scheduling tool you use.
  AR: schedule.csv: كل منشور مع يومه وشبكته ومجلده والنصّين، لتحميله في أي
  أداة جدولة تستخدمها.
- `data-social-client-lines:guide.steps_title`
  EN: To use a post
  AR: لاستخدام منشور
- `data-social-client-lines:guide.step1`
  EN: 1. Open the post's folder and copy the caption in the language you want
  to post.
  AR: 1. افتح مجلد المنشور وانسخ النص باللغة التي تريد النشر بها.
- `data-social-client-lines:guide.step2`
  EN: 2. Upload the pictures from the same folder in the order of their names.
  AR: 2. ارفع الصور من المجلد نفسه بحسب ترتيب أسمائها.
- `data-social-client-lines:guide.step3`
  EN: 3. Post it on its day, or schedule it in your tool for that day.
  AR: 3. انشر المنشور في يومه، أو جدوله في أداتك لذلك اليوم.
- `data-social-client-lines:guide.own`
  EN: We make your content; we do not post it. Every post is yours to use as
  you wish.
  AR: نحن نصنع المحتوى ولا ننشره. كل منشور ملك لك تستخدمه كما تشاء.
- `data-social-client-lines:guide.changes`
  EN: Want another post? Ask for it in your messages: we will make it for you.
  AR: تريد منشورًا آخر؟ اطلبه من صفحة الرسائل وسنصنعه لك.
- `data-social-client-lines:guide.standin`
  EN: Files whose name ends in -standin hold a labelled stand-in, not a
  finished picture; ask us to make it again.
  AR: الملفات التي ينتهي اسمها بـ standin- صورة مؤقتة معلَّمة لا صورة نهائية؛
  اطلب منا صنعها من جديد.
- `data-social-client-lines:ui.title`
  EN: Your post for {day}
  AR: منشورك ليوم {day}
- `data-social-client-lines:ui.captionEn`
  EN: Caption in English
  AR: النص بالإنجليزية
- `data-social-client-lines:ui.captionAr`
  EN: Caption in Arabic
  AR: النص بالعربية
- `data-social-client-lines:ui.approve`
  EN: Approve this post
  AR: اعتمد هذا المنشور
- `data-social-client-lines:ui.change`
  EN: Ask for a change
  AR: اطلب تغييرًا
- `data-social-client-lines:ui.hint`
  EN: Tell us what to change. Each post has one free change.
  AR: أخبرنا بما تريد تغييره. لكل منشور تعديل مجاني واحد.
- `data-social-client-lines:ui.send`
  EN: Send the change
  AR: أرسل التعديل
- `data-social-client-lines:ui.standIn`
  EN: This picture is a placeholder; the final one is made for you.
  AR: هذه الصورة مؤقتة؛ تُصنع لك الصورة النهائية.
- `data-social-client-lines:ui.waiting`
  EN: Waiting for you
  AR: بانتظارك
- `data-social-client-lines:ui.approved`
  EN: Approved
  AR: معتمد
- `data-social-client-lines:ui.revising`
  EN: Being changed
  AR: قيد التعديل
- `data-social-client-lines:ui.held`
  EN: Being polished
  AR: قيد الصقل
- `data-social-client-lines:ui.open`
  EN: Open the post
  AR: افتح المنشور
- `data-social-client-lines:ui.done`
  EN: Thank you. We have it.
  AR: شكرًا لك. وصلنا ردّك.
- `data-social-client-lines:ui.noPicture`
  EN: Picture
  AR: الصورة
- `data-social-client-lines:labels.piece`
  EN: Your post
  AR: منشورك
- `data-social-client-lines:labels.notice`
  EN: Your order
  AR: طلبك

### data-intake-conversion (25 lines, waiting)

Source: `org/intake/conversion.json`

- `data-intake-conversion:name`
  EN: Conversion
  AR: تحسين التحويل
- `data-intake-conversion:stages[0].title`
  EN: Business and goal
  AR: النشاط والهدف
- `data-intake-conversion:stages[0].questions[0]`
  EN: What is your name, and what is the best number or email to reach you on?
  AR: ما اسمك، وما أفضل رقم أو بريد إلكتروني للتواصل معك؟
- `data-intake-conversion:stages[0].questions[1]`
  EN: In one plain sentence, what do you sell and who is your ideal buyer?
  AR: في جملة واحدة واضحة، ماذا تبيع ومن هو المشتري المثالي لديك؟
- `data-intake-conversion:stages[0].questions[2]`
  EN: What counts as a conversion for you (a call, a form, a booking, a sale),
  and how many do you get per month today?
  AR: ما الذي يُعدّ تحويلًا لديك (مكالمة، نموذج، حجز، عملية بيع)، وكم عدد ما
  تحصل عليه شهريًا اليوم؟
- `data-intake-conversion:stages[0].questions[3]`
  EN: Why do your best customers choose you over your top two competitors?
  Name them if you can.
  AR: لماذا يختارك أفضل عملائك بدلًا من أقوى منافسَين لك؟ اذكرهما إن أمكن.
- `data-intake-conversion:stages[1].title`
  EN: Taste and references
  AR: الذوق والمراجع
- `data-intake-conversion:stages[1].questions[0]`
  EN: Share two or three pages you love, even outside your industry, and tell
  me in a few words what you like about each. No sites in mind? Say: show me
  three directions.
  AR: شاركنا صفحتين أو ثلاثًا تعجبك، حتى من خارج مجالك، وأخبرنا بكلمات قليلة
  ما يعجبك في كل منها. ولا شيء في بالك؟ قل: اعرض عليّ ثلاثة اتجاهات.
- `data-intake-conversion:stages[1].questions[1]`
  EN: How should the improved pages feel?
  AR: كيف تريد أن تبدو الصفحات بعد التحسين؟
- `data-intake-conversion:stages[1].questions[2]`
  EN: Do you already have reviews, case studies, photos, a logo and page copy
  we can use, or must they be written or made?
  AR: هل لديك تقييمات ودراسات حالة وصور وشعار ونصوص صفحات يمكننا استخدامها، أم
  يجب كتابتها أو إنشاؤها؟
- `data-intake-conversion:stages[2].title`
  EN: Scope
  AR: النطاق
- `data-intake-conversion:stages[2].questions[0]`
  EN: Which pages or flows should we improve first (addresses)?
  AR: ما الصفحات أو المسارات التي نحسّنها أولًا (العناوين)؟
- `data-intake-conversion:stages[2].questions[1]`
  EN: Roughly how many visitors, enquiries and sales do you have per month?
  Say I will check if unsure.
  AR: كم تقريبًا عدد الزوّار والاستفسارات والمبيعات شهريًا؟ اكتب سأتحقق إن لم
  تكن متأكدًا.
- `data-intake-conversion:stages[2].questions[2]`
  EN: Which language should the work be in: English, Arabic or both? Arabic is
  written in Modern Standard Arabic.
  AR: بأي لغة يكون العمل: الإنجليزية أم العربية أم كلتاهما؟ تُكتب العربية
  بالفصحى المعاصرة.
- `data-intake-conversion:stages[2].questions[3]`
  EN: Here is the exact list of what we will deliver. Please read it, then
  press Approve or say yes.
  AR: هذه هي القائمة الدقيقة لما سنسلّمه. يُرجى قراءتها ثم الضغط على «موافقة»
  أو كتابة: نعم.
- `data-intake-conversion:stages[3].title`
  EN: Technical and launch
  AR: الجوانب التقنية والإطلاق
- `data-intake-conversion:stages[3].questions[0]`
  EN: Which analytics, form, chat or heatmap tools are on your pages, and who
  has access?
  AR: ما أدوات التحليلات والنماذج والدردشة وخرائط الحرارة الموجودة في صفحاتك،
  ومن لديه صلاحية الوصول؟
- `data-intake-conversion:stages[3].questions[1]`
  EN: Who can change the pages, and how fast?
  AR: من يستطيع تعديل الصفحات، وبأي سرعة؟
- `data-intake-conversion:stages[3].questions[2]`
  EN: Where does your traffic come from (ads, search, social, word of mouth)?
  AR: من أين يأتي زوّارك (إعلانات، محركات البحث، التواصل الاجتماعي، التوصية
  الشفهية)؟
- `data-intake-conversion:stages[3].questions[3]`
  EN: By what date do you want the first changes live?
  AR: في أي تاريخ تريد أن تُنشر أولى التغييرات؟
- `data-intake-conversion:stages[4].title`
  EN: Local details
  AR: التفاصيل المحلية
- `data-intake-conversion:stages[4].questions[0]`
  EN: Does your sector need a licence, permit or approval number shown on your
  pages (for example a trade licence or a sector permit)? We only show what
  you give us and never claim compliance.
  AR: هل يحتاج قطاعك إلى عرض رقم رخصة أو تصريح أو موافقة على صفحاتك (مثل
  الرخصة التجارية أو تصريح قطاعي)؟ نعرض فقط ما تزوّدنا به ولا ندّعي الامتثال.
- `data-intake-conversion:guardrails.directions[0]`
  EN: Trust and proof first: reviews, numbers and guarantees up top.
  AR: الثقة والإثباتات أولًا: التقييمات والأرقام والضمانات في الأعلى.
- `data-intake-conversion:guardrails.directions[1]`
  EN: Short path to one action: fewer fields, one clear button.
  AR: مسار قصير نحو إجراء واحد: حقول أقل وزر واضح.
- `data-intake-conversion:guardrails.directions[2]`
  EN: Detailed and reassuring: answers every doubt before the ask.
  AR: مفصّلة وتبعث الطمأنينة: تجيب عن كل شك قبل الطلب.

### data-intake-email-and-messaging (25 lines, waiting)

Source: `org/intake/email-and-messaging.json`

- `data-intake-email-and-messaging:name`
  EN: Email and messaging
  AR: البريد والرسائل
- `data-intake-email-and-messaging:stages[0].title`
  EN: Business and goal
  AR: النشاط والهدف
- `data-intake-email-and-messaging:stages[0].questions[0]`
  EN: What is your name, and what is the best number or email to reach you on?
  AR: ما اسمك، وما أفضل رقم أو بريد إلكتروني للتواصل معك؟
- `data-intake-email-and-messaging:stages[0].questions[1]`
  EN: In one plain sentence, what do you sell and who is your ideal buyer?
  AR: في جملة واحدة واضحة، ماذا تبيع ومن هو المشتري المثالي لديك؟
- `data-intake-email-and-messaging:stages[0].questions[2]`
  EN: What should email and messages do for you: repeat sales, reminders, lead
  follow-up or renewals?
  AR: ما الذي تريد من البريد والرسائل أن يحققه لك: مبيعات متكررة، تذكيرات،
  متابعة العملاء المحتملين أم تجديدات؟
- `data-intake-email-and-messaging:stages[0].questions[3]`
  EN: Why do your best customers choose you over your top two competitors?
  Name them if you can.
  AR: لماذا يختارك أفضل عملائك بدلًا من أقوى منافسَين لك؟ اذكرهما إن أمكن.
- `data-intake-email-and-messaging:stages[1].title`
  EN: Taste and references
  AR: الذوق والمراجع
- `data-intake-email-and-messaging:stages[1].questions[0]`
  EN: Share two or three emails or messages you love, even from outside your
  industry, and tell me in a few words what you like about each. No sites in
  mind? Say: show me three directions.
  AR: شاركنا رسالتين أو ثلاثًا بريدية أو نصية تعجبك، حتى من خارج مجالك،
  وأخبرنا بكلمات قليلة ما يعجبك في كل منها. ولا شيء في بالك؟ قل: اعرض عليّ
  ثلاثة اتجاهات.
- `data-intake-email-and-messaging:stages[1].questions[1]`
  EN: How should your messages sound to a customer?
  AR: كيف تريد أن تبدو رسائلك للعميل؟
- `data-intake-email-and-messaging:stages[1].questions[2]`
  EN: Do you already have a logo, brand colours, email templates and message
  copy, or are we creating them from scratch?
  AR: هل لديك شعار وألوان وقوالب بريدية ونصوص رسائل، أم سننشئها من الصفر؟
- `data-intake-email-and-messaging:stages[2].title`
  EN: Scope
  AR: النطاق
- `data-intake-email-and-messaging:stages[2].questions[0]`
  EN: Which channels do you want: email, WhatsApp, SMS?
  AR: ما القنوات التي تريدها: البريد الإلكتروني، واتساب، الرسائل النصية؟
- `data-intake-email-and-messaging:stages[2].questions[1]`
  EN: How many contacts do you have, where did they come from, and did they
  agree to hear from you? We record what you tell us.
  AR: كم عدد جهات الاتصال لديك، ومن أين جاءت، وهل وافقوا على تلقي رسائلك؟
  نسجّل ما تخبرنا به.
- `data-intake-email-and-messaging:stages[2].questions[2]`
  EN: Which automatic messages do you need first: welcome, abandoned cart,
  booking reminders, renewals?
  AR: ما الرسائل الآلية التي تحتاجها أولًا: الترحيب، السلة المتروكة، تذكير
  الحجز، التجديد؟
- `data-intake-email-and-messaging:stages[2].questions[3]`
  EN: Which language should the work be in: English, Arabic or both? Arabic is
  written in Modern Standard Arabic.
  AR: بأي لغة يكون العمل: الإنجليزية أم العربية أم كلتاهما؟ تُكتب العربية
  بالفصحى المعاصرة.
- `data-intake-email-and-messaging:stages[2].questions[4]`
  EN: Here is the exact list of what we will deliver. Please read it, then
  press Approve or say yes.
  AR: هذه هي القائمة الدقيقة لما سنسلّمه. يُرجى قراءتها ثم الضغط على «موافقة»
  أو كتابة: نعم.
- `data-intake-email-and-messaging:stages[3].title`
  EN: Technical and launch
  AR: الجوانب التقنية والإطلاق
- `data-intake-email-and-messaging:stages[3].questions[0]`
  EN: Which email, CRM or messaging platform do you use today, and who holds
  the login?
  AR: ما منصة البريد أو إدارة العملاء أو الرسائل التي تستخدمها اليوم، ومن
  يحتفظ ببيانات الدخول؟
- `data-intake-email-and-messaging:stages[3].questions[1]`
  EN: Which email address and domain will messages be sent from, and who can
  change its settings?
  AR: من أي عنوان بريد ونطاق سترسَل الرسائل، ومن يستطيع تعديل إعداداته؟
- `data-intake-email-and-messaging:stages[3].questions[2]`
  EN: By what date should the first message go out?
  AR: في أي تاريخ يجب أن تُرسل أولى الرسائل؟
- `data-intake-email-and-messaging:stages[4].title`
  EN: Local details
  AR: التفاصيل المحلية
- `data-intake-email-and-messaging:stages[4].questions[0]`
  EN: Does your sector need a licence, permit or approval number shown on your
  messages (for example a trade licence or a sector permit)? We only show what
  you give us and never claim compliance.
  AR: هل يحتاج قطاعك إلى عرض رقم رخصة أو تصريح أو موافقة على رسائلك (مثل
  الرخصة التجارية أو تصريح قطاعي)؟ نعرض فقط ما تزوّدنا به ولا ندّعي الامتثال.
- `data-intake-email-and-messaging:guardrails.directions[0]`
  EN: Short and personal: a few lines, a name, one clear step.
  AR: قصيرة وشخصية: أسطر قليلة واسم وخطوة واحدة واضحة.
- `data-intake-email-and-messaging:guardrails.directions[1]`
  EN: Polished newsletter: designed, with a story and one offer.
  AR: نشرة أنيقة: تصميم مدروس وقصة وعرض واحد.
- `data-intake-email-and-messaging:guardrails.directions[2]`
  EN: Offer and reminder led: timely, plain and useful.
  AR: تقودها العروض والتذكيرات: في وقتها وبسيطة ومفيدة.

### data-intake-logo-identity (25 lines, waiting)

Source: `org/intake/logo-identity.json`

- `data-intake-logo-identity:name`
  EN: Logo and identity
  AR: الشعار والهوية
- `data-intake-logo-identity:stages[0].title`
  EN: Business and goal
  AR: النشاط والهدف
- `data-intake-logo-identity:stages[0].questions[0]`
  EN: Who is the one person who approves the logo, and what is their name and
  best contact?
  AR: من الشخص الوحيد الذي يعتمد الشعار، وما اسمه وأفضل وسيلة للتواصل معه؟
- `data-intake-logo-identity:stages[0].questions[1]`
  EN: In one plain sentence, what do you sell and who is your ideal buyer?
  AR: في جملة واحدة واضحة، ماذا تبيع ومن هو المشتري المثالي لديك؟
- `data-intake-logo-identity:stages[0].questions[2]`
  EN: What must the mark do for the business: win trust, look premium, stand
  out on a sign or work small on a phone?
  AR: ما الذي يجب أن يحققه الشعار للنشاط: كسب الثقة، إظهار الرقي، التميّز على
  اللافتة أم الوضوح على شاشة الهاتف؟
- `data-intake-logo-identity:stages[0].questions[3]`
  EN: Why do your best customers choose you over your top two competitors?
  Name them if you can.
  AR: لماذا يختارك أفضل عملائك بدلًا من أقوى منافسَين لك؟ اذكرهما إن أمكن.
- `data-intake-logo-identity:stages[1].title`
  EN: Taste and references
  AR: الذوق والمراجع
- `data-intake-logo-identity:stages[1].questions[0]`
  EN: Share two or three logos or brands you love, even outside your industry,
  and tell me in a few words what you like about each. No sites in mind? Say:
  show me three directions.
  AR: شاركنا شعارين أو ثلاثة أو علامات تجارية تعجبك، حتى من خارج مجالك،
  وأخبرنا بكلمات قليلة ما يعجبك في كل منها. ولا شيء في بالك؟ قل: اعرض عليّ
  ثلاثة اتجاهات.
- `data-intake-logo-identity:stages[1].questions[1]`
  EN: If your brand walked into a room, how would it feel?
  AR: لو دخلت علامتك التجارية إلى غرفة، فما الانطباع الذي ستتركه؟
- `data-intake-logo-identity:stages[1].questions[2]`
  EN: Do you have an old mark, brand colours, a tagline or photos of your sign
  or cards, or are we starting from scratch?
  AR: هل لديك شعار قديم أو ألوان للعلامة أو عبارة ترويجية أو صور للافتة أو
  البطاقات، أم سنبدأ من الصفر؟
- `data-intake-logo-identity:stages[2].title`
  EN: Scope
  AR: النطاق
- `data-intake-logo-identity:stages[2].questions[0]`
  EN: Write your business name in English and in Arabic exactly as you want it
  to appear.
  AR: اكتب اسم نشاطك بالإنجليزية وبالعربية تمامًا كما تريده أن يظهر.
- `data-intake-logo-identity:stages[2].questions[1]`
  EN: Where will the logo appear: sign, cards, vehicle, stamp, app icon,
  social avatar, invoices?
  AR: أين سيظهر الشعار: لافتة، بطاقات، مركبة، ختم، أيقونة تطبيق، صورة حساب
  اجتماعي، فواتير؟
- `data-intake-logo-identity:stages[2].questions[2]`
  EN: Is there anything we must avoid: colours, symbols or styles you dislike?
  AR: هل هناك ما يجب أن نتجنبه: ألوان أو رموز أو أساليب لا تحبها؟
- `data-intake-logo-identity:stages[2].questions[3]`
  EN: Which language should the work be in: English, Arabic or both? Arabic is
  written in Modern Standard Arabic.
  AR: بأي لغة يكون العمل: الإنجليزية أم العربية أم كلتاهما؟ تُكتب العربية
  بالفصحى المعاصرة.
- `data-intake-logo-identity:stages[2].questions[4]`
  EN: Here is the exact list of what we will deliver. Please read it, then
  press Approve or say yes.
  AR: هذه هي القائمة الدقيقة لما سنسلّمه. يُرجى قراءتها ثم الضغط على «موافقة»
  أو كتابة: نعم.
- `data-intake-logo-identity:stages[3].title`
  EN: Technical and launch
  AR: الجوانب التقنية والإطلاق
- `data-intake-logo-identity:stages[3].questions[0]`
  EN: Does anyone besides the approver need to see the routes, and how fast do
  you answer?
  AR: هل يحتاج أحد غير المعتمِد إلى الاطلاع على المقترحات، وما سرعة ردّك؟
- `data-intake-logo-identity:stages[3].questions[1]`
  EN: Which file types do you need at the end (print, screen, signage, stamp)?
  AR: ما أنواع الملفات التي تحتاجها في النهاية (طباعة، شاشة، لافتات، ختم)؟
- `data-intake-logo-identity:stages[3].questions[2]`
  EN: By what date do you need the final logo?
  AR: في أي تاريخ تحتاج إلى الشعار النهائي؟
- `data-intake-logo-identity:stages[4].title`
  EN: Local details
  AR: التفاصيل المحلية
- `data-intake-logo-identity:stages[4].questions[0]`
  EN: Does the name on your trade licence match the name you gave, and have
  you checked it can be registered as a mark? We do not give legal advice and
  never claim a mark is registrable.
  AR: هل يطابق الاسم في رخصتك التجارية الاسم الذي ذكرته، وهل تحققت من إمكانية
  تسجيله علامة تجارية؟ لا نقدّم استشارة قانونية ولا ندّعي أن العلامة قابلة
  للتسجيل.
- `data-intake-logo-identity:guardrails.directions[0]`
  EN: Refined wordmark: the name drawn with care, English and Arabic.
  AR: علامة نصية راقية: الاسم مرسوم بعناية بالإنجليزية والعربية.
- `data-intake-logo-identity:guardrails.directions[1]`
  EN: Symbol-led mark: a simple shape that works very small.
  AR: علامة يقودها الرمز: شكل بسيط يعمل بوضوح حتى بحجم صغير.
- `data-intake-logo-identity:guardrails.directions[2]`
  EN: Arabic calligraphic: a hand-drawn Arabic letter style, paired with
  Latin.
  AR: خط عربي فني: أسلوب حروف عربية مرسومة يُقرن بالحروف اللاتينية.

### data-intake-organic-social (26 lines, waiting)

Source: `org/intake/organic-social.json`

- `data-intake-organic-social:name`
  EN: Organic social
  AR: التواصل الاجتماعي العضوي
- `data-intake-organic-social:stages[0].title`
  EN: Business and goal
  AR: النشاط والهدف
- `data-intake-organic-social:stages[0].questions[0]`
  EN: What is your name, and what is the best number or email to reach you on?
  AR: ما اسمك، وما أفضل رقم أو بريد إلكتروني للتواصل معك؟
- `data-intake-organic-social:stages[0].questions[1]`
  EN: In one plain sentence, what do you sell and who is your ideal buyer?
  AR: في جملة واحدة واضحة، ماذا تبيع ومن هو المشتري المثالي لديك؟
- `data-intake-organic-social:stages[0].questions[2]`
  EN: What should your social media do for the business first: enquiries,
  bookings, sales, awareness or trust?
  AR: ما الذي تريد من حساباتك على التواصل الاجتماعي أن تحققه أولًا للنشاط:
  استفسارات، حجوزات، مبيعات، وعيًا بالعلامة أم ثقة؟
- `data-intake-organic-social:stages[0].questions[3]`
  EN: Who do you want to reach, in which emirates, and on which platforms do
  they spend time?
  AR: من الذي تريد الوصول إليه، وفي أي إمارات، وعلى أي منصات يقضي وقته؟
- `data-intake-organic-social:stages[0].questions[4]`
  EN: Why do your best customers choose you over your top two competitors?
  Name them if you can.
  AR: لماذا يختارك أفضل عملائك بدلًا من أقوى منافسَين لك؟ اذكرهما إن أمكن.
- `data-intake-organic-social:stages[1].title`
  EN: Taste and references
  AR: الذوق والمراجع
- `data-intake-organic-social:stages[1].questions[0]`
  EN: Share two or three social accounts you love, even outside your industry,
  and tell me in a few words what you like about each. No sites in mind? Say:
  show me three directions.
  AR: شاركنا حسابين أو ثلاثة على التواصل الاجتماعي تعجبك، حتى من خارج مجالك،
  وأخبرنا بكلمات قليلة ما يعجبك في كل منها. ولا شيء في بالك؟ قل: اعرض عليّ
  ثلاثة اتجاهات.
- `data-intake-organic-social:stages[1].questions[1]`
  EN: If your feed were a person, how would it come across?
  AR: لو كان حسابك شخصًا، فكيف سيبدو للناس؟
- `data-intake-organic-social:stages[1].questions[2]`
  EN: Do you already have a logo, brand colours, photos or videos and written
  captions we can use, or are we creating them from scratch?
  AR: هل لديك شعار وألوان وصور أو مقاطع فيديو ونصوص منشورات يمكننا استخدامها،
  أم سننشئها من الصفر؟
- `data-intake-organic-social:stages[2].title`
  EN: Scope
  AR: النطاق
- `data-intake-organic-social:stages[2].questions[0]`
  EN: Which platforms do you use or want (Instagram, TikTok, LinkedIn,
  Facebook, YouTube, Snapchat), and what are your handles?
  AR: ما المنصات التي تستخدمها أو تريدها (إنستغرام، تيك توك، لينكدإن، فيسبوك،
  يوتيوب، سناب شات)، وما أسماء حساباتك؟
- `data-intake-organic-social:stages[2].questions[1]`
  EN: How many posts a week do you want, and in which formats: photos,
  carousels, reels, stories, live?
  AR: كم عدد المنشورات التي تريدها أسبوعيًا، وبأي صيغ: صور، منشورات متعددة
  الصور، ريلز، قصص، بث مباشر؟
- `data-intake-organic-social:stages[2].questions[2]`
  EN: Which language should the work be in: English, Arabic or both? Arabic is
  written in Modern Standard Arabic.
  AR: بأي لغة يكون العمل: الإنجليزية أم العربية أم كلتاهما؟ تُكتب العربية
  بالفصحى المعاصرة.
- `data-intake-organic-social:stages[2].questions[3]`
  EN: Who answers comments and direct messages, and during which hours?
  AR: من يردّ على التعليقات والرسائل المباشرة، وفي أي ساعات؟
- `data-intake-organic-social:stages[2].questions[4]`
  EN: Here is the exact list of what we will deliver. Please read it, then
  press Approve or say yes.
  AR: هذه هي القائمة الدقيقة لما سنسلّمه. يُرجى قراءتها ثم الضغط على «موافقة»
  أو كتابة: نعم.
- `data-intake-organic-social:stages[3].title`
  EN: Technical and launch
  AR: الجوانب التقنية والإطلاق
- `data-intake-organic-social:stages[3].questions[0]`
  EN: Who holds the admin login of each account, and can they add us as a
  partner?
  AR: من يحتفظ بصلاحية الإدارة لكل حساب، وهل يمكنه إضافتنا شريكًا؟
- `data-intake-organic-social:stages[3].questions[1]`
  EN: Who approves posts before they go live, and how fast can they answer?
  AR: من يعتمد المنشورات قبل نشرها، وما سرعة ردّه؟
- `data-intake-organic-social:stages[3].questions[2]`
  EN: By what date should the first posts go live?
  AR: في أي تاريخ يجب أن تُنشر أولى المنشورات؟
- `data-intake-organic-social:stages[4].title`
  EN: Local details
  AR: التفاصيل المحلية
- `data-intake-organic-social:stages[4].questions[0]`
  EN: Does your sector need a licence, permit or approval number shown on your
  posts (for example a trade licence or a sector permit)? We only show what
  you give us and never claim compliance.
  AR: هل يحتاج قطاعك إلى عرض رقم رخصة أو تصريح أو موافقة على منشوراتك (مثل
  الرخصة التجارية أو تصريح قطاعي)؟ نعرض فقط ما تزوّدنا به ولا ندّعي الامتثال.
- `data-intake-organic-social:guardrails.directions[0]`
  EN: Polished premium feed: a calm grid, strong photography, few words.
  AR: حساب أنيق وراقٍ: شبكة هادئة وتصوير قوي وكلمات قليلة.
- `data-intake-organic-social:guardrails.directions[1]`
  EN: Playful short-video first: reels, trends and fast cuts.
  AR: فيديو قصير مرح أولًا: ريلز واتجاهات ومقاطع سريعة.
- `data-intake-organic-social:guardrails.directions[2]`
  EN: Warm community: people, behind the scenes and replies.
  AR: مجتمع دافئ: وجوه الناس وكواليس العمل والردود.

### data-intake-paid-search (25 lines, waiting)

Source: `org/intake/paid-search.json`

- `data-intake-paid-search:name`
  EN: Paid search
  AR: الإعلانات على محركات البحث
- `data-intake-paid-search:stages[0].title`
  EN: Business and goal
  AR: النشاط والهدف
- `data-intake-paid-search:stages[0].questions[0]`
  EN: What is your name, and what is the best number or email to reach you on?
  AR: ما اسمك، وما أفضل رقم أو بريد إلكتروني للتواصل معك؟
- `data-intake-paid-search:stages[0].questions[1]`
  EN: In one plain sentence, what do you sell and who is your ideal buyer?
  AR: في جملة واحدة واضحة، ماذا تبيع ومن هو المشتري المثالي لديك؟
- `data-intake-paid-search:stages[0].questions[2]`
  EN: What should a click on your ad become: a call, a form, a WhatsApp
  message or a sale, and what is one worth in AED?
  AR: ماذا يجب أن تصبح النقرة على إعلانك: مكالمة، نموذجًا، رسالة واتساب أم
  عملية بيع، وكم تساوي بالدرهم؟
- `data-intake-paid-search:stages[0].questions[3]`
  EN: Why do your best customers choose you over your top two competitors?
  Name them if you can.
  AR: لماذا يختارك أفضل عملائك بدلًا من أقوى منافسَين لك؟ اذكرهما إن أمكن.
- `data-intake-paid-search:stages[1].title`
  EN: Taste and references
  AR: الذوق والمراجع
- `data-intake-paid-search:stages[1].questions[0]`
  EN: Name two or three ads or sites in search results you admire, even
  outside your industry, and tell me in a few words what you like about each.
  No sites in mind? Say: show me three directions.
  AR: اذكر إعلانين أو ثلاثة أو مواقع في نتائج البحث تعجبك، حتى من خارج مجالك،
  وأخبرنا بكلمات قليلة ما يعجبك في كل منها. ولا شيء في بالك؟ قل: اعرض عليّ
  ثلاثة اتجاهات.
- `data-intake-paid-search:stages[1].questions[1]`
  EN: How should your ad copy sound?
  AR: كيف تريد أن يبدو نص إعلانك؟
- `data-intake-paid-search:stages[1].questions[2]`
  EN: Do you already have ad copy, a logo, and a landing page that is ready,
  or must we write and build them?
  AR: هل لديك نص إعلاني وشعار وصفحة هبوط جاهزة، أم يجب أن نكتبها ونبنيها؟
- `data-intake-paid-search:stages[2].title`
  EN: Scope
  AR: النطاق
- `data-intake-paid-search:stages[2].questions[0]`
  EN: Which products or services should we advertise first, and which should
  we never advertise?
  AR: ما المنتجات أو الخدمات التي نعلن عنها أولًا، وما التي لا نعلن عنها
  أبدًا؟
- `data-intake-paid-search:stages[2].questions[1]`
  EN: Which campaign types do you want: search, shopping, performance max,
  video? Say I don't know to let us advise.
  AR: ما أنواع الحملات التي تريدها: بحث، تسوّق، أقصى أداء، فيديو؟ اكتب لا أعرف
  لنقترح عليك.
- `data-intake-paid-search:stages[2].questions[2]`
  EN: What is your monthly ad budget in AED?
  AR: كم ميزانيتك الإعلانية الشهرية بالدرهم؟
- `data-intake-paid-search:stages[2].questions[3]`
  EN: Which emirates or areas should the ads cover, and in which languages do
  your buyers search?
  AR: ما الإمارات أو المناطق التي يجب أن تغطيها الإعلانات، وبأي لغات يبحث
  مشتروك؟
- `data-intake-paid-search:stages[2].questions[4]`
  EN: Here is the exact list of what we will deliver. Please read it, then
  press Approve or say yes.
  AR: هذه هي القائمة الدقيقة لما سنسلّمه. يُرجى قراءتها ثم الضغط على «موافقة»
  أو كتابة: نعم.
- `data-intake-paid-search:stages[3].title`
  EN: Technical and launch
  AR: الجوانب التقنية والإطلاق
- `data-intake-paid-search:stages[3].questions[0]`
  EN: Which page should the ads send people to, and who can edit it?
  AR: إلى أي صفحة يجب أن تقود الإعلانات الناس، ومن يستطيع تعديلها؟
- `data-intake-paid-search:stages[3].questions[1]`
  EN: Do you have a Google Ads account, analytics and call or form tracking,
  and who owns them?
  AR: هل لديك حساب إعلانات غوغل وتحليلات وتتبع للمكالمات أو النماذج، ومن
  يملكها؟
- `data-intake-paid-search:stages[3].questions[2]`
  EN: By what date should the first ads run?
  AR: في أي تاريخ يجب أن تظهر أولى الإعلانات؟
- `data-intake-paid-search:stages[4].title`
  EN: Local details
  AR: التفاصيل المحلية
- `data-intake-paid-search:stages[4].questions[0]`
  EN: Does your sector need a licence, permit or approval number shown on your
  ads (for example a trade licence or a sector permit)? We only show what you
  give us and never claim compliance.
  AR: هل يحتاج قطاعك إلى عرض رقم رخصة أو تصريح أو موافقة على إعلاناتك (مثل
  الرخصة التجارية أو تصريح قطاعي)؟ نعرض فقط ما تزوّدنا به ولا ندّعي الامتثال.
- `data-intake-paid-search:guardrails.directions[0]`
  EN: Offer-first copy: the deal and the action in the first line.
  AR: نص يبدأ بالعرض: الصفقة والإجراء في السطر الأول.
- `data-intake-paid-search:guardrails.directions[1]`
  EN: Trust and proof copy: years, reviews and clear guarantees.
  AR: نص الثقة والإثبات: سنوات الخبرة والتقييمات وضمانات واضحة.
- `data-intake-paid-search:guardrails.directions[2]`
  EN: Local convenience copy: near you, open now, quick to book.
  AR: نص الراحة المحلية: قريب منك ومفتوح الآن وحجز سريع.

### data-intake-paid-social (25 lines, waiting)

Source: `org/intake/paid-social.json`

- `data-intake-paid-social:name`
  EN: Paid social
  AR: الإعلانات على المنصات الاجتماعية
- `data-intake-paid-social:stages[0].title`
  EN: Business and goal
  AR: النشاط والهدف
- `data-intake-paid-social:stages[0].questions[0]`
  EN: What is your name, and what is the best number or email to reach you on?
  AR: ما اسمك، وما أفضل رقم أو بريد إلكتروني للتواصل معك؟
- `data-intake-paid-social:stages[0].questions[1]`
  EN: In one plain sentence, what do you sell and who is your ideal buyer?
  AR: في جملة واحدة واضحة، ماذا تبيع ومن هو المشتري المثالي لديك؟
- `data-intake-paid-social:stages[0].questions[2]`
  EN: What should a social ad make people do: message you, fill a form, buy or
  visit, and what is one result worth in AED?
  AR: ما الذي يجب أن يدفع الإعلان الاجتماعي الناس إلى فعله: مراسلتك، تعبئة
  نموذج، الشراء أم الزيارة، وكم تساوي كل نتيجة بالدرهم؟
- `data-intake-paid-social:stages[0].questions[3]`
  EN: Why do your best customers choose you over your top two competitors?
  Name them if you can.
  AR: لماذا يختارك أفضل عملائك بدلًا من أقوى منافسَين لك؟ اذكرهما إن أمكن.
- `data-intake-paid-social:stages[1].title`
  EN: Taste and references
  AR: الذوق والمراجع
- `data-intake-paid-social:stages[1].questions[0]`
  EN: Share two or three social ads you love, even outside your industry, and
  tell me in a few words what you like about each. No sites in mind? Say: show
  me three directions.
  AR: شاركنا إعلانين أو ثلاثة على المنصات الاجتماعية تعجبك، حتى من خارج مجالك،
  وأخبرنا بكلمات قليلة ما يعجبك في كل منها. ولا شيء في بالك؟ قل: اعرض عليّ
  ثلاثة اتجاهات.
- `data-intake-paid-social:stages[1].questions[1]`
  EN: How should your ads feel in the feed?
  AR: كيف تريد أن تبدو إعلاناتك في الخلاصة؟
- `data-intake-paid-social:stages[1].questions[2]`
  EN: Do you already have a logo, brand colours, product photos or videos and
  ad copy, or are we creating them from scratch?
  AR: هل لديك شعار وألوان وصور أو مقاطع للمنتجات ونصوص إعلانية، أم سننشئها من
  الصفر؟
- `data-intake-paid-social:stages[2].title`
  EN: Scope
  AR: النطاق
- `data-intake-paid-social:stages[2].questions[0]`
  EN: Which platforms should run ads: Instagram, Facebook, TikTok, Snapchat,
  LinkedIn?
  AR: على أي المنصات تريد الإعلانات: إنستغرام، فيسبوك، تيك توك، سناب شات،
  لينكدإن؟
- `data-intake-paid-social:stages[2].questions[1]`
  EN: What is your monthly ad budget in AED?
  AR: كم ميزانيتك الإعلانية الشهرية بالدرهم؟
- `data-intake-paid-social:stages[2].questions[2]`
  EN: Where are your buyers (which emirates), what languages do they use, and
  who should we leave out?
  AR: أين يوجد مشتروك (في أي إمارات)، وما اللغات التي يستخدمونها، ومن الذين
  ينبغي استبعادهم؟
- `data-intake-paid-social:stages[2].questions[3]`
  EN: Which language should the work be in: English, Arabic or both? Arabic is
  written in Modern Standard Arabic.
  AR: بأي لغة يكون العمل: الإنجليزية أم العربية أم كلتاهما؟ تُكتب العربية
  بالفصحى المعاصرة.
- `data-intake-paid-social:stages[2].questions[4]`
  EN: Here is the exact list of what we will deliver. Please read it, then
  press Approve or say yes.
  AR: هذه هي القائمة الدقيقة لما سنسلّمه. يُرجى قراءتها ثم الضغط على «موافقة»
  أو كتابة: نعم.
- `data-intake-paid-social:stages[3].title`
  EN: Technical and launch
  AR: الجوانب التقنية والإطلاق
- `data-intake-paid-social:stages[3].questions[0]`
  EN: Where do the ads send people: a page, a form, WhatsApp or a shop, and is
  tracking installed there?
  AR: إلى أين تقود الإعلانات الناس: صفحة، نموذج، واتساب أم متجر، وهل التتبع
  مثبّت هناك؟
- `data-intake-paid-social:stages[3].questions[1]`
  EN: Who owns your business manager and ad account, and who holds the payment
  card?
  AR: من يملك حساب مدير الأعمال والحساب الإعلاني، ومن يحتفظ ببطاقة الدفع؟
- `data-intake-paid-social:stages[3].questions[2]`
  EN: By what date should the first ads run?
  AR: في أي تاريخ يجب أن تظهر أولى الإعلانات؟
- `data-intake-paid-social:stages[4].title`
  EN: Local details
  AR: التفاصيل المحلية
- `data-intake-paid-social:stages[4].questions[0]`
  EN: Does your sector need a licence, permit or approval number shown on your
  ads (for example a trade licence or a sector permit)? We only show what you
  give us and never claim compliance.
  AR: هل يحتاج قطاعك إلى عرض رقم رخصة أو تصريح أو موافقة على إعلاناتك (مثل
  الرخصة التجارية أو تصريح قطاعي)؟ نعرض فقط ما تزوّدنا به ولا ندّعي الامتثال.
- `data-intake-paid-social:guardrails.directions[0]`
  EN: Offer-led creative: the price or deal first, a clear button.
  AR: إعلانات تقودها العروض: السعر أو الصفقة أولًا وزر واضح.
- `data-intake-paid-social:guardrails.directions[1]`
  EN: Story-led video: short, human stories before the offer.
  AR: فيديو تقوده القصة: حكايات قصيرة إنسانية قبل العرض.
- `data-intake-paid-social:guardrails.directions[2]`
  EN: Clean product first: the product, plain background, few words.
  AR: المنتج أولًا بنظافة: المنتج وخلفية بسيطة وكلمات قليلة.

### data-intake-paid (25 lines, waiting)

Source: `org/intake/paid.json`

- `data-intake-paid:name`
  EN: Paid media
  AR: الإعلانات المدفوعة
- `data-intake-paid:stages[0].title`
  EN: Business and goal
  AR: النشاط والهدف
- `data-intake-paid:stages[0].questions[0]`
  EN: What is your name, and what is the best number or email to reach you on?
  AR: ما اسمك، وما أفضل رقم أو بريد إلكتروني للتواصل معك؟
- `data-intake-paid:stages[0].questions[1]`
  EN: In one plain sentence, what do you sell and who is your ideal buyer?
  AR: في جملة واحدة واضحة، ماذا تبيع ومن هو المشتري المثالي لديك؟
- `data-intake-paid:stages[0].questions[2]`
  EN: What result must paid media deliver: leads, sales, bookings or
  awareness, and what is one worth to you in AED?
  AR: ما النتيجة التي يجب أن يحققها الإعلان المدفوع: عملاء محتملون، مبيعات،
  حجوزات أم وعي بالعلامة، وكم تساوي كل نتيجة بالدرهم؟
- `data-intake-paid:stages[0].questions[3]`
  EN: Why do your best customers choose you over your top two competitors?
  Name them if you can.
  AR: لماذا يختارك أفضل عملائك بدلًا من أقوى منافسَين لك؟ اذكرهما إن أمكن.
- `data-intake-paid:stages[1].title`
  EN: Taste and references
  AR: الذوق والمراجع
- `data-intake-paid:stages[1].questions[0]`
  EN: Share two or three ads or campaigns you love, even outside your
  industry, and tell me in a few words what you like about each. No sites in
  mind? Say: show me three directions.
  AR: شاركنا إعلانين أو ثلاثة تعجبك، حتى من خارج مجالك، وأخبرنا بكلمات قليلة
  ما يعجبك في كل منها. ولا شيء في بالك؟ قل: اعرض عليّ ثلاثة اتجاهات.
- `data-intake-paid:stages[1].questions[1]`
  EN: How should your ads feel to the people who see them?
  AR: كيف تريد أن تبدو إعلاناتك لمن يشاهدها؟
- `data-intake-paid:stages[1].questions[2]`
  EN: Do you already have a logo, brand colours, product photos or videos and
  ad copy, or are we creating them from scratch?
  AR: هل لديك شعار وألوان وصور أو مقاطع للمنتجات ونصوص إعلانية، أم سننشئها من
  الصفر؟
- `data-intake-paid:stages[2].title`
  EN: Scope
  AR: النطاق
- `data-intake-paid:stages[2].questions[0]`
  EN: Which channels do you want considered: search, social, video, display,
  outdoor?
  AR: ما القنوات التي تريد دراستها: البحث، التواصل الاجتماعي، الفيديو،
  الإعلانات المصوّرة، الإعلانات الخارجية؟
- `data-intake-paid:stages[2].questions[1]`
  EN: What is your monthly media budget in AED, and is it fixed or can it move
  with results?
  AR: كم ميزانيتك الشهرية للإعلانات بالدرهم، وهل هي ثابتة أم تتغير بحسب
  النتائج؟
- `data-intake-paid:stages[2].questions[2]`
  EN: Where are your buyers (which emirates), what languages do they use, and
  who should we leave out?
  AR: أين يوجد مشتروك (في أي إمارات)، وما اللغات التي يستخدمونها، ومن الذين
  ينبغي استبعادهم؟
- `data-intake-paid:stages[2].questions[3]`
  EN: Which language should the work be in: English, Arabic or both? Arabic is
  written in Modern Standard Arabic.
  AR: بأي لغة يكون العمل: الإنجليزية أم العربية أم كلتاهما؟ تُكتب العربية
  بالفصحى المعاصرة.
- `data-intake-paid:stages[2].questions[4]`
  EN: Here is the exact list of what we will deliver. Please read it, then
  press Approve or say yes.
  AR: هذه هي القائمة الدقيقة لما سنسلّمه. يُرجى قراءتها ثم الضغط على «موافقة»
  أو كتابة: نعم.
- `data-intake-paid:stages[3].title`
  EN: Technical and launch
  AR: الجوانب التقنية والإطلاق
- `data-intake-paid:stages[3].questions[0]`
  EN: Where should a result be counted: a form, calls, WhatsApp or a checkout,
  and is tracking already installed?
  AR: أين يُحتسب النجاح: نموذج، مكالمات، واتساب أم صفحة دفع، وهل التتبع مثبّت
  بالفعل؟
- `data-intake-paid:stages[3].questions[1]`
  EN: Who owns your ad accounts and the payment card, and can they add us as a
  partner?
  AR: من يملك حساباتك الإعلانية وبطاقة الدفع، وهل يمكنه إضافتنا شريكًا؟
- `data-intake-paid:stages[3].questions[2]`
  EN: By what date should the first ads run?
  AR: في أي تاريخ يجب أن تظهر أولى الإعلانات؟
- `data-intake-paid:stages[4].title`
  EN: Local details
  AR: التفاصيل المحلية
- `data-intake-paid:stages[4].questions[0]`
  EN: Does your sector need a licence, permit or approval number shown on your
  ads (for example a trade licence or a sector permit)? We only show what you
  give us and never claim compliance.
  AR: هل يحتاج قطاعك إلى عرض رقم رخصة أو تصريح أو موافقة على إعلاناتك (مثل
  الرخصة التجارية أو تصريح قطاعي)؟ نعرض فقط ما تزوّدنا به ولا ندّعي الامتثال.
- `data-intake-paid:guardrails.directions[0]`
  EN: Search-led: catch people already looking, then widen.
  AR: يقوده البحث: نصل إلى من يبحث بالفعل ثم نوسّع.
- `data-intake-paid:guardrails.directions[1]`
  EN: Social-led: create demand with strong visuals and video.
  AR: تقوده المنصات الاجتماعية: نصنع الطلب بصور وفيديو قويين.
- `data-intake-paid:guardrails.directions[2]`
  EN: Balanced mix: search and social share the budget.
  AR: مزيج متوازن: يتقاسم البحث والتواصل الاجتماعي الميزانية.

### data-intake-search-keywords (24 lines, waiting)

Source: `org/intake/search-keywords.json`

- `data-intake-search-keywords:name`
  EN: Search keywords
  AR: الكلمات المفتاحية للبحث
- `data-intake-search-keywords:stages[0].title`
  EN: Business and goal
  AR: النشاط والهدف
- `data-intake-search-keywords:stages[0].questions[0]`
  EN: What is your name, and what is the best number or email to reach you on?
  AR: ما اسمك، وما أفضل رقم أو بريد إلكتروني للتواصل معك؟
- `data-intake-search-keywords:stages[0].questions[1]`
  EN: In one plain sentence, what do you sell and who is your ideal buyer?
  AR: في جملة واحدة واضحة، ماذا تبيع ومن هو المشتري المثالي لديك؟
- `data-intake-search-keywords:stages[0].questions[2]`
  EN: What should people searching for you do next: call, book, buy or read,
  and which searches matter most?
  AR: ماذا يجب أن يفعل من يبحث عنك بعد ذلك: الاتصال، الحجز، الشراء أم القراءة،
  وما أهم عمليات البحث لديك؟
- `data-intake-search-keywords:stages[0].questions[3]`
  EN: Why do your best customers choose you over your top two competitors?
  Name them if you can.
  AR: لماذا يختارك أفضل عملائك بدلًا من أقوى منافسَين لك؟ اذكرهما إن أمكن.
- `data-intake-search-keywords:stages[1].title`
  EN: Taste and references
  AR: الذوق والمراجع
- `data-intake-search-keywords:stages[1].questions[0]`
  EN: Name two or three sites that show up well in search for your field, or
  that you admire, and tell me what you like about each. No sites in mind?
  Say: show me three directions.
  AR: اذكر موقعين أو ثلاثة تظهر جيدًا في البحث في مجالك أو تعجبك، وأخبرنا
  بكلمات قليلة ما يعجبك في كل منها. ولا شيء في بالك؟ قل: اعرض عليّ ثلاثة
  اتجاهات.
- `data-intake-search-keywords:stages[1].questions[1]`
  EN: Which kind of search should we go after first?
  AR: أي نوع من عمليات البحث نبدأ به أولًا؟
- `data-intake-search-keywords:stages[1].questions[2]`
  EN: Do you already have a keyword list, service pages and a logo to use, or
  are we starting from scratch?
  AR: هل لديك قائمة كلمات مفتاحية وصفحات خدمات وشعار للاستخدام، أم سنبدأ من
  الصفر؟
- `data-intake-search-keywords:stages[2].title`
  EN: Scope
  AR: النطاق
- `data-intake-search-keywords:stages[2].questions[0]`
  EN: List your main products or services, and any terms or brands we must
  never target.
  AR: اذكر منتجاتك أو خدماتك الرئيسية، وأي مصطلحات أو علامات تجارية يجب ألا
  نستهدفها أبدًا.
- `data-intake-search-keywords:stages[2].questions[1]`
  EN: Which emirates or areas matter, and do you serve one place or several?
  AR: ما الإمارات أو المناطق المهمة، وهل تخدم مكانًا واحدًا أم عدة أماكن؟
- `data-intake-search-keywords:stages[2].questions[2]`
  EN: Which language should the work be in: English, Arabic or both? Arabic is
  written in Modern Standard Arabic.
  AR: بأي لغة يكون العمل: الإنجليزية أم العربية أم كلتاهما؟ تُكتب العربية
  بالفصحى المعاصرة.
- `data-intake-search-keywords:stages[2].questions[3]`
  EN: Here is the exact list of what we will deliver. Please read it, then
  press Approve or say yes.
  AR: هذه هي القائمة الدقيقة لما سنسلّمه. يُرجى قراءتها ثم الضغط على «موافقة»
  أو كتابة: نعم.
- `data-intake-search-keywords:stages[3].title`
  EN: Technical and launch
  AR: الجوانب التقنية والإطلاق
- `data-intake-search-keywords:stages[3].questions[0]`
  EN: What is your website address, and do you have Search Console and
  analytics set up?
  AR: ما عنوان موقعك، وهل لديك أداة سيرش كونسول والتحليلات مفعّلة؟
- `data-intake-search-keywords:stages[3].questions[1]`
  EN: Which tools or reports do you already use for keywords?
  AR: ما الأدوات أو التقارير التي تستخدمها حاليًا للكلمات المفتاحية؟
- `data-intake-search-keywords:stages[3].questions[2]`
  EN: By what date do you need the keyword map?
  AR: في أي تاريخ تحتاج إلى خريطة الكلمات المفتاحية؟
- `data-intake-search-keywords:stages[4].title`
  EN: Local details
  AR: التفاصيل المحلية
- `data-intake-search-keywords:stages[4].questions[0]`
  EN: Do your buyers spell your name or services in several ways in Arabic or
  English? List the ones you know.
  AR: هل يكتب مشتروك اسمك أو خدماتك بأكثر من صيغة بالعربية أو الإنجليزية؟ اذكر
  ما تعرفه منها.
- `data-intake-search-keywords:guardrails.directions[0]`
  EN: Buyer-intent first: searches that end in a call or a sale.
  AR: نية الشراء أولًا: عمليات بحث تنتهي بمكالمة أو بيع.
- `data-intake-search-keywords:guardrails.directions[1]`
  EN: Questions and topics: what people ask before they choose.
  AR: الأسئلة والموضوعات: ما يسأل عنه الناس قبل أن يختاروا.
- `data-intake-search-keywords:guardrails.directions[2]`
  EN: Near-me and local: area names, opening hours, maps.
  AR: القريب والمحلي: أسماء المناطق وساعات العمل والخرائط.

### data-intake-search-optimisation (25 lines, waiting)

Source: `org/intake/search-optimisation.json`

- `data-intake-search-optimisation:name`
  EN: SEO, GEO, AEO, AIO and SXO
  AR: SEO وGEO وAEO وAIO وSXO
- `data-intake-search-optimisation:stages[0].title`
  EN: Business and goal
  AR: النشاط والهدف
- `data-intake-search-optimisation:stages[0].questions[0]`
  EN: What is your name, and what is the best number or email to reach you on?
  AR: ما اسمك، وما أفضل رقم أو بريد إلكتروني للتواصل معك؟
- `data-intake-search-optimisation:stages[0].questions[1]`
  EN: In one plain sentence, what do you sell and who is your ideal buyer?
  AR: في جملة واحدة واضحة، ماذا تبيع ومن هو المشتري المثالي لديك؟
- `data-intake-search-optimisation:stages[0].questions[2]`
  EN: What should better search and AI-answer visibility bring you: calls,
  bookings, sales or trust, and how many per month today?
  AR: ما الذي تريد أن يحققه تحسين الظهور في البحث وفي إجابات الذكاء الاصطناعي:
  مكالمات، حجوزات، مبيعات أم ثقة، وكم عددها شهريًا اليوم؟
- `data-intake-search-optimisation:stages[0].questions[3]`
  EN: Why do your best customers choose you over your top two competitors?
  Name them if you can.
  AR: لماذا يختارك أفضل عملائك بدلًا من أقوى منافسَين لك؟ اذكرهما إن أمكن.
- `data-intake-search-optimisation:stages[1].title`
  EN: Taste and references
  AR: الذوق والمراجع
- `data-intake-search-optimisation:stages[1].questions[0]`
  EN: Name two or three sites that rank or get cited well in your field, or
  that you admire, and tell me what you like about each. No sites in mind?
  Say: show me three directions.
  AR: اذكر موقعين أو ثلاثة تحتل مراتب جيدة أو يُستشهد بها في مجالك أو تعجبك،
  وأخبرنا بكلمات قليلة ما يعجبك في كل منها. ولا شيء في بالك؟ قل: اعرض عليّ
  ثلاثة اتجاهات.
- `data-intake-search-optimisation:stages[1].questions[1]`
  EN: Which route should we lean on first?
  AR: أي مسار نعتمد عليه أولًا؟
- `data-intake-search-optimisation:stages[1].questions[2]`
  EN: Do you already have page copy, case studies, reviews, photos and a logo
  we can use, or must they be written or made?
  AR: هل لديك نصوص صفحات ودراسات حالة وتقييمات وصور وشعار يمكننا استخدامها، أم
  يجب كتابتها أو إنشاؤها؟
- `data-intake-search-optimisation:stages[2].title`
  EN: Scope
  AR: النطاق
- `data-intake-search-optimisation:stages[2].questions[0]`
  EN: What is your website address? Say none if you have no site yet.
  AR: ما عنوان موقعك الإلكتروني؟ اكتب لا يوجد إن لم يكن لديك موقع بعد.
- `data-intake-search-optimisation:stages[2].questions[1]`
  EN: Which services, products or pages matter most to rank, and which can
  wait?
  AR: ما الخدمات أو المنتجات أو الصفحات الأهم للظهور، وما التي يمكن تأجيلها؟
- `data-intake-search-optimisation:stages[2].questions[2]`
  EN: How many branches or areas do you serve, and do you have a Google
  Business Profile for each?
  AR: كم عدد فروعك أو المناطق التي تخدمها، وهل لكل منها ملف نشاط تجاري على
  غوغل؟
- `data-intake-search-optimisation:stages[2].questions[3]`
  EN: Which language should the work be in: English, Arabic or both? Arabic is
  written in Modern Standard Arabic.
  AR: بأي لغة يكون العمل: الإنجليزية أم العربية أم كلتاهما؟ تُكتب العربية
  بالفصحى المعاصرة.
- `data-intake-search-optimisation:stages[2].questions[4]`
  EN: Here is the exact list of what we will deliver. Please read it, then
  press Approve or say yes.
  AR: هذه هي القائمة الدقيقة لما سنسلّمه. يُرجى قراءتها ثم الضغط على «موافقة»
  أو كتابة: نعم.
- `data-intake-search-optimisation:stages[3].title`
  EN: Technical and launch
  AR: الجوانب التقنية والإطلاق
- `data-intake-search-optimisation:stages[3].questions[0]`
  EN: Who can give us Search Console, analytics and website editor access?
  AR: من يستطيع منحنا صلاحية سيرش كونسول والتحليلات ومحرر الموقع؟
- `data-intake-search-optimisation:stages[3].questions[1]`
  EN: Who changes your website (an agency, a developer or you), and are any
  redesigns or moves planned?
  AR: من يعدّل موقعك (وكالة أم مطوّر أم أنت)، وهل هناك تصميم جديد أو نقل مخطط
  له؟
- `data-intake-search-optimisation:stages[3].questions[2]`
  EN: By what date should the work begin?
  AR: في أي تاريخ يجب أن يبدأ العمل؟
- `data-intake-search-optimisation:stages[4].title`
  EN: Local details
  AR: التفاصيل المحلية
- `data-intake-search-optimisation:stages[4].questions[0]`
  EN: Does your sector need a licence, permit or approval number shown on your
  pages (for example a trade licence or a sector permit)? We only show what
  you give us and never claim compliance.
  AR: هل يحتاج قطاعك إلى عرض رقم رخصة أو تصريح أو موافقة على صفحاتك (مثل
  الرخصة التجارية أو تصريح قطاعي)؟ نعرض فقط ما تزوّدنا به ولا ندّعي الامتثال.
- `data-intake-search-optimisation:guardrails.directions[0]`
  EN: Local visibility first: maps, reviews and area pages.
  AR: الظهور المحلي أولًا: الخرائط والتقييمات وصفحات المناطق.
- `data-intake-search-optimisation:guardrails.directions[1]`
  EN: Authority and answers: guides that search and AI assistants cite.
  AR: الموثوقية والإجابات: أدلة تستشهد بها محركات البحث والمساعدات الذكية.
- `data-intake-search-optimisation:guardrails.directions[2]`
  EN: Service pages first: fix the pages that earn the enquiry.
  AR: صفحات الخدمات أولًا: نحسّن الصفحات التي تجلب الاستفسارات.

### data-intake-website (27 lines, waiting)

Source: `org/intake/website.json`

- `data-intake-website:name`
  EN: Website
  AR: موقع إلكتروني
- `data-intake-website:stages[0].title`
  EN: Business and conversion goal
  AR: النشاط وهدف التحويل
- `data-intake-website:stages[0].questions[0]`
  EN: What is your name, and what is the best number or email to reach you on?
  AR: ما اسمك، وما أفضل رقم أو بريد إلكتروني للتواصل معك؟
- `data-intake-website:stages[0].questions[1]`
  EN: Do you have a website today? If yes, what is the address; if not, say
  none.
  AR: هل لديك موقع إلكتروني اليوم؟ إن كان لديك فما عنوانه، وإن لم يكن فاكتب لا
  يوجد.
- `data-intake-website:stages[0].questions[2]`
  EN: In one plain sentence, what do you sell and who is your ideal buyer?
  AR: في جملة واحدة واضحة، ماذا تبيع ومن هو المشتري المثالي لديك؟
- `data-intake-website:stages[0].questions[3]`
  EN: When someone lands on your site, what is the single most important
  action you want them to take (book a call, buy, request a quote, WhatsApp
  you)?
  AR: عندما يصل أحدهم إلى موقعك، ما الإجراء الأهم الذي تريده أن يتخذه (حجز
  مكالمة، الشراء، طلب عرض سعر، مراسلتك على واتساب)؟
- `data-intake-website:stages[0].questions[4]`
  EN: Why do your best customers choose you over your top two competitors?
  AR: لماذا يختارك أفضل عملائك بدلًا من أقوى منافسَين لك؟
- `data-intake-website:stages[1].title`
  EN: Brand vibe and visual taste
  AR: هوية العلامة والذوق البصري
- `data-intake-website:stages[1].questions[0]`
  EN: Share two or three websites you love, even outside your industry, and
  tell me in a few words what you like about each. No sites in mind? Say: show
  me three directions.
  AR: شاركنا موقعين أو ثلاثة تعجبك، حتى من خارج مجالك، وأخبرنا بكلمات قليلة ما
  يعجبك في كل منها. ولا شيء في بالك؟ قل: اعرض عليّ ثلاثة اتجاهات.
- `data-intake-website:stages[1].questions[1]`
  EN: If your brand walked into a room, how would it feel?
  AR: لو دخلت علامتك التجارية إلى غرفة، فما الانطباع الذي ستتركه؟
- `data-intake-website:stages[1].questions[2]`
  EN: Do you already have a logo, brand colours (HEX codes), written text for
  the pages, or product and team photos, or are we creating the visual
  identity from scratch?
  AR: هل لديك شعار أو ألوان للعلامة (برموز HEX) أو نصوص مكتوبة للصفحات أو صور
  للمنتجات والفريق، أم سننشئ الهوية البصرية من الصفر؟
- `data-intake-website:stages[2].title`
  EN: Scope and practical logistics
  AR: النطاق والجوانب العملية
- `data-intake-website:stages[2].questions[0]`
  EN: Do you need a single high-converting landing page, or several pages
  (services, about, case studies)?
  AR: هل تحتاج إلى صفحة هبوط واحدة عالية التحويل، أم عدة صفحات (الخدمات، من
  نحن، دراسات الحالة)؟
- `data-intake-website:stages[2].questions[1]`
  EN: Which tools must the site connect to: WhatsApp, booking, CRM, payment,
  email? Say none if none.
  AR: بأي أدوات يجب أن يرتبط الموقع: واتساب، الحجز، إدارة العملاء، الدفع،
  البريد؟ اكتب لا شيء إن لم يكن هناك.
- `data-intake-website:stages[2].questions[2]`
  EN: Should the site be in English, Arabic or both? The Arabic will be Modern
  Standard Arabic.
  AR: هل يكون الموقع بالإنجليزية أم بالعربية أم بهما؟ سيُكتب المحتوى العربي
  بالفصحى المعاصرة.
- `data-intake-website:stages[2].questions[3]`
  EN: Here is the exact list of what we will deliver. Please read it, then
  press Approve or say yes.
  AR: هذه هي القائمة الدقيقة لما سنسلّمه. يُرجى قراءتها ثم الضغط على «موافقة»
  أو كتابة: نعم.
- `data-intake-website:stages[3].title`
  EN: Technical and launch logistics
  AR: الجوانب التقنية والإطلاق
- `data-intake-website:stages[3].questions[0]`
  EN: Do you already own your domain name, and do you know who holds the
  login?
  AR: هل تملك اسم النطاق بالفعل، وهل تعرف من يحتفظ ببيانات الدخول إليه؟
- `data-intake-website:stages[3].questions[1]`
  EN: Where is your traffic coming from (ads, search, social, word of mouth)?
  AR: من أين يأتي زوّارك (إعلانات، محركات البحث، التواصل الاجتماعي، التوصية
  الشفهية)؟
- `data-intake-website:stages[3].questions[2]`
  EN: Who will update text, prices or blog posts after launch?
  AR: من سيحدّث النصوص أو الأسعار أو المقالات بعد الإطلاق؟
- `data-intake-website:stages[3].questions[3]`
  EN: By what date do you need the site live?
  AR: في أي تاريخ تحتاج إلى أن يكون الموقع جاهزًا ومنشورًا؟
- `data-intake-website:stages[3].questions[4]`
  EN: Where must form enquiries arrive (which email, WhatsApp number or
  system), and who answers them?
  AR: إلى أين يجب أن تصل استفسارات النماذج (أي بريد أو رقم واتساب أو نظام)،
  ومن يردّ عليها؟
- `data-intake-website:stages[4].title`
  EN: Local details
  AR: التفاصيل المحلية
- `data-intake-website:stages[4].questions[0]`
  EN: Does the footer need to show a UAE trade licence number, a TRN, or a
  sector permit number (for example a RERA permit for property, a DHA licence
  for a clinic)? We only display what you give us.
  AR: هل يحتاج التذييل إلى عرض رقم الرخصة التجارية في الإمارات أو الرقم
  الضريبي (TRN) أو رقم تصريح قطاعي (مثل تصريح ريرا للعقار أو رخصة هيئة الصحة
  بدبي للعيادة)؟ نعرض فقط ما تزوّدنا به.
- `data-intake-website:guardrails.directions[0]`
  EN: Dark editorial luxury: deep tones, large type, slow reveals.
  AR: فخامة تحريرية داكنة: ألوان عميقة وخطوط كبيرة وانتقالات هادئة.
- `data-intake-website:guardrails.directions[1]`
  EN: Clean Swiss tech: crisp grid, plain type, one sharp accent.
  AR: تقنية سويسرية نظيفة: شبكة دقيقة وخطوط بسيطة ولون مميز واحد.
- `data-intake-website:guardrails.directions[2]`
  EN: Warm minimalist: soft light tones, space and real photography.
  AR: بساطة دافئة: ألوان فاتحة ناعمة ومساحات واسعة وصور حقيقية.

## B. In the app messages (apps/web/src/messages/)

160 lines sit in gated parts; 1178 lines sit in parts with no gate record at
all and are served as they are. Lines per part:

- app: 53
- appBrief: 15
- appConceptChat: 7
- appConcepts: 28
- appServiceChat: 3
- client: 2
- costs: 38
- decide: 22
- docKeys: 76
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
- me.money: 24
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
- orderConfirm: 30
- payFirst: 9
- refusal: 32
- services: 3
- shell: 8
- signIn: 26
- signup: 59
- standing: 12
- states: 8
- support: 79
- titles: 17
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
- `titles.clientAccount`
  EN: Your account
  AR: حسابك
- `titles.support`
  EN: Support
  AR: الدعم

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

### app pages (not edited here) (94 strings in 6 files)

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
    app-rise grid grid-cols-[minmax(0,1fr)] gap-8 | التقارير
- `apps/web/src/components/app/language-switch.tsx`: 1 strings
    (none) | العربية
- `apps/web/src/components/lang-switch.tsx`: 1 strings
    hidden sm:inline | العربية
- `apps/web/src/lib/pwa.ts`: 2 strings
    MubinFlow - Marketing | مبين فلو - التسويق
    MubinFlow - Marketing | مبين فلو

### service names (generated) (27 strings in 3 files)

- `org/packages.json`: 1 strings
    Social media scheduling and campaigns | جدولة المحتوى وإدارة الحملات على
    وسائل التواصل
- `org/services.json`: 13 strings
    SEO, GEO, AEO, AIO and SXO | SEO وGEO وAEO وAIO وSXO
    leads them to get in touch. | SEO: الظهور في نتائج بحث Google.
    leads them to get in touch. | GEO: أن يُذكر اسمك في الإجابات التي تقدمها
    leads them to get in touch. | المساعدات الذكية.
    leads them to get in touch. | AEO: أن تظهر إجابتك مباشرة عندما يطرح الناس
    leads them to get in touch. | سؤالهم.
    leads them to get in touch. | AIO: الظهور في الملخص الذي يعرضه Google أعلى
    (none) | نتائجه.
    (none) | SXO: أن تجيب الصفحة التي يصل إليها الزائر عن
    (none) | سؤاله وتقوده إلى التواصل.
    Logo & Brand Identity | الشعار والهوية البصرية
    Website Design & Build | تصميم وبناء المواقع
    Company Profile & Business Kit | ملف الشركة وأدوات الأعمال
- `packages/contract/src/marketing-product.ts`: 13 strings
    SEO, GEO, AEO, AIO and SXO | SEO وGEO وAEO وAIO وSXO
    leads them to get in touch. | SEO: الظهور في نتائج بحث Google.
    leads them to get in touch. | GEO: أن يُذكر اسمك في الإجابات التي تقدمها
    leads them to get in touch. | المساعدات الذكية.
    leads them to get in touch. | AEO: أن تظهر إجابتك مباشرة عندما يطرح الناس
    leads them to get in touch. | سؤالهم.
    leads them to get in touch. | AIO: الظهور في الملخص الذي يعرضه Google أعلى
    leads them to get in touch. | نتائجه.
    leads them to get in touch. | SXO: أن تجيب الصفحة التي يصل إليها الزائر عن
    leads them to get in touch. | سؤاله وتقوده إلى التواصل.
    Logo & Brand Identity | الشعار والهوية البصرية
    Website Design & Build | تصميم وبناء المواقع
    Company Profile & Business Kit | ملف الشركة وأدوات الأعمال
