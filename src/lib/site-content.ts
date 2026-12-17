export interface StatCardItem {
  value: string;
  labelAr: string;
  labelEn: string;
}

export interface ServiceCardItem {
  badge: string;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  img: string;
}

export interface FeatureCardItem {
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
}

export interface WorkCardItem {
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
  img: string;
}

export interface CalcCrewOption {
  id: string;
  nameAr: string;
  nameEn: string;
  unitPrice: number;
  maxQty: number;
}

export interface CalcPackageItem {
  id: string;
  badgeAr: string;
  badgeEn: string;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  price: number;
}

export interface CalcAddonItem {
  id: string;
  nameAr: string;
  nameEn: string;
  price: number;
}

export interface CalculatorConfig {
  currency: string;
  discountPercent: number;
  offerBannerAr: string;
  offerBannerEn: string;
  crewOptions: CalcCrewOption[];
  packages: CalcPackageItem[];
  addons: CalcAddonItem[];
}

export interface SiteContentConfig {
  hero: {
    brandAr: string;
    brandEn: string;
    sloganAr: string;
    sloganEn: string;
    titleLine1Ar: string;
    titleLine1En: string;
    titleLine2Ar: string;
    titleLine2En: string;
    descAr: string;
    descEn: string;
    ctaPrimaryAr: string;
    ctaPrimaryEn: string;
    ctaSecondaryAr: string;
    ctaSecondaryEn: string;
    imageUrl: string;
    badgeCaptionAr: string;
    badgeCaptionEn: string;
    stats: StatCardItem[];
  };
  servicesHeading: {
    eyebrowAr: string;
    eyebrowEn: string;
    titleAr: string;
    titleEn: string;
    highlightAr: string;
    highlightEn: string;
  };
  services: ServiceCardItem[];
  featuresHeading: {
    titleAr: string;
    titleEn: string;
    highlightAr: string;
    highlightEn: string;
  };
  features: FeatureCardItem[];
  worksHeading: {
    eyebrowAr: string;
    eyebrowEn: string;
    titleAr: string;
    titleEn: string;
  };
  works: WorkCardItem[];
  portal: {
    badgeAr: string;
    badgeEn: string;
    titleAr: string;
    titleEn: string;
    descAr: string;
    descEn: string;
    imageUrl: string;
  };
  partners: string[];
  about: {
    eyebrowAr: string;
    eyebrowEn: string;
    titleAr: string;
    titleEn: string;
    storyAr: string;
    storyEn: string;
    imageUrl: string;
    captionAr: string;
    captionEn: string;
  };
  footer: {
    taglineAr: string;
    taglineEn: string;
    copyrightAr: string;
    copyrightEn: string;
    locationAr: string;
    locationEn: string;
  };
  calculator?: CalculatorConfig;
}

export const DEFAULT_CALCULATOR: CalculatorConfig = {
  currency: "$",
  discountPercent: 0,
  offerBannerAr: "عرض الموسم: اطلب باقتك الآن واحصل على استشارة إنتاجية مجانية",
  offerBannerEn: "Season Offer: Book now and get a free production consultation",
  crewOptions: [
    { id: "video_static", nameAr: "مصور فيديو ثابت (كاميرا 4K)", nameEn: "Static Video Camera (4K)", unitPrice: 120, maxQty: 6 },
    { id: "video_gimbal", nameAr: "مصور فيديو متحرك (جيمبل)", nameEn: "Gimbal Moving Video Operator", unitPrice: 150, maxQty: 6 },
    { id: "drone", nameAr: "مصور درون (تصوير جوي 4K)", nameEn: "4K Aerial Drone Operator", unitPrice: 180, maxQty: 4 },
    { id: "reels", nameAr: "مصور ريلز وسوشل ميديا", nameEn: "Social Reels Videographer", unitPrice: 100, maxQty: 5 },
    { id: "photo", nameAr: "مصور فوتوغرافي", nameEn: "Still Photographer", unitPrice: 90, maxQty: 8 },
  ],
  packages: [
    {
      id: "pkg_silver",
      badgeAr: "الأكثر طلباً",
      badgeEn: "Popular",
      nameAr: "الباقة الفضية للتغطية",
      nameEn: "Silver Coverage Package",
      descAr: "1 مصور فيديو متحرك (جيمبل) + 1 مصور فوتوغرافي + مونتاج ملخص احترافي",
      descEn: "1 Gimbal Videographer + 1 Photographer + Highlight Edit",
      price: 290,
    },
    {
      id: "pkg_gold",
      badgeAr: "VIP متكاملة",
      badgeEn: "VIP Full",
      nameAr: "الباقة الذهبية VIP",
      nameEn: "Golden VIP Package",
      descAr: "2 فيديو (ثابت + جيمبل) + مصور درون 4K + مصور ريلز + 2 فوتوغراف + بوابة أرشيف",
      descEn: "2 Video (Static + Gimbal) + 4K Drone + Reels + 2 Photo + Cloud Portal",
      price: 650,
    },
    {
      id: "pkg_grad",
      badgeAr: "لحفلات التخرج",
      badgeEn: "Graduations",
      nameAr: "باقة التخرج والأرشيف الذكي",
      nameEn: "Graduation & Smart Vault",
      descAr: "تغطية متعددة الكاميرات + فرز مجلد لكل خريج + رموز دخول + تحقق بالسيلفي AI",
      descEn: "Multi-cam coverage + per-student folders + QR codes + AI Selfie portal",
      price: 520,
    },
  ],
  addons: [
    { id: "portal_qr", nameAr: "بوابة أرشيف سحابي + رموز QR", nameEn: "Cloud Vault + QR Codes", price: 80 },
    { id: "fast_reels", nameAr: "تسليم ريلز سريع خلال 24 ساعة", nameEn: "24h Express Reels Delivery", price: 60 },
    { id: "album_print", nameAr: "ألبوم مطبوع فاخر", nameEn: "Luxury Printed Album", price: 110 },
  ],
};

