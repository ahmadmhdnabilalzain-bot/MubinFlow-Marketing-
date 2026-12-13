// All the words of the site, in both languages, from one source. A
// company that does not exist: Nuqta Water Engineering is invented for
// this proof. The Arabic has not been read by a native reader.
export type Lang = "en" | "ar";
export type Dict = Record<string, string>;

const en: Dict = {
  title: "Nuqta Water Engineering: where the sea becomes water",
  desc: "Seawater reverse-osmosis plants for the Gulf, engineered " +
    "from the intake channel to the brine return.",
  skip: "Skip to the content",
  brand: "Nuqta",
  brand_sub: "Water Engineering",
  nav_process: "How a plant works",
  nav_basis: "Design basis",
  nav_services: "Services",
  nav_contact: "Contact",
  switch: "العربية",
  eyebrow: "Seawater desalination engineering",
  h1: "Where the sea becomes water.",
  lede: "Nuqta engineers seawater reverse-osmosis plants for the Gulf, " +
    "from the intake channel to the brine return.",
  cta: "Book a plant review",
  more: "See how a plant works",
  legend_salt: "Salt: held back at the membrane",
  legend_fresh: "Fresh water: passes through",
  field_alt: "An animated picture of the process. Particles of seawater " +
    "flow towards a membrane. Salt, in amber, is held back and slides " +
    "away as brine. Fresh water, in cyan, passes through and runs on. " +
    "Moving the pointer pushes the particles aside.",
  status_webgpu: "Drawn with WebGPU compute, {n} particles",
  status_webgl2: "Drawn with WebGL2, {n} particles",
  status_poster: "Still picture, no animation",
  pause: "Pause animation",
  resume: "Resume animation",
  process_h: "From intake to brine return",
  process_p: "Four stages, each designed so the next one has less to do.",
  s1_h: "Intake",
  s1_p: "An open or beach-well intake, screened so shells, sand and " +
    "weed stay out of the plant.",
  s2_h: "Pre-treatment",
  s2_p: "Filtration and dosing prepare the water, so the membranes " +
    "stay clean and last longer.",
  s3_h: "Membrane",
  s3_p: "High pressure pushes water through the membrane. The salt " +
    "stays behind in a concentrated stream.",
  s4_h: "Brine return",
  s4_p: "The concentrate is diluted and returned away from the " +
    "intake, so the sea is not asked to take it twice.",
  basis_h: "Design basis",
  basis_p: "Typical ranges for seawater reverse osmosis, for " +
    "orientation only. They are not a guarantee or a quotation.",
  b1_n: "40 to 50 %",
  b1_p: "of the intake leaves as fresh water",
  b2_n: "3 to 4 kWh",
  b2_p: "of energy for each cubic metre, in a modern plant",
  b3_n: "99.7 %+",
  b3_p: "of the salt held back by a seawater membrane",
  services_h: "What we do",
  v1_h: "Feasibility and pilot",
  v1_p: "Site, water source and demand, tested on a small pilot " +
    "before a large decision.",
  v2_h: "Detailed design",
  v2_p: "Process, hydraulics and layout drawn so the plant can be " +
    "built, run and maintained.",
  v3_h: "Commissioning support",
  v3_p: "Engineers on site from first water to steady running.",
  contact_h: "Book a plant review",
  contact_p: "Tell us the site, the daily volume and the water source. " +
    "We reply in writing.",
  contact_cta: "Email the engineering team",
  foot: "Nuqta Water Engineering is an invented company; this is a " +
    "demonstration site.",
  nf_h: "That page is not here.",
  nf_p: "The address may have changed. The home page has the way in.",
  nf_cta: "Back to the home page",
};

