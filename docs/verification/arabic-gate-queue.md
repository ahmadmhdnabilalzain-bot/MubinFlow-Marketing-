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
  AR: index.html وبقية الصفحات: موقعك جاهز للرفع
- `zip.assets`
  EN: assets/: the pictures, fonts and scripts the pages use
  AR: assets/: الصور والخطوط والملفات التي تستخدمها الصفحات
- `zip.readme`
  EN: README.txt: this note
  AR: README.txt: هذه الملاحظة
- `zip.guide`
  EN: guide/index.html: how to put your website online, step by step, with any
  domain name provider and host
  AR: guide/index.html: كيف تنشر موقعك على الإنترنت خطوة بعد خطوة، مع أي مزوّد
  لأسماء النطاقات والاستضافة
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
  AR: اخترت تصميمك. يمكنك تغييره خلال خمس دقائق (حتى {time} بالتوقيت العالمي)،
  ثم نبدأ البناء.

### piece (2 lines, waiting)

- `piece.preview`
  EN: A new piece is ready. Sign in to see it, then approve it or send your
  comments. You have two revision rounds on each piece. If we hear nothing in
  {hours} hours, we approve it.
  AR: مادة جديدة جاهزة. سجّل الدخول لمعاينتها ثم اعتمدها أو أرسل ملاحظاتك. لك
  جولتا تعديل لكل مادة. إن لم نسمع منك خلال {hours} ساعة نعتمدها.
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
  EN: robots.txt cannot be read, so smart-search crawlers stay out
  AR: تعذّرت قراءة robots.txt فتبقى زواحف البحث الذكية خارج الموقع
- `search.fix.ai-robots-unreachable`
  EN: Make /robots.txt answer 200 or 404 so answer engines may read the site.
  AR: اجعل /robots.txt يردّ بالرمز 200 أو 404 ليتمكّن محركا الإجابة من قراءة
  الموقع.
- `search.title.ai-crawler-blocked`
  EN: A smart-search crawler is blocked
  AR: زاحف بحث ذكي محجوب
- `search.fix.ai-crawler-blocked`
  EN: Let the crawlers that fetch pages for answers read the public pages.
  AR: اسمح للزواحف التي تجلب الصفحات للإجابات بقراءة الصفحات العامة.
- `search.title.ai-crawler-partly`
  EN: A smart-search crawler is blocked on some pages
  AR: زاحف بحث ذكي محجوب عن بعض الصفحات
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
  EN: Visibility in smart answer engines
  AR: الظهور في محركات الإجابة الذكية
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
  EN: Your search and smart-answer visibility change set
  AR: حزمة تغييرات البحث والظهور في الإجابات الذكية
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
  EN: Search and smart-answer visibility report
  AR: تقرير البحث والظهور في الإجابات الذكية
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
  send your comments. You have two revision rounds. If we hear nothing in
  {hours} hours, we approve it.
  AR: مجموعة التغييرات جاهزة للقراءة. سجّل الدخول لتراها، ثم اعتمدها أو أرسل
  ملاحظاتك. لك جولتا تعديل. إن لم نسمع منك خلال {hours} ساعة اعتمدناها.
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
  EN: Your two revision rounds are used. We would be glad to make you a new
  change set instead.
  AR: استُخدمت جولتا التعديل المشمولتان. يسعدنا أن نُعدّ لك مجموعة تغييرات
  جديدة.
- `search.msg.delivery`
  EN: Your pack is ready: the change set, the guide and the set-up steps for
  your domain and host, in English and Arabic.
  AR: حزمتك جاهزة: مجموعة التغييرات والدليل وخطوات الإعداد لنطاقك واستضافتك،
  بالإنجليزية والعربية.

### logo (27 lines, waiting)

- `logo.msg.concept`
  EN: Logo concept {n} is ready to look at. Open it to pick it, or tell us
  what you would change.
  AR: مفهوم الشعار {n} جاهز للاطّلاع. افتحه لاختياره أو أخبرنا بما تودّ
  تغييره.
- `logo.msg.card`
  EN: Business card draft {n} is ready to look at. Open it to approve it or
  tell us what to change.
  AR: مسوّدة بطاقة العمل {n} جاهزة للاطّلاع. افتحها لاعتمادها أو أخبرنا بما
  نغيّره.
