import React, { createContext, useContext, useEffect, useState } from "react";

const translations = {
  en: {
    dir: "ltr",
    brand: "Al Bayan",
    brandFull: "Al Bayan Advocates & Legal Consultants",
    nav: { practice: "Practice", firm: "The Firm", team: "Counsel", contact: "Consultation", admin: "Admin", book: "Book Consultation" },
    hero: {
      kicker: "Advocates & Legal Consultants · UAE",
      line1: "The weight of",
      line2: "the law,",
      line3: "with the edge",
      line4: "of the desert.",
      sub: "A premier Emirati law firm counselling enterprises and individuals across Dubai, Abu Dhabi and the wider Gulf — where precision meets authority.",
      cta: "Request a Consultation",
      cta2: "Explore Practice",
    },
    marquee: "JUSTICE · PRECISION · AUTHORITY · العدالة · الدقة · السلطة · DISCRETION · التميّز · ",
    practice: {
      label: "Practice Areas",
      title: "Counsel across every jurisdiction that matters.",
      areas: {
        corporate: { t: "Corporate & Commercial", d: "Mergers, acquisitions, governance and cross-border structuring for the region's most ambitious enterprises." },
        real_estate: { t: "Real Estate", d: "Freehold acquisitions, off-plan disputes, RERA compliance and landmark development projects." },
        family: { t: "Family Law", d: "Discreet counsel on marriage, custody, inheritance and Sharia estate matters for residents and expatriates." },
        criminal: { t: "Criminal Defence", d: "Robust representation before UAE courts, from investigation through appeal, with unwavering discretion." },
        immigration: { t: "Immigration", d: "Golden visas, residency, corporate mobility and citizenship pathways handled end to end." },
        arbitration: { t: "Arbitration", d: "DIAC, ADGM and ICC arbitration — resolving high-value disputes with strategic clarity." },
      },
    },
    manifesto: {
      label: "The Firm",
      title: "We do not chase cases. We build certainty.",
      chapters: [
        { n: "01", t: "Rooted in the Emirates", d: "Two decades advising within the UAE's legal fabric — fluent in federal law, free-zone regimes and the customs of the Gulf." },
        { n: "02", t: "Precision over volume", d: "Every mandate is led by a partner. We take fewer matters, and we win the ones we take." },
        { n: "03", t: "Absolute discretion", d: "Reputations are fragile. We protect ours by protecting yours — with confidentiality treated as sacred." },
      ],
    },
    team: {
      label: "Counsel",
      title: "The advocates behind the verdict.",
      members: [
        { name: "Khalid Al Bayan", role: "Founding Partner · Litigation", bio: "30+ years before the UAE Federal Supreme Court." },
        { name: "Layla Al Nuaimi", role: "Partner · Corporate", bio: "Cross-border M&A and sovereign advisory." },
        { name: "Omar Rahmani", role: "Partner · Arbitration", bio: "DIAC & ICC accredited arbitrator." },
      ],
    },
    stats: {
      items: [
        { v: "20+", l: "Years of practice" },
        { v: "1,400+", l: "Matters resolved" },
        { v: "94%", l: "Success rate" },
        { v: "7", l: "Emirates served" },
      ],
    },
    testimonials: {
      label: "Testimony",
      title: "Trusted where it counts.",
      items: [
        { q: "Al Bayan handled our regional acquisition with a precision that made a complex deal feel effortless.", a: "CEO, DIFC-listed Group" },
        { q: "In a sensitive family matter, their discretion and humanity were beyond anything I expected.", a: "Private Client, Abu Dhabi" },
        { q: "They didn't just win the arbitration — they protected our reputation throughout.", a: "Managing Director, Construction" },
      ],
    },
    booking: {
      label: "Consultation",
      title: "Begin with a confidential conversation.",
      sub: "Share the essentials of your matter. A partner will respond within one business day.",
      name: "Full name", email: "Email address", phone: "Phone number",
      area: "Practice area", date: "Preferred date", time: "Preferred time",
      message: "Tell us about your matter",
      selectArea: "Select a practice area",
      selectTime: "Select a time",
      submit: "Request Consultation",
      submitting: "Sending…",
      success: "Thank you. A member of our counsel will contact you shortly.",
      error: "Something went wrong. Please try again.",
      required: "Please complete all required fields.",
    },
    footer: {
      tag: "Advocates & Legal Consultants",
      offices: "Offices", dubai: "Dubai · DIFC", abudhabi: "Abu Dhabi · Al Maryah",
      contact: "Contact", nav: "Navigate",
      rights: "All rights reserved.",
    },
    admin: {
      login: "Admin Access", email: "Email", password: "Password", signin: "Sign in", signingin: "Signing in…",
      dashboard: "Consultations", logout: "Logout",
      total: "Total", new: "New", contacted: "Contacted", scheduled: "Scheduled", closed: "Closed",
      filter: "Filter", all: "All",
      colName: "Client", colArea: "Area", colContact: "Contact", colDate: "Preferred", colStatus: "Status", colActions: "",
      empty: "No consultations yet.", delete: "Delete", loginError: "Invalid email or password",
    },
    times: ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"],
  },
  ar: {
    dir: "rtl",
    brand: "البيان",
    brandFull: "البيان للمحاماة والاستشارات القانونية",
    nav: { practice: "التخصصات", firm: "المكتب", team: "المستشارون", contact: "استشارة", admin: "الإدارة", book: "احجز استشارة" },
    hero: {
      kicker: "محامون ومستشارون قانونيون · الإمارات",
      line1: "ثِقَل القانون،",
      line2: "بحِدّة",
      line3: "الصحراء",
      line4: "ورجاحتها.",
      sub: "مكتب محاماة إماراتي رائد يقدّم المشورة للمؤسسات والأفراد في دبي وأبوظبي والخليج — حيث تلتقي الدقة بالسلطة.",
      cta: "اطلب استشارة",
      cta2: "استكشف التخصصات",
    },
    marquee: "العدالة · الدقة · السلطة · JUSTICE · PRECISION · AUTHORITY · التميّز · الخصوصية · ",
    practice: {
      label: "مجالات التخصص",
      title: "مشورة في كل اختصاص يهمّك.",
      areas: {
        corporate: { t: "الشركات والتجارة", d: "الاندماج والاستحواذ والحوكمة والهيكلة العابرة للحدود لأكثر المؤسسات طموحًا." },
        real_estate: { t: "العقارات", d: "التملك الحر ونزاعات البيع على الخارطة والامتثال لـ ريرا والمشاريع الكبرى." },
        family: { t: "قانون الأسرة", d: "مشورة سرّية في الزواج والحضانة والميراث وقضايا التركات وفق الشريعة." },
        criminal: { t: "الدفاع الجنائي", d: "تمثيل قوي أمام المحاكم الإماراتية من التحقيق حتى الاستئناف بسرّية تامة." },
        immigration: { t: "الهجرة والإقامة", d: "التأشيرة الذهبية والإقامة والتنقل المؤسسي ومسارات الجنسية بالكامل." },
        arbitration: { t: "التحكيم", d: "تحكيم DIAC وADGM وICC — لحل النزاعات عالية القيمة بوضوح استراتيجي." },
      },
    },
    manifesto: {
      label: "المكتب",
      title: "نحن لا نلاحق القضايا، بل نصنع اليقين.",
      chapters: [
        { n: "٠١", t: "متجذّرون في الإمارات", d: "عقدان من المشورة داخل النسيج القانوني الإماراتي — إلمام بالقانون الاتحادي وأنظمة المناطق الحرة وأعراف الخليج." },
        { n: "٠٢", t: "الدقة قبل الكمّ", d: "كل قضية يقودها شريك. نتولى قضايا أقل، ونكسب ما نتولاه." },
        { n: "٠٣", t: "خصوصية مطلقة", d: "السمعة هشّة. نحمي سمعتنا بحماية سمعتك — والسرّية عندنا مقدّسة." },
      ],
    },
    team: {
      label: "المستشارون",
      title: "المحامون خلف الحُكم.",
      members: [
        { name: "خالد البيان", role: "شريك مؤسس · التقاضي", bio: "أكثر من ٣٠ عامًا أمام المحكمة الاتحادية العليا." },
        { name: "ليلى النعيمي", role: "شريك · الشركات", bio: "اندماجات عابرة للحدود واستشارات سيادية." },
        { name: "عمر رحماني", role: "شريك · التحكيم", bio: "محكّم معتمد لدى DIAC وICC." },
      ],
    },
    stats: {
      items: [
        { v: "+٢٠", l: "عامًا من الممارسة" },
        { v: "+١٤٠٠", l: "قضية محلولة" },
        { v: "٩٤٪", l: "نسبة النجاح" },
        { v: "٧", l: "إمارات نخدمها" },
      ],
    },
    testimonials: {
      label: "شهادات",
      title: "موثوقون حيث يهمّ الأمر.",
      items: [
        { q: "تولّى البيان استحواذنا الإقليمي بدقة جعلت صفقة معقدة تبدو سهلة.", a: "الرئيس التنفيذي، مجموعة مدرجة" },
        { q: "في قضية أسرية حساسة، كانت خصوصيتهم وإنسانيتهم تفوق كل توقعاتي.", a: "عميل خاص، أبوظبي" },
        { q: "لم يكسبوا التحكيم فحسب، بل حموا سمعتنا طوال الطريق.", a: "مدير عام، مقاولات" },
      ],
    },
    booking: {
      label: "استشارة",
      title: "ابدأ بمحادثة سرّية.",
      sub: "شاركنا تفاصيل قضيتك الأساسية. سيرد عليك أحد الشركاء خلال يوم عمل واحد.",
      name: "الاسم الكامل", email: "البريد الإلكتروني", phone: "رقم الهاتف",
      area: "مجال التخصص", date: "التاريخ المفضّل", time: "الوقت المفضّل",
      message: "أخبرنا عن قضيتك",
      selectArea: "اختر مجال التخصص",
      selectTime: "اختر الوقت",
      submit: "اطلب استشارة",
      submitting: "جارٍ الإرسال…",
      success: "شكرًا لك. سيتواصل معك أحد مستشارينا قريبًا.",
      error: "حدث خطأ ما. حاول مرة أخرى.",
      required: "يرجى إكمال جميع الحقول المطلوبة.",
    },
    footer: {
      tag: "محامون ومستشارون قانونيون",
      offices: "المكاتب", dubai: "دبي · مركز دبي المالي", abudhabi: "أبوظبي · المارية",
      contact: "تواصل", nav: "تصفّح",
      rights: "جميع الحقوق محفوظة.",
    },
    admin: {
      login: "دخول الإدارة", email: "البريد", password: "كلمة المرور", signin: "تسجيل الدخول", signingin: "جارٍ الدخول…",
      dashboard: "الاستشارات", logout: "خروج",
      total: "الإجمالي", new: "جديد", contacted: "تم التواصل", scheduled: "مجدول", closed: "مغلق",
      filter: "تصفية", all: "الكل",
      colName: "العميل", colArea: "التخصص", colContact: "التواصل", colDate: "المفضّل", colStatus: "الحالة", colActions: "",
      empty: "لا توجد استشارات بعد.", delete: "حذف", loginError: "بريد أو كلمة مرور غير صحيحة",
    },
    times: ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"],
  },
};

const LanguageContext = createContext(null);

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(() => localStorage.getItem("lang") || "en");
  useEffect(() => {
    const dir = translations[lang].dir;
    document.documentElement.setAttribute("dir", dir);
    document.documentElement.setAttribute("lang", lang);
    localStorage.setItem("lang", lang);
  }, [lang]);
  const toggle = () => setLang((l) => (l === "en" ? "ar" : "en"));
  return (
    <LanguageContext.Provider value={{ lang, setLang, toggle, t: translations[lang], isRTL: lang === "ar" }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLang = () => useContext(LanguageContext);
export const PRACTICE_KEYS = ["corporate", "real_estate", "family", "criminal", "immigration", "arbitration"];
