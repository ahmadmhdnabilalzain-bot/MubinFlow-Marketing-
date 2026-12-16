// Contact page and form copy. The form is the only way to reach us.
const en = {
  title: "Contact | MubinFlow",
  description: "Tell us your sector and what you would like to see "
    + "of MubinFlow.",
  h1: "Tell us what you need.",
  lede: "Choose your sector and tell us what you would like to see.",
  labels: {
    name: "Name",
    company: "Company",
    email: "Email",
    sector: "Sector",
    message: "Message",
    consent: "I agree that MubinFlow may use these details to "
      + "answer my request and arrange a demonstration.",
    submit: "Send",
  },
  sectorPlaceholder: "Choose a sector",
  sectors: { marketing: "Marketing", insurance: "Insurance Brokers" },
  hints: {
    message: "What would you like to see or know?",
    consent: "You can withdraw this at any time by writing to us "
      + "through this form.",
  },
  errors: {
    required: "Please fill in this field.",
    email: "Please enter a valid email address.",
    consent: "Please tick the box so that we can use your details "
      + "to answer you.",
  },
  thanksH: "Thank you.",
  thanksP: "Thank you for getting in touch.",
};

const ar = {
  title: "تواصل معنا | MubinFlow",
  description: "أخبرنا بقطاعك وما تودّ الاطلاع عليه من نظام "
    + "MubinFlow.",
  h1: "أخبرنا بما تحتاج إليه.",
  lede: "اختر قطاعك وأخبرنا بما تودّ الاطلاع عليه.",
  labels: {
    name: "الاسم",
    company: "الشركة",
    email: "البريد الإلكتروني",
    sector: "القطاع",
    message: "الرسالة",
    consent: "أوافق على أن تستخدم <bdi>MubinFlow</bdi> هذه البيانات للرد "
      + "على طلبي وترتيب عرض توضيحي.",
    submit: "إرسال",
  },
  sectorPlaceholder: "اختر قطاعاً",
  sectors: { marketing: "التسويق", insurance: "وسطاء التأمين" },
  hints: {
    message: "ما الذي تودّ أن تراه أو تعرفه؟",
    consent: "يمكنك سحب موافقتك في أي وقت بمراسلتنا عبر هذا "
      + "النموذج.",
  },
  errors: {
    required: "يرجى تعبئة هذا الحقل.",
    email: "يرجى إدخال عنوان بريد إلكتروني صحيح.",
    consent: "يرجى وضع علامة في المربع لنتمكّن من استخدام "
      + "بياناتك في الرد عليك.",
  },
  thanksH: "شكراً لك.",
  thanksP: "شكراً لتواصلك معنا.",
};

export default { en, ar };