- `logo.msg.reminder`
  EN: Your logo kit is waiting for you. Open it to approve it or tell us what
  to change. If we hear nothing, we will treat it as approved at the
  {hours}-hour mark.
  AR: حقيبة شعارك بانتظارك. افتحها لاعتمادها أو أخبرنا بما نغيّره. إن لم نسمع
  منك شيئاً فسنعدّها معتمدة عند بلوغ {hours} ساعة.
- `logo.msg.silence`
  EN: We heard nothing for {hours} hours, so we have treated your logo kit as
  approved and will deliver it now.
  AR: لم نسمع منك شيئاً طوال {hours} ساعة، فاعتبرنا حقيبة شعارك معتمدة
  وسنسلّمها الآن.
- `logo.msg.revising`
  EN: We are making the change you asked for. You will get the new version to
  look at.
  AR: نعمل الآن على التعديل الذي طلبته، وسنرسل لك النسخة الجديدة لتطّلع عليها.
- `logo.msg.revision-used`
  EN: Your two revision rounds for this piece are used. Another change would
  be a new piece: tell us if you want one.
  AR: استُخدمت جولتا التعديل لهذه القطعة. أي تعديل آخر يُعدّ قطعة جديدة:
  أخبرنا إن رغبت بها.
- `logo.msg.pick-locked`
  EN: You can change your pick for {minutes} minutes. After that it is locked
  and we start on your kit.
  AR: يمكنك تغيير اختيارك خلال {minutes} دقائق. بعدها يُقفل الاختيار ونبدأ
  العمل على حقيبتك.
- `logo.msg.delivery`
  EN: Your logo kit is ready to download. It holds your logo, business cards,
  email signature, stamp artwork and guides for your domain registrar and
  host.
  AR: حقيبة شعارك جاهزة للتنزيل. تضمّ شعارك وبطاقات العمل وتوقيع البريد وملف
  الختم ودليلين لمسجّل النطاق والاستضافة.
- `logo.msg.working`
  EN: We are now working on {what}. Expect it by {by}.
  AR: نعمل الآن على {what}. توقّع وصوله بحلول {by}.
- `logo.msg.needs-you`
  EN: Your turn: please {step}. We carry on within a day of your reply, and
  expect to finish by {by}.
  AR: دورك الآن: يرجى {step}. نواصل العمل خلال يوم من ردّك ونتوقع الانتهاء
  بحلول {by}.
- `logo.msg.finished`
  EN: Your logo kit is complete. Thank you for working with us.
  AR: حقيبة شعارك مكتملة. شكراً لتعاملك معنا.
- `logo.ask.default`
  EN: take the next step
  AR: اتخاذ الخطوة التالية
- `logo.ask.intake`
  EN: tell us about your business in the short chat
  AR: إخبارنا عن نشاطك في المحادثة القصيرة
- `logo.ask.brief-confirm`
  EN: read your brief and confirm it
  AR: قراءة ملخص طلبك وتأكيده
- `logo.ask.payment`
  EN: pay in full, so the design work can start
  AR: الدفع كاملاً ليبدأ العمل على التصميم
- `logo.ask.pick`
  EN: choose the logo concept you like best
  AR: اختيار مفهوم الشعار الذي يعجبك أكثر
- `logo.ask.review`
  EN: approve your logo kit, or tell us what to change
  AR: اعتماد حقيبة شعارك أو إخبارنا بما نغيّره
- `logo.auto.default`
  EN: your logo kit
  AR: حقيبة شعارك
- `logo.auto.routes`
  EN: your logo concepts
  AR: مفاهيم شعارك
- `logo.auto.routes-more`
  EN: five more logo concepts
  AR: خمسة مفاهيم إضافية للشعار
- `logo.auto.adjust`
  EN: the change to the concept you chose
  AR: تعديل المفهوم الذي اخترته
- `logo.auto.revise`
  EN: the change you asked for
  AR: التعديل الذي طلبته
- `logo.auto.fix`
  EN: the correction to your details
  AR: تصحيح بياناتك
- `logo.auto.kit`
  EN: your logo, business cards, signature and stamp
  AR: شعارك وبطاقات العمل والتوقيع والختم
