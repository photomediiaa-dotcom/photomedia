"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUp, Globe, Play, X } from "lucide-react";
import { Navbar, type NavSectionItem } from "./Navbar";
import { useLang } from "./LanguageProvider";
import { DEFAULT_CALCULATOR, DEFAULT_SITE_CONTENT, type SiteContentConfig } from "@/lib/site-content";

export interface ContactItem {
  label: string;
  value: string;
  url: string;
}

export interface PublishedReview {
  id: number;
  author_name: string;
  author_role: string;
  stars: number;
  comment: string;
}

interface HomeClientProps {
  splashEnabled: boolean;
  reviewsVisible?: boolean;
  sections: NavSectionItem[];
  contacts: ContactItem[];
  reviews: PublishedReview[];
  content?: SiteContentConfig;
  studentCount: number;
  detailsCount: number;
  whatsappClean: string;
  instagramUrl: string;
}

function SocialChannelIcon({ label, url }: { label: string; url: string }) {
  const key = `${label} ${url}`.toLowerCase();
  if (key.includes("whats") || key.includes("wa.me") || key.includes("واتس")) {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M12.03 2C6.5 2 2 6.48 2 12c0 1.97.57 3.8 1.56 5.35L2 22l4.8-1.52A9.96 9.96 0 0 0 12.03 22C17.56 22 22 17.52 22 12S17.56 2 12.03 2Zm5.8 14.12c-.24.68-1.42 1.3-1.97 1.38-.5.08-1.15.11-1.85-.11-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.28-5.06-4.48-.15-.2-1.21-1.61-1.21-3.07s.76-2.18 1.03-2.48c.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.38-.44.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.66 2.06 1.14 1.02 2.1 1.34 2.4 1.49.3.15.47.13.65-.07.18-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.49.22.57.34.07.13.07.72-.17 1.4Z" />
      </svg>
    );
  }
  if (key.includes("insta") || key.includes("انست")) {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M7.8 2h8.4A5.8 5.8 0 0 1 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8A5.8 5.8 0 0 1 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2Zm0 2A3.8 3.8 0 0 0 4 7.8v8.4A3.8 3.8 0 0 0 7.8 20h8.4a3.8 3.8 0 0 0 3.8-3.8V7.8A3.8 3.8 0 0 0 16.2 4H7.8Zm4.2 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.25-3.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5Z" />
      </svg>
    );
  }
  if (key.includes("tiktok") || key.includes("تيك")) {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07Z" />
      </svg>
    );
  }
  if (key.includes("facebook") || key.includes("fb.com") || key.includes("فيس")) {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.87.24-1.46 1.5-1.46h1.6V5a21.5 21.5 0 0 0-2.34-.12c-2.31 0-3.9 1.41-3.9 4v2.12H7.7v3h2.66v8h3.14Z" />
      </svg>
    );
  }
  if (key.includes("youtube") || key.includes("youtu.be") || key.includes("يوتيوب")) {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.12C19.55 3.6 12 3.6 12 3.6s-7.55 0-9.4.48A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.12c1.85.48 9.4.48 9.4.48s7.55 0 9.4-.48a3 3 0 0 0 2.1-2.12A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
      </svg>
    );
  }
  if (key.includes("twitter") || key.includes("x.com") || key.includes("إكس")) {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    );
  }
  return <Globe className="h-4 w-4" aria-hidden="true" />;
}

interface ServiceItem {
  badge: string;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  img: string;
}

const SERVICES_14: ServiceItem[] = [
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
];

const WORKS = [
  { titleAr: "حملة معمارية 4K", titleEn: "Architectural Film 4K", subAr: "إخراج سينمائي", subEn: "Cinema Production", img: "/portfolio/work-arch.jpg" },
  { titleAr: "إعلان تجاري سينمائي", titleEn: "Commercial Cinema Ad", subAr: "إضاءة استوديو", subEn: "Studio Lighting", img: "/portfolio/work-comm.jpg" },
  { titleAr: "جلسة تصوير أزياء", titleEn: "Fashion Editorial", subAr: "تصوير احترافي", subEn: "Editorial Shoot", img: "/portfolio/work-fashion.jpg" },
  { titleAr: "تصوير منتجات فاخرة", titleEn: "Luxury Product Shoot", subAr: "تلوين ACEScct", subEn: "ACEScct Color", img: "/portfolio/work-product.jpg" },
];

const CARD_THEMES = [
  "from-[#ff6b00]/28 via-[#111015]/88 to-[#8b35f6]/28",
  "from-[#e05030]/28 via-[#111015]/88 to-[#ff8533]/25",
  "from-[#8b35f6]/28 via-[#111015]/88 to-[#ff6b00]/25",
  "from-[#3b82f6]/24 via-[#111015]/88 to-[#8b35f6]/28",
  "from-[#10b981]/22 via-[#111015]/88 to-[#ff6b00]/25",
  "from-[#f59e0b]/24 via-[#111015]/88 to-[#8b35f6]/28",
];

const AUTOPLAY_MS = 5000;