export const DEFAULT_SITE_CONTENT: SiteContentConfig = {
  hero: {
    brandAr: "فوتو ميديا · عدن",
    brandEn: "PHOTO MEDIA · ADEN",
    sloganAr: "الصورة تحكي القصة",
    sloganEn: "The Frame Tells the Story",
    titleLine1Ar: "تغطية سينمائية وإنتاج إبداعي",
    titleLine1En: "Cinematic Coverage & Creative Production",
    titleLine2Ar: "يصنع أثراً لا يُنسى.",
    titleLine2En: "Crafted to Last.",
    descAr:
      "فريق متكامل في عدن لتغطية الفعاليات والأعراس وحفلات التخرج والمؤتمرات والافتتاحات، الإعلانات التجارية، برامج السوشل ميديا والتلفزيون، إنتاج الفيديو والموشن جرافيك والصوت والتصميم الجرافيكي — مع بوابة أرشيف سحابي آمن لعملائنا.",
    descEn:
      "Full-service production studio in Aden for events, weddings, graduations, conferences, commercials, TV & social shows, 4K video, motion graphics, audio, and a private cloud archive for every client.",
    ctaPrimaryAr: "احسب تكلفة مشروعك ←",
    ctaPrimaryEn: "Estimate Project Quote →",
    ctaSecondaryAr: "بوابة أرشيف العملاء",
    ctaSecondaryEn: "Client Archive Portal",
    imageUrl: "/portfolio/hero-new.jpg",
    badgeCaptionAr: "استوديو فوتوميديا — عدن",
    badgeCaptionEn: "Photomedia Studio — Aden",
    stats: [
      { value: "14", labelAr: "خدمة متكاملة", labelEn: "Services" },
      { value: "71+", labelAr: "خريج مؤرشف", labelEn: "Graduates" },
      { value: "156+", labelAr: "صورة تفاصيل", labelEn: "Detail Shots" },
      { value: "100%", labelAr: "أرشيف خاص", labelEn: "Private Vault" },
    ],
  },
  servicesHeading: {
    eyebrowAr: "خدماتنا الـ 14",
    eyebrowEn: "ALL 14 SERVICES",
    titleAr: "منظومة إنتاج متكاملة",
    titleEn: "Complete Production Suite",
    highlightAr: " بكاروسيل 3D أفقي",
    highlightEn: " in 3D Horizontal Carousel",
  },
  services: [
    {
      badge: "01 · EVENTS",
      nameAr: "تغطية الفعاليات والمناسبات",
      nameEn: "Events & Occasions",
      descAr: "تغطية احترافية شاملة للفعاليات الكبرى والمناسبات الخاصة والعامة بعدة كاميرات وأرشيف منظم.",
      descEn: "Multi-camera coverage for flagship public and private events with organized cloud delivery.",
      img: "/portfolio/services/events.jpg",
    },
    {
      badge: "02 · WEDDINGS",
      nameAr: "أعراس",
      nameEn: "Luxury Weddings",
      descAr: "توثيق فاخر لحفلات الزفاف بأسلوب سينمائي راقٍ وخصوصية قصوى مع رمز دخول عائلي خاص.",
      descEn: "Refined cinematic wedding documentation with strict privacy and encrypted family delivery.",
      img: "/portfolio/services/weddings.jpg",
    },
    {
      badge: "03 · GRADUATIONS",
      nameAr: "حفلات تخرج",
      nameEn: "Graduations",
      descAr: "تغطية كاملة لدفع التخرج مع مجلد ورمز دخول مستقل لكل خريج وصلاحيات للتفاصيل والتكريم العام.",
      descEn: "Complete graduation coverage with personal student folders, access codes, and shared honors.",
      img: "/portfolio/services/graduations.jpg",
    },
    {
      badge: "04 · CONFERENCES",
      nameAr: "مؤتمرات",
      nameEn: "Conferences",
      descAr: "تصوير وتوثيق المؤتمرات والملتقيات الرسمية مع تغطية متعددة الزوايا وتسليم إعلامي سريع.",
      descEn: "Official summit and conference filming with multi-angle setups and rapid press delivery.",
      img: "/portfolio/services/conferences.jpg",
    },
    {
      badge: "05 · WORKSHOPS",
      nameAr: "ورش",
      nameEn: "Workshops",
      descAr: "توثيق الورش التدريبية والدورات التفاعلية بلقطات احترافية تبرز التفاعل والمحتوى التدريبي.",
      descEn: "Documentary coverage for interactive training workshops highlighting learning moments.",
      img: "/portfolio/services/workshops.jpg",
    },
    {
      badge: "06 · OPENINGS",
      nameAr: "افتتاحات",
      nameEn: "Grand Openings",
      descAr: "تغطية افتتاحات الشركات والمشاريع والمحلات بأسلوب بصري جذّاب يعزز انطلاقة العلامة التجارية.",
      descEn: "Dynamic visual launch coverage for stores, companies, and flagship venues.",
      img: "/portfolio/services/openings.jpg",
    },
    {
      badge: "07 · COMMERCIALS",
      nameAr: "إعلانات تجارية",
      nameEn: "Commercial Ads",
      descAr: "تصوير وإخراج إعلانات تجارية ومنتجات بإضاءة استوديو احترافية ترفع قيمة علامتك ومبيعاتك.",
      descEn: "Studio-lit commercial films and luxury product shoots engineered for brand growth.",
      img: "/portfolio/services/commercials.jpg",
    },
    {
      badge: "08 · PROJECTS",
      nameAr: "توثيق المشاريع",
      nameEn: "Project Documentation",
      descAr: "توثيق بصري دقيق لمراحل تنفيذ المشاريع الميدانية والهندسية والتنموية بأعلى معايير الجودة.",
      descEn: "Detailed field and aerial documentation of engineering and development milestones.",
      img: "/portfolio/services/projects.jpg",
    },
    {
      badge: "09 · BROADCAST",
      nameAr: "برامج سوشل ميديا وتلفزيون ومقابلات",
      nameEn: "Social, TV & Interviews",
      descAr: "إنتاج وتصوير برامج البودكاست والمقابلات التلفزيونية ومحتوى السوشل ميديا بإعداد صوتي وبصري متكامل.",
      descEn: "Full broadcast and podcast studio production for TV shows, interviews, and social series.",
      img: "/portfolio/services/tv-interviews.jpg",
    },
    {
      badge: "10 · CAMPAIGNS",
      nameAr: "إدارة الحملات الإعلانية",
      nameEn: "Ad Campaign Management",
      descAr: "تخطيط وتنفيذ وإدارة الحملات الإعلانية الرقمية المموّلة للوصول الدقيق للجمهور المستهدف.",
      descEn: "Strategic planning and execution of targeted digital advertising campaigns.",
      img: "/portfolio/services/campaigns.jpg",
    },
    {
      badge: "11 · VIDEO 4K",
      nameAr: "خدمات إنتاج الفيديو",
      nameEn: "Video Production",
      descAr: "إنتاج الفيديو المتكامل من الفكرة والسيناريو والتصوير بدقة 4K حتى المونتاج والتلوين السينمائي.",
      descEn: "End-to-end 4K video production from script and filming to editing and ACEScct color grading.",
      img: "/portfolio/services/video-production.jpg",
    },
    {
      badge: "12 · MOTION",
      nameAr: "خدمات الموشن جرافيك",
      nameEn: "Motion Graphics",
      descAr: "تصميم وتحريك فيديوهات موشن جرافيك إبداعية وشعارات متحركة تشرح خدماتك بأسلوب مشوّق.",
      descEn: "Creative 2D/3D motion graphics and animated brand intros that explain clearly.",
      img: "/portfolio/services/motion-graphics.jpg",
    },
    {
      badge: "13 · AUDIO",
      nameAr: "خدمات الإنتاج الصوتي",
      nameEn: "Audio Production",
      descAr: "تسجيل وهندسة الصوت والتعليق الصوتي والمؤثرات السمعية بجودة بث احترافية داخل الاستوديو.",
      descEn: "Broadcast-grade voiceover recording, sound design, and studio audio mastering.",
      img: "/portfolio/services/audio-production.jpg",
    },
    {
      badge: "14 · DESIGN",
      nameAr: "خدمات التصميم الجرافيكي",
      nameEn: "Graphic Design",
      descAr: "تصميم الهويات البصرية والمنشورات الإعلانية والمطبوعات بلمسة فنية متناسقة مع هوية مشروعك.",
      descEn: "Visual brand identities, campaign kits, and print design crafted with precision.",
      img: "/portfolio/services/graphic-design.jpg",
    },
  ],
  featuresHeading: {
    titleAr: "لماذا يختارنا العملاء",
    titleEn: "Why Clients Choose",
    highlightAr: " في كل مناسبة كبرى؟",
    highlightEn: " Photo Media?",
  },
  features: [
    {
      titleAr: "تنظيم وأرشفة ذكية لكل عميل",
      titleEn: "Smart Per-Client Archiving",
      descAr: "مجلدات مقسمة تلقائياً مع رموز دخول فردية وبطاقات QR وصلاحيات دقيقة للمجلدات المشتركة.",
      descEn: "Structured folders with individual access codes, QR cards, and granular shared folder permissions.",
    },
    {
      titleAr: "معايير بث وصوت وتلوين ACEScct",
      titleEn: "Broadcast Audio & ACEScct Color",
      descAr: "هندسة صوت احترافية وتلوين سينمائي متسق يضمن خروج كل فيلم وإعلان بأعلى جودة عرض.",
      descEn: "Studio audio engineering and cinema color grading ensuring consistent luxury quality.",
    },
    {
      titleAr: "فريق ميداني متعدد الكاميرات",
      titleEn: "Multi-Cam Field Crew",
      descAr: "تغطية متزامنة من عدة زوايا مع إضاءة استوديو متنقلة وتصوير جوي 4K لعدم تفويت أي لحظة.",
      descEn: "Synchronized multi-angle filming with mobile lighting and 4K aerial coverage.",
    },
  ],
  worksHeading: {
    eyebrowAr: "معرض الأعمال",
    eyebrowEn: "PORTFOLIO SHOWCASE",
    titleAr: "مختارات من أحدث إنتاجاتنا",
    titleEn: "Selected Recent Productions",
  },
  works: [
    { titleAr: "حملة معمارية 4K", titleEn: "Architectural Film 4K", subAr: "إخراج سينمائي", subEn: "Cinema Production", img: "/portfolio/work-arch.jpg" },
    { titleAr: "إعلان تجاري سينمائي", titleEn: "Commercial Cinema Ad", subAr: "إضاءة استوديو", subEn: "Studio Lighting", img: "/portfolio/work-comm.jpg" },
    { titleAr: "جلسة تصوير أزياء", titleEn: "Fashion Editorial", subAr: "تصوير احترافي", subEn: "Editorial Shoot", img: "/portfolio/work-fashion.jpg" },
    { titleAr: "تصوير منتجات فاخرة", titleEn: "Luxury Product Shoot", subAr: "تلوين ACEScct", subEn: "ACEScct Color", img: "/portfolio/work-product.jpg" },
  ],
  portal: {
    badgeAr: "بوابة العملاء السحابية",
    badgeEn: "CLIENT CLOUD PORTAL",
    titleAr: "أرشيفك الخاص… برمز دخول لك وحدك.",
    titleEn: "Your Private Archive… Unlocked Only for You.",
    descAr:
      "فعّل رمزك لأول مرة بالاسم ورقم الهاتف، تصفّح صورك وفيديوهاتك بدقة 4K، اختر صورك المفضلة للألبوم، واحصل على صلاحيات مجلد التفاصيل والتكريم العام بإدارة كاملة من فريق فوتوميديا.",
    descEn:
      "Activate your code on first login with your name & phone, browse 4K photos and videos, select album favorites, and access shared folders managed by Photomedia.",
    imageUrl: "/3d/cloud-vault.jpg",
  },
  partners: [
    "جامعة عدن — كلية الحاسب الآلي",
    "استوديو فوتوميديا عدن",
    "مؤتمرات وفعاليات عدن",
    "علامات تجارية وإعلانية",
  ],
  about: {
    eyebrowAr: "من نحن",
    eyebrowEn: "ABOUT US",
    titleAr: "فريق شغوف بتحويل كل لحظة إلى قصة بصرية خالدة",
    titleEn: "A team dedicated to turning every moment into a timeless visual story",
    storyAr:
      "نجمع بين خبرة الإخراج السينمائي، وأحدث معدات التصوير والإضاءة والصوت في عدن، ومنظومة أرشفة سحابية خاصة تمنح كل عميل وخريج تجربة تسليم احترافية غير مسبوقة.",
    storyEn:
      "We combine cinema direction, modern lighting & audio gear in Aden, and a bespoke cloud archiving platform delivering an unmatched client experience.",
    imageUrl: "/portfolio/about-new.jpg",
    captionAr: "فريق فوتوميديا الإبداعي",
    captionEn: "Photomedia Creative Crew",
  },
  footer: {
    taglineAr: "فوتو ميديا — عدن، اليمن. الصورة تحكي القصة.",
    taglineEn: "Photo Media — Aden, Yemen. A Frame. A Story.",
    copyrightAr: "© 2026 فوتوميديا — عدن، اليمن. جميع الحقوق محفوظة.",
    copyrightEn: "© 2026 Photomedia — Aden, Yemen. All rights reserved.",
    locationAr: "عدن · اليمن",
    locationEn: "ADEN · YEMEN",
  },
  calculator: DEFAULT_CALCULATOR,
};