- `logo.auto.kit-gates`
  EN: the checks on your kit
  AR: فحوصات حقيبتك
- `logo.auto.approval`
  EN: the final check of your kit
  AR: الفحص الأخير لحقيبتك
- `logo.auto.delivery`
  EN: the zip with your guides
  AR: الملف المضغوط وأدلّتك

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

## B. In the app messages (apps/web/src/messages/)

160 lines sit in gated parts; 1219 lines sit in parts with no gate record at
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
- me.messages: 31
- me.money: 24
- me.orders: 16
- me.piece: 30
- me.plan: 13
- me.questions: 14
- me.revise: 20
- me.setup: 84
- me.tabs: 9
- me.thread: 25
- me.tier: 9
- me.waiting: 11
- operator: 84
- orderConfirm: 32
- payFirst: 9
- refusal: 33
- services: 3
- shell: 8
- signIn: 26
- signup: 59
- standing: 12
- states: 8
- support: 84
- titles: 18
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
- `titles.clientMessages`
  EN: Your messages
  AR: رسائلك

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

### app pages and labels (not edited here) (95 strings in 7 files)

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
- `apps/web/src/app/owner/layout.tsx`: 1 strings
    (none) | توقيع
- `apps/web/src/app/owner/reports/page.tsx`: 1 strings
    app-rise grid grid-cols-[minmax(0,1fr)] gap-8 | التقارير
- `apps/web/src/components/app/language-switch.tsx`: 1 strings
    (none) | العربية
- `apps/web/src/components/lang-switch.tsx`: 1 strings
    hidden sm:inline | العربية
- `apps/web/src/lib/pwa.ts`: 2 strings
    MubinFlow - Marketing | مبين فلو - التسويق
    MubinFlow - Marketing | مبين فلو

### intake questions and options (528 strings in 15 files)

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
- `org/service-chats.json`: 8 strings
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

### notices and reminders to clients (52 strings in 4 files)

- `packages/notify/src/words.ts`: 28 strings
    Your team has written to you. | تصاميمك جاهزة
    Your team has written to you. | ألقِ نظرة واختر التصميم الذي يعجبك.
    Your team has written to you. | نحتاج إجابة واحدة منك
    Your team has written to you. | هناك سؤال ينتظرك حتى يستمر العمل.
    (none) | ملخص مشروعك جاهز للاعتماد
    (none) | اقرأه وأكّد، ثم نبدأ العمل.
    (none) | اكتملت جولة التعديلات
    (none) | اطّلع على ما تغيّر وأخبرنا إن كان مناسباً.
    (none) | موقعك جاهز للتحميل
    (none) | يصلك ملفاً مضغوطاً مع خطوات بسيطة لنشره.
    (none) | موقعك أصبح مباشراً
    (none) | الموقع متاح الآن للجميع. تفضّل بزيارته.
    (none) | تذكير بسيط
    (none) | ما زال هناك أمر ينتظرك.
    (none) | أخبرنا ما الذي لا يناسبك
    (none) | نودّ أن نعرف بالضبط ما هي المشكلة.
    (none) | لديك رسالة جديدة
    (none) | فريقك كتب إليك.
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
    us. A senior member of our team will read your answer. | لقد استخدمتَ
    جولتَي التعديل ولم يصلنا اعتمادك. ما المشكلة 
    us. A senior member of our team will read your answer. | بالتحديد؟ نرجو أن
    تردّ علينا وتخبرنا بها. سيقرأ ردَّك أحد كبار 
    us. A senior member of our team will read your answer. | العاملين في
    فريقنا.
- `packages/worker-service/src/logo-watch.ts`: 5 strings
    answer our questions about your business | الإجابة عن أسئلتنا حول نشاطك
    confirm your brief | تأكيد ملخص طلبك
    complete your payment | إتمام الدفع
    pick your logo | اختيار شعارك
    approve your logo kit or tell us what to change | اعتماد حقيبة شعارك أو
    إخبارنا بما نغيّره