export function HomeClient({
  splashEnabled,
  reviewsVisible = true,
  sections,
  contacts,
  reviews,
  content = DEFAULT_SITE_CONTENT,
  whatsappClean,
  instagramUrl,
}: HomeClientProps) {
  const router = useRouter();
  const { lang, toggleLang, isEn, logoSrc } = useLang();
  const servicesList = content.services.length > 0 ? content.services : SERVICES_14;
  const featuresList = content.features.length > 0 ? content.features : DEFAULT_SITE_CONTENT.features;
  const worksList = content.works.length > 0 ? content.works : WORKS;
  const partnersList = content.partners.length > 0 ? content.partners : DEFAULT_SITE_CONTENT.partners;

  // LightSweepIntro state
  const [showSplash, setShowSplash] = useState(splashEnabled);
  const [splashExiting, setSplashExiting] = useState(false);

  // Scroll & Active Section & Plate
  const [activeSection, setActiveSection] = useState("hero");
  const [activePlate, setActivePlate] = useState<"top" | "services" | "works" | "portal">("top");
  const [showTop, setShowTop] = useState(false);
  const [tc, setTc] = useState("00:04:18:12");

  // Curved 3D Horizontal Carousel + Story Progress
  const [activeSvc3d, setActiveSvc3d] = useState(0);
  const [storyPct, setStoryPct] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const storyElapsedRef = useRef(0);
  const touchStartXRef = useRef(0);

  // Smooth Lightbox
  const [lightbox, setLightbox] = useState<{ img: string; title: string; desc: string } | null>(null);

  // Quote Calculator (Crew Steppers + Ready Packages + Addons + Currency & Discounts)
  const calcCfg = content.calculator ?? DEFAULT_CALCULATOR;
  const [calcTab, setCalcTab] = useState<"custom" | "packages">("custom");
  const [calcService, setCalcService] = useState(servicesList[0]?.nameAr || SERVICES_14[0].nameAr);
  const [selectedPkgId, setSelectedPkgId] = useState(calcCfg.packages[0]?.id || "");
  const [crewCounts, setCrewCounts] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    calcCfg.crewOptions.forEach((o, i) => {
      init[o.id] = i === 1 || i === 4 ? 1 : 0;
    });
    return init;
  });
  const [selectedAddons, setSelectedAddons] = useState<string[]>([calcCfg.addons[0]?.id || "portal_qr"]);

  // Subtle ambient cursor glow ref
  const cursorGlowRef = useRef<HTMLDivElement>(null);

  const secMap = new Map(sections.map((s) => [s.id, s]));
  const isVisible = (id: string) => secMap.get(id)?.visible !== false;

  const dismissSplash = useCallback(() => {
    setSplashExiting(true);
    window.setTimeout(() => {
      setShowSplash(false);
      setSplashExiting(false);
    }, 460);
  }, []);

  const replayIntro = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setSplashExiting(false);
    setShowSplash(true);
  };

  // LightSweepIntro auto-dismiss (1.95s) + Escape key
  useEffect(() => {
    if (!showSplash) return;
    const t = window.setTimeout(dismissSplash, 1950);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismissSplash();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [showSplash, dismissSplash]);

  // Escape key closes lightbox
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Responsive spread check
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener("resize", check, { passive: true });
    return () => window.removeEventListener("resize", check);
  }, []);

  // Live REC Timecode
  useEffect(() => {
    let f = 12;
    let s = 18;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      f = (f + 1) % 25;
      if (f === 0) s = (s + 1) % 60;
      setTc(`00:04:${String(s).padStart(2, "0")}:${String(f).padStart(2, "0")}`);
    }, 80);
    return () => window.clearInterval(id);
  }, []);

  // 5-second Story Progress Autoplay for Curved 3D Carousel (freezes on hover or Lightbox)
  useEffect(() => {
    const id = window.setInterval(() => {
      if (carouselPaused || document.hidden || lightbox) return;
      storyElapsedRef.current += 50;
      const pct = Math.min(100, (storyElapsedRef.current / AUTOPLAY_MS) * 100);
      setStoryPct(pct);
      if (storyElapsedRef.current >= AUTOPLAY_MS) {
        storyElapsedRef.current = 0;
        setStoryPct(0);
        setActiveSvc3d((prev) => (prev + 1) % servicesList.length);
      }
    }, 50);
    return () => window.clearInterval(id);
  }, [carouselPaused, lightbox, servicesList.length]);

  const goToService = (idx: number) => {
    storyElapsedRef.current = 0;
    setStoryPct(0);
    setActiveSvc3d((idx + servicesList.length) % servicesList.length);
  };

  // Scroll-Spy + Dynamic Backdrop Plates + 3D Section Reveal Observer
  useEffect(() => {
    const sectionIds = ["hero", "services", "features", "works", "portalshow", "calculator", "story", "contact"];
    const onScroll = () => {
      const y = window.scrollY;
      setShowTop(y > 550);
      setActivePlate(y < 700 ? "top" : y < 1700 ? "services" : y < 2900 ? "works" : "portal");

      let matched = "hero";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 180) {
          matched = id;
        }
      }
      setActiveSection(matched);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) en.target.classList.add("in-view");
        });
      },
      { threshold: 0.1 }
    );
    document.querySelectorAll(".scene-3d").forEach((el) => obs.observe(el));

    return () => {
      window.removeEventListener("scroll", onScroll);
      obs.disconnect();
    };
  }, []);

  // Subtle Ambient Cursor Glow (light & minimal)
  useEffect(() => {
    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let gx = mx;
    let gy = my;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (cursorGlowRef.current) {
        cursorGlowRef.current.style.opacity = "0.8";
      }
    };

    const tick = () => {
      gx += (mx - gx) * 0.14;
      gy += (my - gy) * 0.14;
      if (cursorGlowRef.current) {
        cursorGlowRef.current.style.transform = `translate3d(${gx}px, ${gy}px, 0) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Live Mouse-Tracking Neon Sheen + 3D Card Tilt helper
  const handleTiltMove = (e: React.MouseEvent<HTMLElement>, enableTilt = true) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    if (enableTilt) {
      const rotX = (0.5 - py) * 11;
      const rotY = (px - 0.5) * 11;
      el.style.transform = `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.02,1.02,1.02)`;
    }
  };
  const handleTiltLeave = (e: React.MouseEvent<HTMLElement>) => {
    e.currentTarget.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)";
  };

  // WhatsApp Quote Link
  const whatsappUrl = `https://wa.me/967${whatsappClean}`;
  const chosenPkg = calcCfg.packages.find((p) => p.id === selectedPkgId) ?? calcCfg.packages[0];
  const crewTotal = calcCfg.crewOptions.reduce(
    (sum, opt) => sum + (crewCounts[opt.id] || 0) * opt.unitPrice,
    0
  );
  const addonsTotal = calcCfg.addons
    .filter((a) => selectedAddons.includes(a.id))
    .reduce((sum, a) => sum + a.price, 0);
  const rawTotal =
    calcTab === "packages" ? (chosenPkg?.price || 0) + addonsTotal : crewTotal + addonsTotal;
  const discountVal =
    calcCfg.discountPercent > 0 ? Math.round((rawTotal * calcCfg.discountPercent) / 100) : 0;
  const finalTotal = Math.max(0, rawTotal - discountVal);

  const crewSummaryText = calcCfg.crewOptions
    .filter((o) => (crewCounts[o.id] || 0) > 0)
    .map((o) => `${isEn ? o.nameEn : o.nameAr} × ${crewCounts[o.id]}`)
    .join(" + ");
  const addonsSummaryText = calcCfg.addons
    .filter((a) => selectedAddons.includes(a.id))
    .map((a) => (isEn ? a.nameEn : a.nameAr))
    .join(" + ");

  const calcSummary = isEn
    ? `Service: ${calcService} · ${
        calcTab === "packages"
          ? `Package: ${chosenPkg?.nameEn || ""}`
          : `Crew: ${crewSummaryText || "None"}`
      }${addonsSummaryText ? ` · Add-ons: ${addonsSummaryText}` : ""} · Total: ${finalTotal} ${calcCfg.currency}`
    : `الخدمة: ${calcService} · ${
        calcTab === "packages"
          ? `الباقة: ${chosenPkg?.nameAr || ""}`
          : `الطاقم: ${crewSummaryText || "بدون"}`
      }${addonsSummaryText ? ` · الإضافات: ${addonsSummaryText}` : ""} · الإجمالي: ${finalTotal} ${calcCfg.currency}${
        discountVal > 0 ? ` (بعد خصم ${calcCfg.discountPercent}%)` : ""
      }`;
  const calcWaUrl = `${whatsappUrl}?text=${encodeURIComponent(
    `${isEn ? "Hello Photomedia, I'd like a quote for: " : "مرحباً فوتوميديا، أرغب بطلب عرض سعر: "}${calcSummary}`
  )}`;

  const railItems = [
    { id: "hero", ar: "الرئيسية", en: "Home" },
    { id: "services", ar: "خدماتنا", en: "Services" },
    { id: "features", ar: "المزايا", en: "Features" },
    { id: "works", ar: "الأعمال", en: "Works" },
    { id: "portalshow", ar: "الأرشيف", en: "Portal" },
    { id: "calculator", ar: "الحاسبة", en: "Quote" },
    { id: "story", ar: "من نحن", en: "About" },
    { id: "contact", ar: "تواصل", en: "Contact" },
  ];

  const spreadX = isMobile ? 205 : 315;

  return (
    <div className="relative min-h-screen">
      {/* SUBTLE AMBIENT CURSOR GLOW */}
      <div
        ref={cursorGlowRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[5] h-[280px] w-[280px] rounded-full opacity-0 transition-opacity duration-300"
        style={{
          background:
            "radial-gradient(circle, rgba(255,107,0,0.08) 0%, rgba(139,53,246,0.06) 45%, transparent 72%)",
          filter: "blur(28px)",
        }}
      />

      {/* SCROLL-REACTIVE BRAND BACKDROP PLATES */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="grid-bg absolute inset-0" />
        {(
          [
            { key: "top", src: "/brand/plates/plate-digital-grid.png" },
            { key: "services", src: "/brand/plates/plate-bokeh.png" },
            { key: "works", src: "/brand/plates/plate-film-ribbon.png" },
            { key: "portal", src: "/brand/plates/plate-neon-arcs.png" },
          ] as const
        ).map((plate) => (
          <img
            key={plate.key}
            src={plate.src}
            alt=""
            className="absolute inset-0 h-full w-full object-cover transition-opacity duration-700"
            style={{ opacity: activePlate === plate.key ? 0.22 : 0 }}
          />
        ))}
        <div className="absolute -top-36 right-[-10%] h-[500px] w-[500px] rounded-full bg-[#ff6b00]/16 blur-[130px]" />
        <div className="absolute bottom-[-10%] left-[-10%] h-[500px] w-[500px] rounded-full bg-[#8b35f6]/16 blur-[130px]" />
      </div>

      {/* FLOATING SPATIAL SECTION RAIL */}
      <aside
        aria-label={isEn ? "Section progress" : "تنقل الأقسام"}
        className="fixed top-1/2 left-4 z-30 hidden -translate-y-1/2 flex-col gap-2.5 xl:flex"
      >
        {railItems.map((item) => {
          const on = activeSection === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-label={isEn ? item.en : item.ar}
              className="group relative flex w-2.5 items-center justify-center rounded-full transition-[height,background-color,box-shadow] duration-300"
              style={{
                height: on ? 24 : 10,
                background: on ? "linear-gradient(180deg, #ff6b00, #8b35f6)" : "rgba(160,155,180,0.35)",
                boxShadow: on ? "0 0 14px rgba(255,107,0,0.75)" : "none",
              }}
            >
              <span className="pointer-events-none absolute right-5 whitespace-nowrap rounded-lg bg-[#111015]/90 px-2.5 py-1 text-[10px] font-bold text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                {isEn ? item.en : item.ar}
              </span>
            </a>
          );
        })}
      </aside>

      {/* 0. LIGHT SWEEP BRAND INTRO (NEW IDENTITY) */}
      {showSplash && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? "PHOTO MEDIA Brand Intro" : "افتتاحية هوية فوتوميديا"}
          className={`fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden bg-[#111015] text-white transition-[opacity,transform,filter] duration-500 ${
            splashExiting ? "pointer-events-none -translate-y-5 opacity-0 blur-sm" : "opacity-100"
          }`}
        >
          <div
            aria-hidden="true"
            className="anim-intro-glow pointer-events-none absolute h-[480px] w-[480px] rounded-full"
            style={{
              background:
                "radial-gradient(circle at 38% 44%, rgba(255,107,0,0.28) 0%, rgba(139,53,246,0.24) 52%, transparent 76%)",
              filter: "blur(42px)",
            }}
          />
          <button
            type="button"
            onClick={dismissSplash}
            className="adaptive-glass absolute top-6 left-6 z-20 rounded-xl px-4 py-2 text-xs font-bold text-white/90"
          >
            {isEn ? "Skip Intro" : "تخطي الانترو"}
          </button>
          <div className="relative z-10 flex flex-col items-center px-6 text-center">
            <div className="anim-intro-logo flex items-center justify-center p-2">
              <img
                src={logoSrc}
                alt="PHOTO MEDIA"
                width={220}
                height={150}
                className="h-32 w-auto object-contain sm:h-40"
                style={{
                  filter:
                    "drop-shadow(0 14px 32px rgba(255,107,0,0.30)) drop-shadow(0 8px 24px rgba(139,53,246,0.28))",
                }}
              />
            </div>
            <span className="mt-4 text-xs font-medium text-white/75">
              الصورة تحكي القصة · A FRAME. A STORY.
            </span>
            <div className="mt-5 h-[2.5px] w-48 overflow-hidden rounded-full bg-white/10">
              <div
                className="anim-intro-sweep h-full w-full bg-gradient-to-l from-[#ff6b00] to-[#8b35f6]"
                style={{ transformOrigin: isEn ? "left center" : "right center" }}
              />
            </div>
          </div>
        </div>
      )}

      {/* 1. GLASS NAVBAR */}
      <Navbar sections={sections} activeSection={activeSection} />

      <main id="main-content" className="pt-[68px]">
        {/* 2. HERO VIEWFINDER */}
        {isVisible("hero") && (
          <section id="hero" className="pt-8 pb-16 lg:pt-12 lg:pb-24">
            <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
              <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-5">
                <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-[var(--muted-fg)]">
                  <span className="font-bold text-[#ff6b00]">
                    {isEn ? content.hero.brandEn : content.hero.brandAr}
                  </span>
                  <span>·</span>
                  <span>{isEn ? content.hero.sloganEn : content.hero.sloganAr}</span>
                  <span>·</span>
                  <span className="font-mono text-[#8b35f6] dark:text-[#a86bff]" dir="ltr">
                    A FRAME. A STORY.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={replayIntro}
                  className="adaptive-glass inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold"
                >
                  <Play className="h-3 w-3 text-[#ff6b00]" aria-hidden="true" />
                  <span>{isEn ? "Replay Intro" : "إعادة الإنترو"}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
                <div className="space-y-5 lg:col-span-6">
                  <h1 className="text-3xl font-extrabold leading-[1.24] sm:text-5xl">
                    <span>{isEn ? content.hero.titleLine1En : content.hero.titleLine1Ar}</span>
                    <span className="text-gradient-brand mt-1 block">
                      {isEn ? content.hero.titleLine2En : content.hero.titleLine2Ar}
                    </span>
                  </h1>
                  <p className="max-w-xl text-sm leading-relaxed text-[var(--muted-fg)] sm:text-base">
                    {isEn ? content.hero.descEn : content.hero.descAr}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <a
                      href="#calculator"
                      className="gradient-btn inline-flex h-12 items-center rounded-xl px-6 text-sm font-bold text-white"
                    >
                      {isEn ? content.hero.ctaPrimaryEn : content.hero.ctaPrimaryAr}
                    </a>
                    <Link
                      href="/portal"
                      className="adaptive-glass inline-flex h-12 items-center rounded-xl px-6 text-sm font-bold"
                    >
                      {isEn ? content.hero.ctaSecondaryEn : content.hero.ctaSecondaryAr}
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
                    {content.hero.stats.map((m, idx) => (
                      <div
                        key={idx}
                        onMouseMove={(e) => handleTiltMove(e, false)}
                        className="adaptive-glass neon-sheen rounded-2xl p-3.5"
                      >
                        <div className="font-mono text-xl font-extrabold text-gradient-brand tabular-nums">
                          {m.value}
                        </div>
                        <div className="text-[11px] text-[var(--muted-fg)]">
                          {isEn ? m.labelEn : m.labelAr}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Orbiting Neon 3D Tilt Viewfinder */}
                <div className="lg:col-span-6">
                  <div
                    onMouseMove={(e) => handleTiltMove(e, true)}
                    onMouseLeave={handleTiltLeave}
                    className="neon-orbit neon-sheen adaptive-glass-glow rounded-3xl p-2.5 transition-transform duration-200"
                  >
                    <div className="relative aspect-[16/11] overflow-hidden rounded-2xl bg-black">
                      <img
                        src={content.hero.imageUrl || "/portfolio/hero-new.jpg"}
                        alt="Photomedia Cinema Studio"
                        width={1200}
                        height={825}
                        fetchPriority="high"
                        className="h-full w-full object-cover"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111015]/85 via-transparent to-[#111015]/35" />
                      <span className="pointer-events-none absolute top-4 right-4 h-6 w-6 border-t-2 border-r-2 border-[#ff6b00]" />
                      <span className="pointer-events-none absolute top-4 left-4 h-6 w-6 border-t-2 border-l-2 border-[#8b35f6]" />
                      <span className="pointer-events-none absolute bottom-4 right-4 h-6 w-6 border-b-2 border-r-2 border-[#ff6b00]" />
                      <span className="pointer-events-none absolute bottom-4 left-4 h-6 w-6 border-b-2 border-l-2 border-[#8b35f6]" />
                      <div
                        dir="ltr"
                        className="absolute inset-x-4 top-4 flex justify-between font-mono text-[11px] text-white"
                      >
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-black/65 px-2.5 py-1 backdrop-blur-md">
                          <span className="anim-blink h-2 w-2 rounded-full bg-red-500" />
                          <span>REC {tc}</span>
                        </span>
                        <span className="rounded-lg bg-black/65 px-2.5 py-1 backdrop-blur-md">
                          ACEScct · 4K 25P
                        </span>
                      </div>
                      <div className="absolute inset-x-4 bottom-4 flex items-center justify-between text-xs font-bold text-white">
                        <span className="rounded-lg bg-black/65 px-3 py-1.5 backdrop-blur-md">
                          {isEn ? content.hero.badgeCaptionEn : content.hero.badgeCaptionAr}
                        </span>
                        <img src={logoSrc} alt="PM" width={64} height={32} className="h-8 w-auto" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 3. SERVICES: CURVED 3D HORIZONTAL CAROUSEL + STORY INDICATORS (ALL 14 SERVICES, NO FILTER) */}
        {isVisible("services") && (
          <section id="services" className="scene-3d overflow-hidden py-16 lg:py-24">
            <div className="optical-beam" />
            <div className="scene-3d-inner mx-auto max-w-[1280px] px-5 sm:px-8">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-bold text-[#ff6b00]">
                    {isEn ? content.servicesHeading.eyebrowEn : content.servicesHeading.eyebrowAr}
                  </span>
                  <h2 className="mt-1 text-2xl font-extrabold sm:text-4xl">
                    <span>{isEn ? content.servicesHeading.titleEn : content.servicesHeading.titleAr}</span>
                    <span className="text-gradient-brand">
                      {isEn ? content.servicesHeading.highlightEn : content.servicesHeading.highlightAr}
                    </span>
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2 font-mono text-xs font-bold text-[#ff6b00]" dir="ltr">
                    {String((activeSvc3d % servicesList.length) + 1).padStart(2, "0")} / {servicesList.length}
                  </span>
                  <button
                    type="button"
                    aria-label={isEn ? "Previous service" : "الخدمة السابقة"}
                    onClick={() => goToService(activeSvc3d - 1)}
                    className="adaptive-glass flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold"
                  >
                    →
                  </button>
                  <button
                    type="button"
                    aria-label={isEn ? "Next service" : "الخدمة التالية"}
                    onClick={() => goToService(activeSvc3d + 1)}
                    className="gradient-btn flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold text-white"
                  >
                    ←
                  </button>
                </div>
              </div>

              {/* Story-Style Segmented Autoplay Indicators */}
              <div
                className="mx-auto mb-5 grid max-w-4xl gap-1.5"
                style={{ gridTemplateColumns: `repeat(${servicesList.length}, minmax(0, 1fr))` }}
              >
                {servicesList.map((s, i) => {
                  const safeActive = activeSvc3d % servicesList.length;
                  const pct = i < safeActive ? 100 : i === safeActive ? storyPct : 0;
                  return (
                    <button
                      key={`${s.badge}-${i}`}
                      type="button"
                      aria-label={isEn ? s.nameEn : s.nameAr}
                      onClick={() => goToService(i)}
                      className="story-bar-track"
                    >
                      <div className="story-bar-fill" style={{ width: `${pct}%` }} />
                    </button>
                  );
                })}
              </div>

              {/* Curved 3D Horizontal Carousel Stage */}
              <div
                onMouseEnter={() => setCarouselPaused(true)}
                onMouseLeave={() => setCarouselPaused(false)}
                onTouchStart={(e) => {
                  touchStartXRef.current = e.touches[0].clientX;
                  setCarouselPaused(true);
                }}
                onTouchEnd={(e) => {
                  setCarouselPaused(false);
                  const dx = e.changedTouches[0].clientX - touchStartXRef.current;
                  if (Math.abs(dx) > 40) {
                    const step = dx > 0 ? (isEn ? -1 : 1) : isEn ? 1 : -1;
                    goToService(activeSvc3d + step);
                  }
                }}
                className="carousel-3d-stage relative mx-auto h-[370px] w-full select-none sm:h-[420px]"
              >
                {servicesList.map((s, i) => {
                  const n = servicesList.length;
                  const safeActive = activeSvc3d % n;
                  let diff = i - safeActive;
                  if (diff > n / 2) diff -= n;
                  if (diff < -n / 2) diff += n;
                  const abs = Math.abs(diff);
                  if (abs > 2) return null;

                  const dirSign = isEn ? 1 : -1;
                  const angle = diff * 28 * dirSign;
                  const x = Math.sin((diff * 36 * Math.PI) / 180) * spreadX * 1.45 * dirSign;
                  const z = (Math.cos((diff * 36 * Math.PI) / 180) - 1) * 420;
                  const scale = abs === 0 ? 1 : abs === 1 ? 0.86 : 0.72;
                  const opacity = abs === 0 ? 1 : abs === 1 ? 0.74 : 0.36;
                  const zIndex = 40 - abs * 10;
                  const blur = abs === 0 ? 0 : abs === 1 ? 0.6 : 1.8;
                  const title = isEn ? s.nameEn : s.nameAr;
                  const desc = isEn ? s.descEn : s.descAr;
                  const themeGrad = CARD_THEMES[i % CARD_THEMES.length];

                  return (
                    <article
                      key={`${s.badge}-${i}`}
                      role="button"
                      tabIndex={0}
                      onMouseMove={(e) => handleTiltMove(e, false)}
                      onClick={() => {
                        if (abs !== 0) {
                          goToService(i);
                        } else {
                          setLightbox({ img: s.img, title, desc });
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          if (abs !== 0) {
                            goToService(i);
                          } else {
                            setLightbox({ img: s.img, title, desc });
                          }
                        }
                      }}
                      style={{
                        width: "min(84vw, 430px)",
                        height: 355,
                        zIndex,
                        opacity,
                        filter: `blur(${blur}px)`,
                        transform: `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, 0px, ${z.toFixed(1)}px) rotateY(${(-angle).toFixed(1)}deg) scale(${scale})`,
                      }}
                      className={`carousel-3d-card neon-sheen cursor-pointer overflow-hidden rounded-[26px] border text-white ${
                        abs === 0
                          ? "neon-orbit border-[#ff6b00]/60 shadow-[0_26px_70px_-14px_rgba(255,107,0,0.45),0_20px_60px_-14px_rgba(139,53,246,0.42)]"
                          : "border-white/15 shadow-2xl"
                      }`}
                    >
                      <img
                        src={s.img}
                        alt={title}
                        width={640}
                        height={420}
                        loading="lazy"
                        className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 ${
                          abs === 0 ? "scale-105" : "scale-100"
                        }`}
                      />
                      <div className={`absolute inset-0 bg-gradient-to-t ${themeGrad}`} />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0d0b14]/95 via-[#0d0b14]/45 to-transparent" />

                      <div className="relative z-10 flex h-full flex-col justify-between p-5 sm:p-6">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            dir="ltr"
                            className="rounded-full border border-white/25 bg-black/55 px-3 py-1 font-mono text-[10px] font-bold tracking-wider text-[#ff8533] backdrop-blur-md"
                          >
                            {s.badge}
                          </span>
                          {abs === 0 && (
                            <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold backdrop-blur-md">
                              {isEn ? "Click to Preview" : "انقر للمعاينة"}
                            </span>
                          )}
                        </div>

                        <div>
                          <h3 className="text-lg font-extrabold leading-snug sm:text-2xl">{title}</h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-white/85 sm:text-sm">{desc}</p>
                          {abs === 0 && (
                            <div className="mt-4 flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setLightbox({ img: s.img, title, desc });
                                }}
                                className="gradient-btn rounded-xl px-4 py-2 text-xs font-bold text-white"
                              >
                                {isEn ? "Preview Details" : "معاينة الخدمة"}
                              </button>
                              <a
                                href="#calculator"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setCalcService(s.nameAr);
                                }}
                                className="rounded-xl border border-white/25 bg-black/50 px-4 py-2 text-xs font-bold text-white backdrop-blur-md hover:border-[#ff6b00]"
                              >
                                {isEn ? "Request Quote →" : "اطلب عرض سعر ←"}
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Horizontal Quick-Select Ribbon */}
              <div className="mt-5 flex gap-2 overflow-x-auto pb-2">
                {servicesList.map((s, i) => (
                  <button
                    key={`${s.badge}-tab-${i}`}
                    type="button"
                    onClick={() => goToService(i)}
                    className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-bold transition-[transform,opacity,background-color] ${
                      i === activeSvc3d % servicesList.length
                        ? "gradient-btn text-white"
                        : "adaptive-glass opacity-75 hover:opacity-100"
                    }`}
                  >
                    {isEn ? s.nameEn : s.nameAr}
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 4. FEATURES & ADVANTAGES */}
        {isVisible("features") && (
        <section id="features" className="scene-3d py-16 lg:py-24">
          <div className="optical-beam" />
          <div className="scene-3d-inner mx-auto max-w-[1280px] px-5 sm:px-8">
            <h2 className="mb-10 text-2xl font-extrabold sm:text-4xl">
              <span>{isEn ? content.featuresHeading.titleEn : content.featuresHeading.titleAr}</span>
              <span className="text-gradient-brand">
                {isEn ? content.featuresHeading.highlightEn : content.featuresHeading.highlightAr}
              </span>
            </h2>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {featuresList.map((feat, idx) => (
                <div
                  key={idx}
                  onMouseMove={(e) => handleTiltMove(e, true)}
                  onMouseLeave={handleTiltLeave}
                  className="adaptive-glass neon-sheen rounded-3xl p-6"
                >
                  {idx % 3 === 0 ? (
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ff6b00]/20 to-[#8b35f6]/20">
                      <svg viewBox="0 0 48 48" className="anim-spin-slow h-10 w-10" aria-hidden="true">
                        <circle cx="24" cy="24" r="19" fill="none" stroke="#ff6b00" strokeWidth="2.5" strokeDasharray="14 8" />
                      </svg>
                    </div>
                  ) : idx % 3 === 1 ? (
                    <div className="mb-4 flex h-14 w-fit items-end gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2.5">
                      {[0, 0.2, 0.4, 0.6].map((delay) => (
                        <span
                          key={delay}
                          style={{ animationDelay: `${delay}s` }}
                          className="anim-eq h-7 w-1.5 rounded-full bg-gradient-to-t from-[#ff6b00] to-[#8b35f6]"
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8b35f6]/20 to-[#ff6b00]/20 font-mono text-sm font-extrabold text-[#ff8533]">
                      4K
                    </div>
                  )}
                  <h3 className="text-lg font-extrabold">{isEn ? feat.titleEn : feat.titleAr}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--muted-fg)] sm:text-sm">
                    {isEn ? feat.descEn : feat.descAr}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
        )}

        {/* 5. WORKS SHOWCASE */}
        {isVisible("works") && (
          <section id="works" className="scene-3d py-16 lg:py-24">
            <div className="optical-beam" />
            <div className="scene-3d-inner mx-auto max-w-[1280px] px-5 sm:px-8">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-bold text-[#8b35f6]">
                    {isEn ? content.worksHeading.eyebrowEn : content.worksHeading.eyebrowAr}
                  </span>
                  <h2 className="mt-1 text-2xl font-extrabold sm:text-4xl">
                    {isEn ? content.worksHeading.titleEn : content.worksHeading.titleAr}
                  </h2>
                </div>
                <a
                  href={contacts.find((c) => c.url.includes("instagram"))?.url || "https://www.instagram.com/hassanfilmmaker/"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="adaptive-glass rounded-xl px-5 py-2.5 text-xs font-bold"
                >
                  {isEn ? "More on Instagram →" : "المزيد على إنستغرام ←"}
                </a>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {worksList.map((w, idx) => {
                  const title = isEn ? w.titleEn : w.titleAr;
                  const sub = isEn ? w.subEn : w.subAr;
                  return (
                    <article
                      key={`${w.img}-${idx}`}
                      role="button"
                      tabIndex={0}
                      onMouseMove={(e) => handleTiltMove(e, true)}
                      onMouseLeave={handleTiltLeave}
                      onClick={() => setLightbox({ img: w.img, title, desc: sub })}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setLightbox({ img: w.img, title, desc: sub });
                        }
                      }}
                      className="adaptive-glass neon-sheen cursor-pointer overflow-hidden rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                    >
                      <div className="overflow-hidden">
                        <img
                          src={w.img}
                          alt={title}
                          width={500}
                          height={375}
                          loading="lazy"
                          className="aspect-[4/3] w-full object-cover transition-transform duration-500 hover:scale-105"
                        />
                      </div>
                      <div className="p-4">
                        <div className="text-sm font-extrabold">{title}</div>
                        <div className="mt-0.5 text-xs font-semibold text-[#ff6b00]">{sub}</div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* 6. CLIENT ARCHIVE PORTAL SHOWCASE */}
        {isVisible("portalshow") && (
          <section id="portalshow" className="scene-3d py-16 lg:py-24">
            <div className="optical-beam" />
            <div className="scene-3d-inner mx-auto max-w-[1280px] px-5 sm:px-8">
              <div className="adaptive-glass-glow neon-orbit overflow-hidden rounded-[28px] p-6 sm:p-10">
                <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                  <div className="space-y-4 lg:col-span-7">
                    <span className="inline-flex rounded-full border border-[#8b35f6]/40 bg-[#8b35f6]/15 px-3.5 py-1 text-xs font-bold text-[#a86bff]">
                      {isEn ? content.portal.badgeEn : content.portal.badgeAr}
                    </span>
                    <h2 className="text-2xl font-extrabold sm:text-4xl">
                      {isEn ? content.portal.titleEn : content.portal.titleAr}
                    </h2>
                    <p className="text-sm leading-relaxed text-[var(--muted-fg)] sm:text-base">
                      {isEn ? content.portal.descEn : content.portal.descAr}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {(isEn
                        ? ["First-Login Activation", "4K Photos & Video", "Details & Shared Honors", "Album Favorites", "QR Cards"]
                        : ["تفعيل أول دخول", "صور وفيديو 4K", "مجلد التفاصيل والتكريم", "المفضلة للألبوم", "بطاقات QR"]
                      ).map((chip) => (
                        <span
                          key={chip}
                          className="adaptive-glass rounded-full px-3.5 py-1.5 text-xs font-bold text-[#ff8533]"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                    <div className="pt-2">
                      <Link
                        href="/portal"
                        className="gradient-btn inline-flex h-12 items-center rounded-xl px-6 text-sm font-bold text-white"
                      >
                        {isEn ? "Open Client Portal →" : "افتح بوابة العملاء ←"}
                      </Link>
                    </div>
                  </div>
                  <div className="flex justify-center lg:col-span-5">
                    <div
                      onMouseMove={(e) => handleTiltMove(e, true)}
                      onMouseLeave={handleTiltLeave}
                      className="anim-float adaptive-glass-glow neon-sheen w-72 rounded-2xl p-3"
                    >
                      <img
                        src={content.portal.imageUrl || "/3d/cloud-vault.jpg"}
                        alt="Cloud Vault 3D"
                        width={400}
                        height={400}
                        loading="lazy"
                        className="aspect-square w-full rounded-xl bg-[#0b0b0d] object-contain"
                      />
                      <div className="mt-2.5 flex items-center justify-between px-1 text-xs font-bold">
                        <span>{isEn ? "Encrypted 4K Vault" : "خزنة الأرشيف المشفّرة"}</span>
                        <span className="font-mono text-[#ff6b00]" dir="ltr">
                          PM-VAULT
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 7. INTERACTIVE PRICING & BOOKING CALCULATOR */}
        {isVisible("calculator") && (
        <section id="calculator" className="scene-3d py-16 lg:py-24">
          <div className="optical-beam" />
          <div className="scene-3d-inner mx-auto max-w-[1280px] px-5 sm:px-8">
            <div className="adaptive-glass rounded-[28px] p-6 sm:p-10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-[#ff6b00]">
                    {isEn ? "INTERACTIVE QUOTE CALCULATOR" : "حاسبة الحجز والباقات"}
                  </span>
                  <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">
                    {isEn
                      ? "Choose a Ready Package or Customize Your Crew"
                      : "اختر باقة جاهزة أو خصّص طاقم التصوير بالعدد"}
                  </h2>
                </div>
                <div className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface-2)] p-1">
                  <button
                    type="button"
                    onClick={() => setCalcTab("custom")}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                      calcTab === "custom" ? "bg-[var(--primary)] text-white" : "text-[var(--muted-fg)]"
                    }`}
                  >
                    {isEn ? "Custom Crew" : "تخصيص الطاقم"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCalcTab("packages")}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                      calcTab === "packages" ? "bg-[var(--primary)] text-white" : "text-[var(--muted-fg)]"
                    }`}
                  >
                    {isEn ? "Ready Packages" : "الباقات الجاهزة"}
                  </button>
                </div>
              </div>

              {(isEn ? calcCfg.offerBannerEn : calcCfg.offerBannerAr) && (
                <div className="mt-4 rounded-xl border border-[#ff6b00]/30 bg-[#ff6b00]/10 px-4 py-2.5 text-xs font-bold text-[#ff8533]">
                  ✦ {isEn ? calcCfg.offerBannerEn : calcCfg.offerBannerAr}
                  {calcCfg.discountPercent > 0 && ` (-${calcCfg.discountPercent}%)`}
                </div>
              )}

              <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-8">
                  <div>
                    <label htmlFor="calcSvc" className="mb-1.5 block text-xs font-bold">
                      {isEn ? "Event / Service Type" : "نوع المناسبة / الخدمة"}
                    </label>
                    <select
                      id="calcSvc"
                      value={calcService}
                      onChange={(e) => setCalcService(e.target.value)}
                      className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-sm font-semibold"
                    >
                      {servicesList.map((s, idx) => (
                        <option key={`${s.badge}-${idx}`} value={s.nameAr}>
                          {isEn ? s.nameEn : s.nameAr}
                        </option>
                      ))}
                    </select>
                  </div>

                  {calcTab === "custom" ? (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {calcCfg.crewOptions.map((opt) => {
                        const qty = crewCounts[opt.id] || 0;
                        return (
                          <div
                            key={opt.id}
                            className="adaptive-glass flex items-center justify-between gap-2 rounded-2xl p-3.5"
                          >
                            <div className="min-w-0">
                              <div className="truncate text-xs font-extrabold">
                                {isEn ? opt.nameEn : opt.nameAr}
                              </div>
                              <div className="mt-0.5 font-mono text-[11px] text-[#ff8533]">
                                {opt.unitPrice} {calcCfg.currency}
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              <button
                                type="button"
                                aria-label={isEn ? `Decrease ${opt.nameEn}` : `إنقاص عدد ${opt.nameAr}`}
                                onClick={() =>
                                  setCrewCounts((prev) => ({
                                    ...prev,
                                    [opt.id]: Math.max(0, (prev[opt.id] || 0) - 1),
                                  }))
                                }
                                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] text-sm font-bold"
                              >
                                −
                              </button>
                              <span className="w-5 text-center font-mono text-sm font-extrabold tabular-nums">
                                {qty}
                              </span>
                              <button
                                type="button"
                                aria-label={isEn ? `Increase ${opt.nameEn}` : `زيادة عدد ${opt.nameAr}`}
                                onClick={() =>
                                  setCrewCounts((prev) => ({
                                    ...prev,
                                    [opt.id]: Math.min(opt.maxQty, (prev[opt.id] || 0) + 1),
                                  }))
                                }
                                className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--primary)] text-sm font-bold text-white"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {calcCfg.packages.map((pkg) => {
                        const active = chosenPkg?.id === pkg.id;
                        return (
                          <button
                            key={pkg.id}
                            type="button"
                            onClick={() => setSelectedPkgId(pkg.id)}
                            className={`rounded-2xl border p-4 text-right transition-[border-color,background-color,box-shadow] ${
                              active
                                ? "border-[#ff6b00] bg-[#ff6b00]/10 shadow-md"
                                : "border-[var(--border)] bg-[var(--surface-2)] hover:border-[#ff6b00]/50"
                            }`}
                          >
                            <span className="inline-block rounded-full bg-[#ff6b00]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#ff8533]">
                              {isEn ? pkg.badgeEn : pkg.badgeAr}
                            </span>
                            <div className="mt-2 text-sm font-extrabold">
                              {isEn ? pkg.nameEn : pkg.nameAr}
                            </div>
                            <p className="mt-1 text-[11px] leading-relaxed text-[var(--muted-fg)]">
                              {isEn ? pkg.descEn : pkg.descAr}
                            </p>
                            <div className="mt-3 font-mono text-base font-extrabold text-gradient-brand">
                              {pkg.price} {calcCfg.currency}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {calcCfg.addons.length > 0 && (
                    <div className="flex flex-wrap gap-2.5 text-xs font-bold">
                      {calcCfg.addons.map((ad) => {
                        const on = selectedAddons.includes(ad.id);
                        return (
                          <label
                            key={ad.id}
                            className={`adaptive-glass flex cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2.5 ${
                              on ? "border-[#ff6b00]" : ""
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={on}
                              onChange={() =>
                                setSelectedAddons((prev) =>
                                  prev.includes(ad.id)
                                    ? prev.filter((x) => x !== ad.id)
                                    : [...prev, ad.id]
                                )
                              }
                              className="accent-[#ff6b00]"
                            />
                            <span>{isEn ? ad.nameEn : ad.nameAr}</span>
                            <span className="font-mono text-[11px] text-[#ff8533]">
                              (+{ad.price} {calcCfg.currency})
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="adaptive-glass-glow flex flex-col justify-between rounded-2xl p-5 lg:col-span-4">
                  <div>
                    <div className="text-xs font-bold text-[#ff8533]">
                      {isEn ? "Estimated Quote Summary" : "ملخص العرض والتكلفة التقديرية"}
                    </div>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="font-mono text-3xl font-extrabold text-gradient-brand tabular-nums">
                        {new Intl.NumberFormat(isEn ? "en-US" : "ar-YE").format(finalTotal)} {calcCfg.currency}
                      </span>
                      {discountVal > 0 && (
                        <span className="font-mono text-xs text-[var(--muted-fg)] line-through tabular-nums">
                          {new Intl.NumberFormat(isEn ? "en-US" : "ar-YE").format(rawTotal)} {calcCfg.currency}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--muted-fg)]">{calcSummary}</p>
                  </div>
                  <a
                    href={calcWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="gradient-btn mt-4 inline-flex h-11 items-center justify-center rounded-xl text-xs font-bold text-white"
                  >
                    {isEn ? "Send Quote via WhatsApp →" : "إرسال التفاصيل عبر واتساب ←"}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
        )}

        {/* 8. PARTNER MARQUEE + REVIEWS + ABOUT TEAM */}
        {isVisible("story") && (
          <section id="story" className="scene-3d py-16 lg:py-24">
            <div className="optical-beam" />
            <div className="scene-3d-inner mx-auto max-w-[1280px] px-5 sm:px-8">
              <div className="mb-12 overflow-hidden rounded-2xl border border-[var(--border)] py-4">
                <div className="anim-marquee flex w-max gap-5 px-4 text-xs font-bold">
                  {[...partnersList, ...partnersList].map((p, idx) => (
                    <span key={idx} className="adaptive-glass rounded-xl px-5 py-2.5">
                      {p}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <div
                    onMouseMove={(e) => handleTiltMove(e, true)}
                    onMouseLeave={handleTiltLeave}
                    className="adaptive-glass-glow neon-orbit neon-sheen rounded-3xl p-2.5"
                  >
                    <div className="relative overflow-hidden rounded-2xl bg-black">
                      <img
                        src={content.about.imageUrl || "/portfolio/about-new.jpg"}
                        alt="Photomedia Team"
                        width={900}
                        height={620}
                        loading="lazy"
                        className="aspect-[16/11] w-full object-cover"
                      />
                      <div className="absolute inset-x-4 bottom-4 flex justify-between text-xs font-bold text-white">
                        <span>{isEn ? content.about.captionEn : content.about.captionAr}</span>
                        <span className="font-mono text-[#ff8533]" dir="ltr">
                          ACEScct · Broadcast
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="space-y-4 lg:col-span-6">
                  <span className="text-xs font-bold text-[#ff6b00]">
                    {isEn ? content.about.eyebrowEn : content.about.eyebrowAr}
                  </span>
                  <h2 className="text-2xl font-extrabold sm:text-4xl">
                    {isEn ? content.about.titleEn : content.about.titleAr}
                  </h2>
                  <p className="text-sm leading-relaxed text-[var(--muted-fg)] sm:text-base">
                    {isEn ? content.about.storyEn : content.about.storyAr}
                  </p>
                </div>
              </div>

              {reviewsVisible && reviews.length > 0 && (
                <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-2">
                  {reviews.slice(0, 4).map((r) => (
                    <article
                      key={r.id}
                      onMouseMove={(e) => handleTiltMove(e, false)}
                      className="adaptive-glass neon-sheen rounded-2xl p-6"
                    >
                      <div className="text-base text-amber-500" role="img" aria-label={`${r.stars} من 5 نجوم`}>
                        {"★".repeat(r.stars)}
                      </div>
                      <p className="mt-2 text-sm leading-relaxed">«{r.comment}»</p>
                      <div className="mt-4 text-xs font-bold">
                        {r.author_name}{" "}
                        <span className="font-normal text-[var(--muted-fg)]">· {r.author_role}</span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      {/* 9. BRAND GLASS FOOTER WITH BOTTOM AR/EN SWITCHER & HIDDEN ADMIN TRIGGER */}
      <footer id="contact" className="mx-auto mb-8 max-w-[1280px] px-5 pt-6 sm:px-8">
        <div className="adaptive-glass-glow neon-orbit rounded-[30px] p-8 sm:p-12">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div>
              <span className="inline-flex rounded-xl bg-[#111015] px-3 py-1.5">
                <img src={logoSrc} alt="PHOTO MEDIA" width={110} height={44} className="h-11 w-auto" />
              </span>
              <p className="mt-3 text-sm text-[var(--muted-fg)]">
                {isEn ? content.footer.taglineEn : content.footer.taglineAr}
              </p>
            </div>
            <div className="space-y-2.5 text-sm">
              <div className="font-extrabold text-[#ff6b00]">
                {isEn ? "Contact Channels" : "قنوات التواصل"}
              </div>
              {contacts.map((c) => (
                <a
                  key={c.label + c.value}
                  href={c.url}
                  target={c.url.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-[var(--muted-fg)] transition-colors hover:text-[#ff6b00]"
                >
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] text-[#ff6b00]">
                    <SocialChannelIcon label={c.label} url={c.url} />
                  </span>
                  <span>
                    {c.label}: <span dir="ltr" className="font-mono">{c.value}</span>
                  </span>
                </a>
              ))}
              {/* Social Media Quick Icons Row */}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  title="واتساب"
                  className="adaptive-glass inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#25D366] transition-transform hover:-translate-y-0.5 hover:border-[#25D366]"
                >
                  <SocialChannelIcon label="whatsapp" url={whatsappUrl} />
                </a>
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  title="إنستغرام"
                  className="adaptive-glass inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#E1306C] transition-transform hover:-translate-y-0.5 hover:border-[#E1306C]"
                >
                  <SocialChannelIcon label="instagram" url={instagramUrl} />
                </a>
                {contacts
                  .filter(
                    (c) =>
                      c.url.startsWith("http") &&
                      !c.url.includes("wa.me") &&
                      !c.url.includes("instagram.com")
                  )
                  .map((c) => (
                    <a
                      key={`ico-${c.label}-${c.url}`}
                      href={c.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={c.label}
                      title={c.label}
                      className="adaptive-glass inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#ff8533] transition-transform hover:-translate-y-0.5 hover:border-[#ff6b00]"
                    >
                      <SocialChannelIcon label={c.label} url={c.url} />
                    </a>
                  ))}
              </div>
            </div>
            <div className="flex flex-col justify-between gap-3 md:items-end">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="gradient-btn inline-flex h-12 items-center rounded-xl px-6 text-sm font-bold text-white"
              >
                {isEn ? "Chat on WhatsApp →" : "تواصل معنا عبر واتساب ←"}
              </a>
              <Link href="/portal" className="text-xs font-bold text-[#ff8533] hover:underline">
                {isEn ? "Open Client Portal →" : "افتح بوابة العملاء ←"}
              </Link>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-5 text-xs">
            {/* Hidden Admin Entry inside Copyright Text */}
            <button
              type="button"
              onClick={() => router.push("/admin")}
              className="cursor-default select-none text-[var(--muted-fg)] hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00]"
            >
              {isEn ? content.footer.copyrightEn : content.footer.copyrightAr}
            </button>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggleLang}
                aria-label={isEn ? "Switch to Arabic" : "التبديل إلى الإنجليزية"}
                className="adaptive-glass inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold"
              >
                <Globe className="h-3.5 w-3.5 text-[#ff6b00]" aria-hidden="true" />
                <span>{lang === "ar" ? "English" : "العربية"}</span>
              </button>
              <span className="font-mono text-[var(--muted-fg)]" dir="ltr">
                {isEn ? content.footer.locationEn : content.footer.locationAr}
              </span>
            </div>
          </div>
        </div>
      </footer>

      {/* SMOOTH ANIMATED LIGHTBOX MODAL */}
      <div
        role="dialog"
        aria-modal="true"
        aria-hidden={!lightbox}
        aria-label={lightbox?.title || (isEn ? "Media preview" : "معاينة الصورة")}
        onClick={() => setLightbox(null)}
        className={`fixed inset-0 z-[170] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md overscroll-contain transition-opacity duration-300 ${
          lightbox ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {lightbox && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="adaptive-glass-glow neon-orbit w-full max-w-3xl overflow-hidden rounded-3xl p-3 text-white transition-[opacity,transform] duration-300"
          >
            <img
              src={lightbox.img}
              alt={lightbox.title}
              width={1280}
              height={720}
              className="aspect-video w-full rounded-2xl object-cover"
            />
            <div className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <h3 className="text-lg font-extrabold">{lightbox.title}</h3>
                <p className="mt-1 text-xs text-white/80">{lightbox.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="gradient-btn inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold text-white"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isEn ? "Close" : "إغلاق"}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Back to Top */}
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label={isEn ? "Back to top" : "العودة للأعلى"}
          className="gradient-btn fixed bottom-6 left-6 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full text-white shadow-lg"
        >
          <ArrowUp className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