const ar: Dict = {
  title: "نقطة للهندسة المائية: حيث يصبح البحر ماءً",
  desc: "محطات تحلية مياه البحر بالتناضح العكسي للخليج، مصمَّمة من " +
    "قناة السحب حتى تصريف المحلول الملحي.",
  skip: "انتقل إلى المحتوى",
  brand: "نقطة",
  brand_sub: "للهندسة المائية",
  nav_process: "كيف تعمل المحطة",
  nav_basis: "أساس التصميم",
  nav_services: "الخدمات",
  nav_contact: "تواصل معنا",
  switch: "English",
  eyebrow: "هندسة تحلية مياه البحر",
  h1: "حيث يصبح البحر ماءً.",
  lede: "تصمّم نقطة محطات تحلية مياه البحر بالتناضح العكسي في " +
    "الخليج، من قناة السحب حتى تصريف المحلول الملحي.",
  cta: "احجز مراجعة للمحطة",
  more: "اكتشف كيف تعمل المحطة",
  legend_salt: "الملح: يُحجَز عند الغشاء",
  legend_fresh: "الماء العذب: يعبر الغشاء",
  field_alt: "صورة متحركة للعملية. جسيمات مياه البحر تتدفق نحو غشاء. " +
    "الملح، بلون العنبر، يُحجَز وينزلق بعيدًا مع المحلول الملحي. " +
    "والماء العذب، بالسماوي، يعبر ويواصل طريقه. تحريك المؤشر " +
    "يدفع الجسيمات جانبًا.",
  status_webgpu: "مرسومة بحوسبة \u2068WebGPU\u2069، {n} جسيم",
  status_webgl2: "مرسومة بـ \u2068WebGL\u2069 الإصدار ٢، {n} جسيم",
  status_poster: "صورة ثابتة، بلا حركة",
  pause: "أوقف الحركة",
  resume: "استأنف الحركة",
  process_h: "من السحب إلى تصريف المحلول الملحي",
  process_p: "أربع مراحل، كل مرحلة مصمَّمة ليكون على التي تليها عمل أقل.",
  s1_h: "السحب",
  s1_p: "مأخذ مفتوح أو آبار شاطئية، مع حجز الأصداف والرمل والأعشاب " +
    "خارج المحطة.",
  s2_h: "المعالجة الأولية",
  s2_p: "الترشيح والجرعات يهيئان الماء، فتبقى الأغشية نظيفة وتدوم " +
    "أطول.",
  s3_h: "الغشاء",
  s3_p: "الضغط العالي يدفع الماء عبر الغشاء، ويبقى الملح خلفه في " +
    "تيار مركّز.",
  s4_h: "تصريف المحلول الملحي",
  s4_p: "يُخفَّف المركّز ويُعاد بعيدًا عن المأخذ، فلا يُطلب من " +
    "البحر أن يستقبله مرتين.",
  basis_h: "أساس التصميم",
  basis_p: "نطاقات معتادة للتناضح العكسي لمياه البحر، للاسترشاد " +
    "فقط. وهي ليست ضمانًا ولا عرض سعر.",
  b1_n: "٤٠ إلى ٥٠٪",
  b1_p: "من مياه السحب تخرج ماءً عذبًا",
  b2_n: "٣ إلى ٤ كيلوواط ساعة",
  b2_p: "من الطاقة لكل متر مكعب في محطة حديثة",
  b3_n: "+٩٩٫٧٪",
  b3_p: "من الملح يحجزه غشاء مياه البحر",
  services_h: "ماذا نفعل",
  v1_h: "الجدوى والتجربة الرائدة",
  v1_p: "الموقع ومصدر الماء والطلب، تُختبر في تجربة صغيرة قبل قرار " +
    "كبير.",
  v2_h: "التصميم التفصيلي",
  v2_p: "العملية والهيدروليكا والتخطيط، مرسومة ليمكن بناء المحطة " +
    "وتشغيلها وصيانتها.",
  v3_h: "دعم التشغيل التجريبي",
  v3_p: "مهندسون في الموقع من أول ماء حتى التشغيل المستقر.",
  contact_h: "احجز مراجعة للمحطة",
  contact_p: "أخبرنا بالموقع والكمية اليومية ومصدر الماء. " +
    "نردّ كتابةً.",
  contact_cta: "راسل الفريق الهندسي",
  foot: "نقطة للهندسة المائية شركة مُختلَقة؛ وهذا موقع تجريبي.",
  nf_h: "هذه الصفحة غير موجودة.",
  nf_p: "ربما تغيّر العنوان. الصفحة الرئيسية فيها الطريق.",
  nf_cta: "العودة إلى الصفحة الرئيسية",
};

export const DICT: Record<Lang, Dict> = { en, ar };
export const DIR: Record<Lang, "ltr" | "rtl"> = { en: "ltr", ar: "rtl" };