- `packages/worker-service/src/schedule-order-texts.ts`: 11 strings
    To start, link your own accounts with one tap each: | للبدء، اربطوا
    حساباتكم الخاصة بنقرة واحدة لكل حساب: 
    is posted before then. | تبدأ خدمة الجدولة بعد إتمام الدفع. لن يُنشر شيء
    قبل ذلك.
    Each one goes out only after you approve it. | لا يُنشر أي منها إلا بعد
    موافقتكم.
    goes out as approved. Sign in to approve it or ask for a change. | كما هو.
    ادخلوا للموافقة أو لطلب تعديل.
    from your own ad account. Nothing is spent until you approve it. | يومياً
    من حسابكم الإعلاني. لن يُصرف شيء قبل موافقتكم.
    approved. It stops at the full amount. | ستتوقف عند المبلغ كاملاً.
    before we started | لا توجد فترة سابقة للمقارنة
    before we started | سبقت بدايتنا
    now and will ask you to link your accounts. | وصلنا دفعكم. نجهّز الآن جدول
    النشر وسنطلب منكم ربط حساباتكم.
    as the connection to your accounts is ready; we will tell you. | وصلنا
    دفعكم. تبدأ خدمة الجدولة فور جاهزية الاتصال بحساباتكم، 
    as the connection to your accounts is ready; we will tell you. | وسنخبركم.

### printed deliverables (266 strings in 10 files)

- `org/packages.json`: 1 strings
- `packages/brand-kit/src/guide-ar.ts`: 106 strings
- `packages/business-kit/src/forms-commercial.ts`: 3 strings
- `packages/business-kit/src/forms-labels.ts`: 18 strings
- `packages/business-kit/src/forms-letter.ts`: 1 strings
- `packages/business-kit/src/labels.ts`: 30 strings
- `packages/email-build/src/footer.ts`: 1 strings
- `packages/signup/src/invoice.ts`: 15 strings
- `packages/signup/src/terms-plain.ts`: 24 strings
- `tools/lib/logo-guide.mjs`: 67 strings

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

### site templates and samples (1296 strings in 28 files)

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
- `packages/ui-library/src/elements/forms/words.ts`: 26 strings
- `packages/ui-library/src/samples-ar.ts`: 296 strings
- `packages/ui-library/src/samples.ts`: 1 strings
- `packages/ui-library/src/strings.ts`: 31 strings

### social order lines and guide (55 strings in 1 files)