export function normalizeSiteContent(raw?: string): SiteContentConfig {
  if (!raw) return DEFAULT_SITE_CONTENT;
  try {
    const p = JSON.parse(raw) as Partial<SiteContentConfig>;
    return {
      hero: {
        ...DEFAULT_SITE_CONTENT.hero,
        ...(p.hero || {}),
        stats:
          Array.isArray(p.hero?.stats) && p.hero.stats.length > 0
            ? p.hero.stats
            : DEFAULT_SITE_CONTENT.hero.stats,
      },
      servicesHeading: {
        ...DEFAULT_SITE_CONTENT.servicesHeading,
        ...(p.servicesHeading || {}),
      },
      services:
        Array.isArray(p.services) && p.services.length > 0
          ? p.services
          : DEFAULT_SITE_CONTENT.services,
      featuresHeading: {
        ...DEFAULT_SITE_CONTENT.featuresHeading,
        ...(p.featuresHeading || {}),
      },
      features:
        Array.isArray(p.features) && p.features.length > 0
          ? p.features
          : DEFAULT_SITE_CONTENT.features,
      worksHeading: {
        ...DEFAULT_SITE_CONTENT.worksHeading,
        ...(p.worksHeading || {}),
      },
      works:
        Array.isArray(p.works) && p.works.length > 0
          ? p.works
          : DEFAULT_SITE_CONTENT.works,
      portal: {
        ...DEFAULT_SITE_CONTENT.portal,
        ...(p.portal || {}),
      },
      partners:
        Array.isArray(p.partners) && p.partners.length > 0
          ? p.partners
          : DEFAULT_SITE_CONTENT.partners,
      about: {
        ...DEFAULT_SITE_CONTENT.about,
        ...(p.about || {}),
      },
      footer: {
        ...DEFAULT_SITE_CONTENT.footer,
        ...(p.footer || {}),
      },
      calculator: {
        ...DEFAULT_CALCULATOR,
        ...(p.calculator || {}),
        crewOptions:
          Array.isArray(p.calculator?.crewOptions) && p.calculator.crewOptions.length > 0
            ? p.calculator.crewOptions
            : DEFAULT_CALCULATOR.crewOptions,
        packages:
          Array.isArray(p.calculator?.packages) && p.calculator.packages.length > 0
            ? p.calculator.packages
            : DEFAULT_CALCULATOR.packages,
        addons:
          Array.isArray(p.calculator?.addons) && p.calculator.addons.length > 0
            ? p.calculator.addons
            : DEFAULT_CALCULATOR.addons,
      },
    };
  } catch {
    return DEFAULT_SITE_CONTENT;
  }
}