- `org/social-client-lines.json`: 55 strings
    brief is read back to you before anything is made. | أخبرنا عن نشاطك
    التجاري وما تريد نشره. نعرض عليك ملخص طلبك قبل 
    brief is read back to you before anything is made. | البدء بأي عمل.
    your first posts are ready minutes after payment. | تم تأكيد طلبك. ادفع
    ثمن باقة المحتوى لنبدأ: تصلك أولى منشوراتك 
    your first posts are ready minutes after payment. | بعد دقائق من الدفع.
    {count} posts now, in English and Arabic. | وصلنا الدفع. نكتب ونصمم الآن
    أولى منشوراتك وعددها {count}، 
    {count} posts now, in English and Arabic. | بالإنجليزية والعربية.
    hours are approved for you. | منشورك ليوم {day} على {platform} جاهز. سجّل
    الدخول لاعتماده أو 
    hours are approved for you. | لإخبارنا بما تريد تغييره. المنشور الذي لا
    يصلنا ردٌّ عليه خلال 
    hours are approved for you. | {hours} ساعة نعتمده نيابةً عنك.
    you. With no answer it is approved for you in {left} hours. | تذكير:
    منشورك ليوم {day} على {platform} بانتظارك. إن لم يصلنا 
    you. With no answer it is approved for you in {left} hours. | ردّ فسنعتمده
    نيابةً عنك بعد {left} ساعة.
    {platform} was approved as agreed. | لم يصلنا ردّ خلال {hours} ساعة،
    فاعتمدنا منشورك ليوم {day} على 
    {platform} was approved as agreed. | {platform} كما هو متفق عليه.
    you asked. This is one of your two revision rounds for it. | شكرًا لك.
    نعدّل الآن منشورك ليوم {day} على {platform} كما طلبت. 
    you asked. This is one of your two revision rounds for it. | هذه إحدى
    جولتَي التعديل المشمولتين لهذا المنشور.
    approve it. With no answer it is approved for you in {hours} | منشورك
    المعدَّل ليوم {day} على {platform} جاهز. سجّل الدخول 
    approve it. With no answer it is approved for you in {hours} | لاعتماده.
    إن لم يصلنا ردّ فسنعتمده نيابةً عنك بعد {hours} ساعة.
    you a new post instead. | استُخدمت جولتا التعديل المشمولتان على هذا
    المنشور. يسعدنا أن نصنع 
    you a new post instead. | لك منشورًا جديدًا بدلاً منه.
    post it. | اعتُمدت جميع منشوراتك. حمّل باقة المحتوى من صفحة طلبك. تضم كل 
    post it. | منشور وصوره وجدولًا ودليلًا قصيرًا لاستخدامها. نحن نصنع المحتوى
    post it. | ولا ننشره.
    Your content order is complete. Thank you. | اكتمل طلب المحتوى الخاص بك.
    شكرًا لك.
    see it. It will reach you shortly. | نصقل منشورك ليوم {day} على {platform}
    قبل أن تراه. سيصلك قريبًا.
    How to use your content package | كيف تستخدم باقة المحتوى
    What is inside | محتويات الباقة
    (caption-ar.txt), and the pictures. | مجلد لكل منشور باسم يومه وشبكته. يضم
    كل مجلد النص بالإنجليزية 
    (caption-ar.txt), and the pictures. | (caption-en.txt) وبالعربية
    (caption-ar.txt) والصور.
    captions, to load into any scheduling tool you use. | schedule.csv: كل
    منشور مع يومه وشبكته ومجلده والنصّين، لتحميله 
    captions, to load into any scheduling tool you use. | في أي أداة جدولة
    تستخدمها.
    To use a post | لاستخدام منشور
    you want to post. | 1. افتح مجلد المنشور وانسخ النص باللغة التي تريد النشر
    بها.
    their names. | 2. ارفع الصور من المجلد نفسه بحسب ترتيب أسمائها.
    3. Post it on its day, or schedule it in your tool for that day. | 3. انشر
    المنشور في يومه، أو جدوله في أداتك لذلك اليوم.
    use as you wish. | نحن نصنع المحتوى ولا ننشره. كل منشور ملك لك تستخدمه كما
    تشاء.
    for you. | تريد منشورًا آخر؟ اطلبه من صفحة الرسائل وسنصنعه لك.
    a finished picture; ask us to make it again. | الملفات التي ينتهي اسمها بـ
    standin- صورة مؤقتة معلَّمة لا صورة 
    a finished picture; ask us to make it again. | نهائية؛ اطلب منا صنعها من
    جديد.
    Your post for {day} | منشورك ليوم {day}
    Caption in English | النص بالإنجليزية
    Caption in Arabic | النص بالعربية
    Approve this post | اعتمد هذا المنشور
    Ask for a change | اطلب تغييرًا
    Tell us what to change. Each post has two revision rounds. | أخبرنا بما
    تريد تغييره. لكل منشور جولتا تعديل.
    Send the change | أرسل التعديل
    This picture is a placeholder; the final one is made for you. | هذه الصورة
    مؤقتة؛ تُصنع لك الصورة النهائية.
    Waiting for you | بانتظارك
    Waiting for you | معتمد
    Being changed | قيد التعديل
    Being polished | قيد الصقل
    Open the post | افتح المنشور
    Thank you. We have it. | شكرًا لك. وصلنا ردّك.
    Thank you. We have it. | الصورة
    Your post | منشورك
    Your order | طلبك

### support replies to clients (6 strings in 3 files)

- `packages/marketing/src/marketing/services/support-answer.ts`: 2 strings
    1 working day | يوم عمل واحد
    1 working day | يومَي عمل
- `packages/marketing/src/marketing/services/support-decide.ts`: 3 strings
    it out and write to you with the details. | وافقت الإدارة على طلبك. سنقوم
    بتنفيذه ونراسلك بالتفاصيل.
    approve it. Everything agreed in your order stays as it is. | نظرت الإدارة
    في طلبك وتعذّرت الموافقة عليه. ويبقى كل ما اتُّفق 
    approve it. Everything agreed in your order stays as it is. | عليه في طلبك
    كما هو.
- `packages/marketing/src/marketing/services/support-entry.ts`: 1 strings
    We have your message and will reply by e-mail. | استلمنا رسالتك وسنرد عليك
    عبر البريد الإلكتروني.
