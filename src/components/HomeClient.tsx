"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUp, Globe, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { Navbar, type NavSectionItem } from "./Navbar";
import { Tilt3DCard } from "./Tilt3DCard";
import { ServicesScrollStage } from "./ServicesScrollStage";
import { useLang } from "./LanguageProvider";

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
  sections: NavSectionItem[];
  contacts: ContactItem[];
  reviews: PublishedReview[];
  studentCount: number;
  detailsCount: number;
  whatsappClean: string;
  instagramUrl: string;
}

const IM = {
  a: "/portfolio/hero-cinema.jpg",
  b: "/portfolio/graduation-editorial.jpg",
  c: "/portfolio/commercial-studio.jpg",
  d: "/portfolio/event-documentary.jpg",
};

const HERO_SHOTS = [
  {
    img: IM.a,
    label: "الإنتاج السينمائي",
    labelEn: "Cinema Production",
    title: "لا ننتظر أن يأتي الكادر جميلاً… بل نصمّمه.",
    titleEn: "We don't wait for a great frame… we craft it.",
    sub: "فوتوميديا عدن — إنتاج سينمائي، تغطية تخرجات وأعراس، وأرشيف سحابي آمن.",
    subEn: "Photomedia Aden — Cinema production, events & graduations, and secure cloud archiving.",
  },
  {
    img: IM.b,
    label: "حفلات التخرج",
    labelEn: "Graduations",
    title: "نوثّق لحظات التخرج… بأرشيف خاص لكل خريج.",
    titleEn: "Documenting graduations… with a private archive for every student.",
    sub: "رمز دخول مستقل لكل طالب مع صلاحيات اختيارية للتفاصيل والتكريم العام.",
    subEn: "Individual access code per graduate with optional Details & Shared Honors permissions.",
  },
  {
    img: IM.d,
    label: "الأعراس والفعاليات",
    labelEn: "Weddings & Events",
    title: "اللحظات المفصلية تستحق تغطية تليق بها.",
    titleEn: "Milestone moments deserve coverage worthy of them.",
    sub: "تغطية متعددة الكاميرات للأعراس والمؤتمرات الكبرى في عدن.",
    subEn: "Multi-camera coverage for luxury weddings and major conferences in Aden.",
  },
  {
    img: IM.c,
    label: "الإعلانات والتجاري",
    labelEn: "Commercial Ads",
    title: "صورة فاخرة تليق بهوية علامتك.",
    titleEn: "Luxury visuals worthy of your brand identity.",
    sub: "إضاءة استوديو دقيقة وتصوير منتجات وإعلانات بدقة 4K.",
    subEn: "Precision studio lighting, commercial films, and 4K product shoots.",
  },
  {
    img: IM.a,
    label: "الأرشفة السحابية",
    labelEn: "Cloud Archive",
    title: "من أول لقطة… إلى آخر ملف في الأرشيف.",
    titleEn: "From the first frame… to the final archived file.",
    sub: "بوابة عملاء بتفعيل أول دخول، اختيار مفضلات الألبوم، وبطاقات QR.",
    subEn: "Client portal with first-login verification, album favorites, and QR access cards.",
  },
];

const WORKS = [
  { title: "حفل تخرج علوم الحاسوب", titleEn: "CS Graduation Ceremony", sub: "جامعة عدن — كلية الحاسب الآلي", subEn: "University of Aden — Computer Science", img: "/portfolio/services/graduations.jpg" },
  { title: "تغطية الفعاليات والمناسبات", titleEn: "Flagship Events Coverage", sub: "إخراج ميداني متعدد الكاميرات — عدن", subEn: "Multi-Camera Field Production — Aden", img: "/portfolio/services/events.jpg" },
  { title: "أعراس ومناسبات فاخرة", titleEn: "Luxury Weddings", sub: "خصوصية قصوى + أرشيف خاص للعائلة", subEn: "Maximum Privacy + Private Family Vault", img: "/portfolio/services/weddings.jpg" },
  { title: "برامج سوشل ميديا ومقابلات", titleEn: "TV & Social Media Shows", sub: "استوديو بث وتلفزيون وإضاءة سينمائية", subEn: "Broadcast Studio & Cinema Lighting", img: "/portfolio/services/tv-interviews.jpg" },
  { title: "توثيق المشاريع الميدانية", titleEn: "Project Documentation", sub: "توثيق احترافي لمراحل تنفيذ المشاريع", subEn: "Milestone & Field Documentation", img: "/portfolio/services/projects.jpg" },
  { title: "إعلانات تجارية ومنتجات", titleEn: "Commercial Campaigns", sub: "إنتاج تجاري وإضاءة استوديو 4K", subEn: "4K Studio Commercial Production", img: "/portfolio/services/commercials.jpg" },
];

const NLE_SERVICES = [
  {
    name: "تغطية الفعاليات والمناسبات",
    nameEn: "Events & Occasions",
    desc: "تغطية احترافية شاملة للفعاليات الكبرى والمناسبات الخاصة والعامة بعدة كاميرات وأرشيف منظم.",
    descEn: "Comprehensive multi-camera coverage for public & private events with organized cloud delivery.",
    img: "/portfolio/services/events.jpg",
  },
  {
    name: "أعراس",
    nameEn: "Weddings",
    desc: "توثيق فاخر لحفلات الزفاف بأسلوب سينمائي راقٍ وخصوصية قصوى مع رمز دخول عائلي خاص.",
    descEn: "Luxury cinematic wedding documentation with strict privacy and dedicated family access.",
    img: "/portfolio/services/weddings.jpg",
  },
  {
    name: "حفلات تخرج",
    nameEn: "Graduations",
    desc: "تغطية كاملة لدفع التخرج مع مجلد ورمز دخول مستقل لكل خريج وصلاحيات للتفاصيل والتكريم العام.",
    descEn: "Complete graduation batch coverage with private student folders and custom access codes.",
    img: "/portfolio/services/graduations.jpg",
  },
  {
    name: "مؤتمرات",
    nameEn: "Conferences",
    desc: "تصوير وتوثيق المؤتمرات والملتقيات الرسمية مع تغطية متعددة الزوايا وتسليم إعلامي سريع.",
    descEn: "Official summit & conference coverage with multi-angle filming and rapid press delivery.",
    img: "/portfolio/services/conferences.jpg",
  },
  {
    name: "ورش",
    nameEn: "Workshops",
    desc: "توثيق الورش التدريبية والدورات التفاعلية بلقطات احترافية تبرز التفاعل والمحتوى التدريبي.",
    descEn: "Documentary coverage for training workshops highlighting engagement and learning moments.",
    img: "/portfolio/services/workshops.jpg",
  },
  {
    name: "افتتاحات",
    nameEn: "Grand Openings",
    desc: "تغطية افتتاحات الشركات والمشاريع والمحلات بأسلوب بصري جذّاب يعزز انطلاقة العلامة التجارية.",
    descEn: "Dynamic visual coverage for store, company, and project launches to elevate brand impact.",
    img: "/portfolio/services/openings.jpg",
  },
  {
    name: "إعلانات تجارية",
    nameEn: "Commercial Ads",
    desc: "تصوير وإخراج إعلانات تجارية ومنتجات بإضاءة استوديو احترافية ترفع قيمة علامتك ومبيعاتك.",
    descEn: "Studio-lit commercial films and product shoots crafted to elevate brand value and sales.",
    img: "/portfolio/services/commercials.jpg",
  },
  {
    name: "توثيق المشاريع",
    nameEn: "Project Documentation",
    desc: "توثيق بصري دقيق لمراحل تنفيذ المشاريع الميدانية والهندسية والتنموية بأعلى معايير الجودة.",
    descEn: "Detailed visual documentation of engineering, construction, and development milestones.",
    img: "/portfolio/services/projects.jpg",
  },
  {
    name: "برامج سوشل ميديا وتلفزيون ومقابلات",
    nameEn: "Social, TV & Interviews",
    desc: "إنتاج وتصوير برامج البودكاست والمقابلات التلفزيونية ومحتوى السوشل ميديا بإعداد صوتي وبصري متكامل.",
    descEn: "Full broadcast & podcast studio production for TV shows, interviews, and social series.",
    img: "/portfolio/services/tv-interviews.jpg",
  },
  {
    name: "إدارة الحملات الإعلانية",
    nameEn: "Ad Campaign Management",
    desc: "تخطيط وتنفيذ وإدارة الحملات الإعلانية الرقمية المموّلة للوصول الدقيق للجمهور المستهدف.",
    descEn: "Strategic planning and management of targeted digital advertising campaigns.",
    img: "/portfolio/services/campaigns.jpg",
  },
  {
    name: "خدمات إنتاج الفيديو",
    nameEn: "Video Production",
    desc: "إنتاج الفيديو المتكامل من الفكرة والسيناريو والتصوير بدقة 4K حتى المونتاج والتلوين السينمائي.",
    descEn: "End-to-end 4K video production from script and filming to editing and color grading.",
    img: "/portfolio/services/video-production.jpg",
  },
  {
    name: "خدمات الموشن جرافيك",
    nameEn: "Motion Graphics",
    desc: "تصميم وتحريك فيديوهات موشن جرافيك إبداعية وشعارات متحركة تشرح خدماتك بأسلوب مشوّق.",
    descEn: "Creative 2D/3D motion graphics and animated logo intros that tell your story clearly.",
    img: "/portfolio/services/motion-graphics.jpg",
  },
  {
    name: "خدمات الإنتاج الصوتي",
    nameEn: "Audio Production",
    desc: "تسجيل وهندسة الصوت والتعليق الصوتي والمؤثرات السمعية بجودة بث احترافية داخل الاستوديو.",
    descEn: "Broadcast-grade voiceover recording, sound design, and studio audio engineering.",
    img: "/portfolio/services/audio-production.jpg",
  },
  {
    name: "خدمات التصميم الجرافيكي",
    nameEn: "Graphic Design",
    desc: "تصميم الهويات البصرية والمنشورات الإعلانية والمطبوعات بلمسة فنية متناسقة مع هوية مشروعك.",
    descEn: "Visual brand identities, social media kits, and print designs crafted with precision.",
    img: "/portfolio/services/graphic-design.jpg",
  },
];

const PIPELINE = [
  { n: "01", title: "التواصل", titleEn: "Contact", desc: "نستمع لتفاصيل مناسبتك ونحدد نوع التغطية في عدن.", descEn: "We listen to your goals and plan the ideal coverage in Aden." },
  { n: "02", title: "العرض", titleEn: "Proposal", desc: "نقدّم الباقة والمعدات وعدد الكاميرات المناسب.", descEn: "We tailor the package, gear, and camera setup for your budget." },
  { n: "03", title: "الاتفاق", titleEn: "Booking", desc: "نثبّت الموعد والتفاصيل ونبدأ التجهيز الميداني.", descEn: "We lock the date, schedule, and pre-production checklist." },
  { n: "04", title: "المهام", titleEn: "Crew Setup", desc: "نوزّع المصورين والعدسات والإضاءة حسب الجدول.", descEn: "We assign directors, cinematographers, lenses, and lighting." },
  { n: "05", title: "التنفيذ", titleEn: "Production", desc: "تصوير ميداني بدقة 4K متعدد الكاميرات.", descEn: "Multi-camera 4K cinema filming and live field direction." },
  { n: "06", title: "التسليم", titleEn: "Delivery", desc: "فرز المجلدات والمونتاج وإصدار رموز الدخول.", descEn: "Sorting folders, editing, color grading, and generating access codes." },
  { n: "07", title: "الأرشيف", titleEn: "Cloud Vault", desc: "حفظ سحابي آمن وبوابة عملاء دائمة.", descEn: "Secure cloud archiving accessible anytime via the Client Portal." },
];

const LIVE_CAMS = [
  { title: "المنصة والتكريم", lens: "50mm f/1.4", img: IM.b },
  { title: "العدسة السينمائية", lens: "35mm f/1.8", img: IM.a },
  { title: "الجمهور والتفاصيل", lens: "85mm f/1.2", img: IM.d },
  { title: "البورتريه والمنتجات", lens: "135mm f/2", img: IM.c },
];

const STUDIO_CORNERS = [
  { name: "ركن البورتريه", img: IM.b },
  { name: "ركن المنتجات", img: IM.c },
  { name: "ركن الحوار", img: IM.d },
  { name: "ركن الأفلام", img: IM.a },
];

const STUDIO_SHOTS = [
  { label: "المشهد", pos: "center", scale: 1, needle: 56 },
  { label: "الزاوية", pos: "25% 30%", scale: 1.45, needle: 30 },
  { label: "التفصيلة", pos: "80% 75%", scale: 2.1, needle: 10 },
];

const STORY_YEARS = [
  { year: 2021, title: "نقطة الانطلاق", text: "بدأت الحكاية بكاميرا واحدة وشغف بتوثيق اللحظات في عدن." },
  { year: 2022, title: "أول تغطيات", text: "تغطية أول المناسبات الجامعية وبناء ثقة الدفع والجهات." },
  { year: 2023, title: "توسّع الفريق", text: "انضمام مصورين ومونتيرين وتطوير معدات السينما والإضاءة." },
  { year: 2024, title: "هوية فوتوميديا", text: "تبلور الأسلوب السينمائي الخاص بفريق فوتوميديا عدن." },
  { year: 2025, title: "الأرشفة الذكية", text: "تنظيم ملفات كل دفعة ومناسبة داخل أرشيف سحابي منظم." },
  { year: 2026, title: "بوابة العملاء", text: "إطلاق بوابة عملاء برموز دخول فردية وصلاحيات مشتركة دقيقة." },
];

export function HomeClient({
  splashEnabled,
  sections,
  contacts,
  reviews,
  studentCount,
  detailsCount,
  whatsappClean,
  instagramUrl,
}: HomeClientProps) {
  const router = useRouter();
  const { lang, toggleLang, isEn } = useLang();
  const [showSplash, setShowSplash] = useState(splashEnabled);
  const [splashExiting, setSplashExiting] = useState(false);
  const [splashMuted, setSplashMuted] = useState(true);
  const [splashProgress, setSplashProgress] = useState(0);
  const introVideoRef = useRef<HTMLVideoElement>(null);
  const [scrollPct, setScrollPct] = useState(0);
  const [showTop, setShowTop] = useState(false);
  const [tc, setTc] = useState("00:00:02:14");

  // Interactive section states
  const [heroIdx, setHeroIdx] = useState(0);
  const [heroProg, setHeroProg] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  const [svcIdx, setSvcIdx] = useState(0);
  const [svcProg, setSvcProg] = useState(0);
  const [svcPaused, setSvcPaused] = useState(false);

  const [flowIdx, setFlowIdx] = useState(0);
  const [flowPaused, setFlowPaused] = useState(false);

  const [liveCam, setLiveCam] = useState(0);
  const [cornerIdx, setCornerIdx] = useState(0);
  const [shotIdx, setShotIdx] = useState(0);

  const [yearIdx, setYearIdx] = useState(0);
  const [yearPaused, setYearPaused] = useState(false);

  const secMap = new Map(sections.map((s) => [s.id, s]));
  const isVisible = (id: string) => secMap.get(id)?.visible !== false;

  // Scroll progress & reveal observer
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
      setShowTop(window.scrollY > 550);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add("in");
        });
      },
      { threshold: 0.1 }
    );
    document.querySelectorAll(".pm-reveal").forEach((el) => obs.observe(el));

    return () => {
      window.removeEventListener("scroll", onScroll);
      obs.disconnect();
    };
  }, []);

  const dismissSplash = () => {
    if (splashExiting) return;
    setSplashExiting(true);
    setTimeout(() => setShowSplash(false), 550);
  };

  // Cinema Logo Intro Video Splash: safety fallback + Escape key to skip
  useEffect(() => {
    if (!showSplash) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismissSplash();
    };
    window.addEventListener("keydown", onKey);
    const safetyTimer = setTimeout(() => dismissSplash(), 10500);
    return () => {
      window.removeEventListener("keydown", onKey);
      clearTimeout(safetyTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showSplash]);

  // Live broadcast timecode
  useEffect(() => {
    let f = 14;
    let s = 2;
    const id = setInterval(() => {
      if (document.hidden) return;
      f = (f + 1) % 25;
      if (f === 0) s = (s + 1) % 60;
      setTc(`00:00:${String(s).padStart(2, "0")}:${String(f).padStart(2, "0")}`);
    }, 80);
    return () => clearInterval(id);
  }, []);

  // Hero auto-advance
  useEffect(() => {
    if (heroPaused) return;
    const id = setInterval(() => {
      if (document.hidden) return;
      setHeroProg((p) => {
        if (p >= 100) {
          setHeroIdx((i) => (i + 1) % HERO_SHOTS.length);
          return 0;
        }
        return p + 1.6;
      });
    }, 80);
    return () => clearInterval(id);
  }, [heroPaused]);

  // Services NLE playhead auto-scrub
  useEffect(() => {
    if (svcPaused) return;
    const id = setInterval(() => {
      if (document.hidden) return;
      setSvcProg((p) => {
        if (p >= 100) {
          setSvcIdx((i) => (i + 1) % NLE_SERVICES.length);
          return 0;
        }
        return p + 2.2;
      });
    }, 80);
    return () => clearInterval(id);
  }, [svcPaused]);

  // Workflow, Live Cams, Studio, Story loops
  useEffect(() => {
    const id = setInterval(() => {
      if (document.hidden) return;
      if (!flowPaused) setFlowIdx((i) => (i + 1) % PIPELINE.length);
      setLiveCam((c) => (c + 1) % LIVE_CAMS.length);
      setShotIdx((s) => (s + 1) % STUDIO_SHOTS.length);
      if (!yearPaused) setYearIdx((y) => (y + 1) % STORY_YEARS.length);
    }, 3600);
    return () => clearInterval(id);
  }, [flowPaused, yearPaused]);

  const activeHero = HERO_SHOTS[heroIdx];
  const activeSvc = NLE_SERVICES[svcIdx];
  const activeFlow = PIPELINE[flowIdx];
  const activeCorner = STUDIO_CORNERS[cornerIdx];
  const activeShot = STUDIO_SHOTS[shotIdx];
  const activeYear = STORY_YEARS[yearIdx];
  const whatsappUrl = `https://wa.me/967${whatsappClean}`;
  const playheadPct = ((svcIdx + svcProg / 100) / NLE_SERVICES.length) * 100;

  // Secret copyright click counter (single click navigates to /admin)
  const splashRef = useRef<HTMLDivElement>(null);

  return (
    <div>
      {/* Top Scroll Progress Line */}
      <div className="fixed inset-x-0 top-0 z-[120] h-[3px] pointer-events-none">
        <div
          className="h-full bg-[var(--primary)] origin-right transition-transform duration-75"
          style={{ transform: `scaleX(${scrollPct / 100})` }}
        />
      </div>

      {/* 0. CINEMATIC LOGO INTRO VIDEO SPLASH */}
      {showSplash && (
        <div
          ref={splashRef}
          role="dialog"
          aria-modal="true"
          aria-label="إنترو شعار فوتوميديا"
          className={`fixed inset-0 z-[200] flex items-center justify-center overflow-hidden bg-[#050507] text-white transition-all duration-500 ${
            splashExiting ? "pointer-events-none scale-105 opacity-0" : "opacity-100"
          }`}
        >
          {/* Ambient Copper Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(65%_55%_at_50%_50%,rgba(232,122,36,0.16),transparent_70%)]"
          />

          {/* Cinema Video Stage */}
          <div className="relative h-full w-full max-w-[1440px] flex items-center justify-center px-3 py-14 sm:px-8">
            <div className="relative w-full max-h-[82vh] aspect-video overflow-hidden rounded-2xl border border-white/10 bg-black shadow-[0_24px_90px_rgba(0,0,0,0.85)]">
              <video
                ref={introVideoRef}
                src="/brand/intro.mp4"
                autoPlay
                muted={splashMuted}
                playsInline
                preload="auto"
                onTimeUpdate={(e) => {
                  const v = e.currentTarget;
                  if (v.duration > 0) {
                    setSplashProgress(Math.min(100, (v.currentTime / v.duration) * 100));
                  }
                }}
                onEnded={dismissSplash}
                onError={dismissSplash}
                className="h-full w-full object-contain bg-black"
              />

              {/* Subtle Viewfinder Corner Ticks */}
              <span aria-hidden="true" className="pointer-events-none absolute top-3.5 right-3.5 h-4 w-4 border-t-2 border-r-2 border-[var(--primary)]/80" />
              <span aria-hidden="true" className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 border-t-2 border-l-2 border-[var(--primary)]/80" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-3.5 right-3.5 h-4 w-4 border-b-2 border-r-2 border-[var(--primary)]/80" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-3.5 left-3.5 h-4 w-4 border-b-2 border-l-2 border-[var(--primary)]/80" />

              {/* Bottom Video Progress Bar */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-white/10">
                <div
                  className="h-full bg-[var(--primary)] transition-all duration-150"
                  style={{ width: `${splashProgress}%` }}
                />
              </div>
            </div>
          </div>

          {/* Top Bar: Studio Badge & Audio/Skip Controls */}
          <div className="absolute inset-x-0 top-0 flex items-center justify-between px-5 py-4 sm:px-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/60 px-3.5 py-1.5 text-[11px] font-bold tracking-wide text-white/90 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[var(--primary)]" />
              <span>PHOTOMEDIA · ADEN</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={splashMuted ? "تشغيل الصوت" : "كتم الصوت"}
                onClick={() => {
                  const next = !splashMuted;
                  setSplashMuted(next);
                  if (introVideoRef.current) {
                    introVideoRef.current.muted = next;
                  }
                }}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-md transition-colors hover:border-[var(--primary)]"
              >
                {splashMuted ? (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={dismissSplash}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/20 bg-black/65 px-4 text-xs font-bold text-white backdrop-blur-md transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary)]"
              >
                <span>{isEn ? "Skip Intro" : "تخطي الإنترو"}</span>
                <span aria-hidden="true">{isEn ? "→" : "←"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1. STICKY HEADER */}
      <Navbar sections={sections} />

      <main id="main-content">
        {/* 2. HERO VIEWFINDER */}
        {isVisible("hero") && (
          <section
            id="hero"
            aria-label="الواجهة"
            className="relative min-h-[100svh] bg-[#000a19] px-3 pt-[76px] pb-3.5 text-white select-none sm:px-4"
          >
            <div className="relative h-[calc(100svh-90px)] min-h-[560px] overflow-hidden rounded-[26px] bg-black">
              <img
                src={activeHero.img}
                alt={activeHero.label}
                width={1440}
                height={900}
                fetchPriority="high"
                className="anim-kb absolute inset-0 h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#000a19]/95 via-[#000a19]/30 to-[#000a19]/50"
              />

              {/* Viewfinder corner brackets */}
              <span aria-hidden="true" className="pointer-events-none absolute top-5 right-5 h-7 w-7 border-t-2 border-r-2 border-white/80" />
              <span aria-hidden="true" className="pointer-events-none absolute top-5 left-5 h-7 w-7 border-t-2 border-l-2 border-white/80" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-5 right-5 h-7 w-7 border-b-2 border-r-2 border-white/80" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-5 left-5 h-7 w-7 border-b-2 border-l-2 border-white/80" />

              {/* HUD Top */}
              <div className="absolute inset-x-8 top-8 z-10 flex items-center justify-between font-mono text-xs" dir="ltr">
                <div className="inline-flex items-center gap-2 rounded-lg bg-black/55 px-3 py-1.5 backdrop-blur-sm">
                  <span className="anim-blink inline-block h-2.5 w-2.5 rounded-full bg-[#ef4444]" />
                  <span>REC {tc}</span>
                </div>
                <div className="hidden items-center gap-3 rounded-lg bg-black/55 px-3 py-1.5 backdrop-blur-sm sm:inline-flex">
                  <span>4K 25P · ISO 800</span>
                </div>
              </div>

              {/* Audio VU Meter Bottom Left */}
              <div className="absolute bottom-9 left-8 z-10 hidden items-center gap-2 rounded-lg bg-black/55 px-3 py-2 font-mono text-[11px] sm:flex" dir="ltr">
                <span>CH1/CH2</span>
                <div className="flex h-3.5 items-end gap-0.5">
                  {[0, 1, 2, 3, 4].map((b) => (
                    <span
                      key={b}
                      className="anim-vu w-[3px] rounded-sm bg-[#22c55e]"
                      style={{ animationDelay: `${b * 0.12}s` }}
                    />
                  ))}
                </div>
              </div>

              {/* Lower-Third Headline Overlay */}
              <div className="absolute right-6 bottom-24 z-10 max-w-2xl sm:right-10 lg:right-12">
                <h1 className="inline-block rounded-xl bg-[var(--primary)] px-4 py-2 text-2xl font-extrabold leading-snug text-white shadow-xl sm:text-4xl lg:text-[42px]">
                  {isEn ? activeHero.titleEn : activeHero.title}
                </h1>
                <p className="mt-3 max-w-xl rounded-full border border-white/20 bg-black/65 px-4 py-2 text-xs text-white/95 backdrop-blur-md sm:text-sm">
                  {isEn ? activeHero.subEn : activeHero.sub}
                </p>
              </div>

              {/* Vertical Shot Strip (Left side in RTL) */}
              <div className="absolute top-24 bottom-28 left-5 z-10 hidden w-36 flex-col gap-2.5 lg:flex">
                <span className="text-[11px] font-medium text-white/80">لقطات من خدماتنا</span>
                {HERO_SHOTS.map((shot, idx) => (
                  <button
                    key={shot.label}
                    type="button"
                    onClick={() => {
                      setHeroIdx(idx);
                      setHeroProg(0);
                    }}
                    className={`relative flex-1 overflow-hidden rounded-xl border-2 text-right transition-transform ${
                      idx === heroIdx
                        ? "scale-[1.03] border-[var(--primary)]"
                        : "border-transparent opacity-75 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={shot.img}
                      alt={shot.label}
                      width={160}
                      height={90}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute inset-x-2 bottom-1.5 text-[11px] font-bold text-white drop-shadow">
                      {shot.label}
                    </span>
                  </button>
                ))}
              </div>

              {/* Hero Actions Bottom Right */}
              <div className="absolute right-6 bottom-8 z-10 flex flex-wrap gap-2.5 sm:right-10 lg:right-12">
                <Link
                  href="/portal"
                  className="inline-flex h-11 items-center rounded-full bg-[var(--primary)] px-6 text-sm font-bold text-white shadow-lg transition-transform hover:-translate-y-0.5"
                >
                  دخول أرشيف العملاء ←
                </Link>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center rounded-full border border-white/25 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/20"
                >
                  احجز تغطية
                </a>
              </div>

              {/* Pause button */}
              <button
                type="button"
                onClick={() => setHeroPaused((v) => !v)}
                aria-label={heroPaused ? "تشغيل الحركة" : "إيقاف الحركة"}
                className="absolute bottom-8 left-24 z-10 hidden h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/60 text-white sm:inline-flex"
              >
                {heroPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              </button>

              {/* Shot Progress Line */}
              <div className="absolute inset-x-0 bottom-0 z-10 h-1 bg-white/15">
                <div
                  className="h-full origin-right bg-[var(--primary)]"
                  style={{ transform: `scaleX(${heroProg / 100})` }}
                />
              </div>
            </div>
          </section>
        )}

        {/* 3. WORKS INFINITE REEL */}
        {isVisible("works") && (
          <section id="works" className="py-20 lg:py-28">
            <div className="pm-reveal mx-auto max-w-[1280px] px-4 sm:px-8">
              <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="text-xs font-bold text-[var(--primary)]">{isEn ? "Our Works" : "أعمالنا"}</div>
                  <h2 className="mt-1 text-3xl font-extrabold sm:text-4xl">
                    {isEn ? "Featured Works" : "أعمالنا"}
                    <span className="mt-1 block text-xl font-bold text-[var(--primary)] sm:text-2xl">
                      {isEn ? "Our work speaks for itself." : "أعمالنا تتحدّث عن نفسها."}
                    </span>
                  </h2>
                </div>
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center rounded-full border border-[var(--border)] bg-[var(--card)] px-5 text-sm font-bold shadow-xs transition-colors hover:border-[var(--primary)]"
                >
                  {isEn ? "All Works →" : "كل الأعمال ←"}
                </a>
              </div>
            </div>

            <div className="reel-mask">
              <div className="anim-reel flex w-max gap-5">
                {[...WORKS, ...WORKS].map((w, idx) => (
                  <article
                    key={idx}
                    className="w-[330px] shrink-0 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-sm transition-transform duration-300 hover:-translate-y-1.5 sm:w-[370px]"
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-[var(--muted)]">
                      <img
                        src={w.img}
                        alt={w.title}
                        width={400}
                        height={250}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="text-base font-bold">{isEn ? w.titleEn : w.title}</h3>
                      <p className="mt-1 text-xs font-semibold text-[var(--primary)]">{isEn ? w.subEn : w.sub}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 4. SERVICES + NLE TIMELINE */}
        {isVisible("services") && (
          <section id="services" className="bg-[var(--muted)] py-20 lg:py-28">
            <div className="pm-reveal mx-auto max-w-[1280px] px-4 sm:px-8">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="text-xs font-bold text-[var(--primary)]">{isEn ? "Our Services" : "خدماتنا"}</div>
                  <h2 className="mt-1 text-3xl font-extrabold sm:text-4xl">
                    {isEn ? "Our Services" : "خدماتنا"}
                    <span className="mt-1 block text-xl font-bold text-[var(--primary)] sm:text-2xl">
                      {isEn ? "From first concept to cloud archive." : "من الفكرة إلى الأرشيف."}
                    </span>
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSvcPaused((v) => !v)}
                    aria-label={svcPaused ? (isEn ? "Play timeline" : "تشغيل الشريط") : (isEn ? "Pause timeline" : "إيقاف الشريط")}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)]"
                  >
                    {svcPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                  </button>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center rounded-full border border-[var(--border)] bg-[var(--card)] px-5 text-sm font-bold"
                  >
                    {isEn ? "Request a Service →" : "اطلب خدمة ←"}
                  </a>
                </div>
              </div>

              {/* Scroll-Driven 3D Interactive Services Presentation */}
              <ServicesScrollStage
                whatsappUrl={whatsappUrl}
                onActiveServiceChange={(idx) => {
                  setSvcIdx(idx);
                  setSvcProg(0);
                }}
              />

              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="text-base font-extrabold sm:text-lg">
                  {isEn ? "All 14 Photomedia Services (NLE Studio)" : "دليل جميع خدمات فوتوميديا الـ 14 (شريط المونتاج)"}
                </h3>
                <span className="font-mono text-xs text-[var(--muted-fg)]" dir="ltr">
                  {svcIdx + 1} / {NLE_SERVICES.length}
                </span>
              </div>

              <div className="mb-4 flex gap-2 overflow-x-auto pb-2">
                {NLE_SERVICES.map((s, idx) => (
                  <button
                    key={s.name}
                    type="button"
                    onClick={() => {
                      setSvcIdx(idx);
                      setSvcProg(0);
                    }}
                    className={`h-10 shrink-0 rounded-full border px-4 text-xs font-bold transition-colors sm:text-sm ${
                      idx === svcIdx
                        ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                        : "border-[var(--border)] bg-[var(--card)] text-[var(--muted-fg)] hover:border-[var(--primary)]"
                    }`}
                  >
                    {isEn ? s.nameEn : s.name}
                  </button>
                ))}
              </div>

              <div className="relative h-[340px] overflow-hidden rounded-2xl bg-black sm:h-[460px]">
                <img
                  src={activeSvc.img}
                  alt={isEn ? activeSvc.nameEn : activeSvc.name}
                  width={1200}
                  height={500}
                  loading="lazy"
                  className="anim-kb h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#000a19]/90 via-transparent to-transparent"
                />
                <span className="absolute top-4 left-4 rounded-lg bg-black/70 px-3 py-1.5 font-mono text-xs text-white" dir="ltr">
                  {tc}
                </span>
                <div className="absolute right-6 bottom-6 max-w-xl">
                  <div className="inline-block rounded-lg bg-[var(--primary)] px-4 py-1.5 text-lg font-extrabold text-white sm:text-2xl">
                    {isEn ? activeSvc.nameEn : activeSvc.name}
                  </div>
                  <p className="mt-2 rounded-xl bg-black/75 px-4 py-2.5 text-sm text-white backdrop-blur-md">
                    {isEn ? activeSvc.descEn : activeSvc.desc}
                  </p>
                </div>
              </div>

              {/* NLE Timeline Scrubber */}
              <div className="relative mt-3.5 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
                <div className="flex justify-between border-b border-[var(--border)] pb-2 font-mono text-[11px] text-[var(--muted-fg)]" dir="ltr">
                  <span>00:00</span>
                  <span>00:03</span>
                  <span>00:07</span>
                  <span>00:11</span>
                  <span>00:15</span>
                  <span>00:19</span>
                </div>
                <div className="relative mt-2.5 grid grid-cols-7 gap-1.5">
                  {NLE_SERVICES.map((s, idx) => (
                    <button
                      key={s.name}
                      type="button"
                      aria-label={s.name}
                      onClick={() => {
                        setSvcIdx(idx);
                        setSvcProg(0);
                      }}
                      className={`h-12 overflow-hidden rounded-lg border-2 transition-opacity ${
                        idx === svcIdx ? "border-[var(--primary)] opacity-100" : "border-transparent opacity-65"
                      }`}
                    >
                      <img src={s.img} alt="" width={100} height={50} className="h-full w-full object-cover" />
                    </button>
                  ))}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-[-6px] bottom-[-6px] w-[2.5px] bg-[#ef4444] shadow-[0_0_10px_#ef4444]"
                    style={{ right: `${Math.min(98, playheadPct)}%` }}
                  />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 5. WORKFLOW 7-STEP PIPELINE + SYSTEM HUB */}
        {isVisible("workflow") && (
          <section id="workflow" className="py-20 lg:py-28">
            <div className="pm-reveal mx-auto max-w-[1280px] px-4 sm:px-8">
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <div className="text-xs font-bold text-[var(--primary)]">{isEn ? "Workflow" : "آلية عملنا"}</div>
                  <h2 className="mt-1 text-3xl font-extrabold sm:text-4xl">
                    {isEn ? "Our Workflow" : "آلية عملنا"}
                    <span className="mt-1 block text-xl font-bold text-[var(--primary)] sm:text-2xl">
                      {isEn ? "From first message… to the final archived file." : "من أول رسالة… إلى آخر ملف في الأرشيف."}
                    </span>
                  </h2>
                </div>
                <div className="grid grid-cols-3 gap-3 lg:col-span-6">
                  <div className="rounded-2xl border border-[var(--primary)]/20 bg-[var(--p50)] p-5">
                    <div className="font-mono text-2xl font-extrabold text-[var(--primary)] tabular-nums sm:text-3xl">
                      {studentCount}
                    </div>
                    <div className="mt-1 text-xs font-semibold text-[var(--muted-fg)]">{isEn ? "Archived Graduates" : "خريجاً مؤرشفاً"}</div>
                  </div>
                  <div className="rounded-2xl border border-[var(--primary)]/20 bg-[var(--p50)] p-5">
                    <div className="font-mono text-2xl font-extrabold text-[var(--primary)] tabular-nums sm:text-3xl">
                      {detailsCount}
                    </div>
                    <div className="mt-1 text-xs font-semibold text-[var(--muted-fg)]">{isEn ? "Detail Photos" : "صورة تفاصيل"}</div>
                  </div>
                  <div className="rounded-2xl border border-[var(--primary)]/20 bg-[var(--p50)] p-5">
                    <div className="font-mono text-2xl font-extrabold text-[var(--primary)] tabular-nums sm:text-3xl">
                      100%
                    </div>
                    <div className="mt-1 text-xs font-semibold text-[var(--muted-fg)]">{isEn ? "Private Secure Vault" : "أرشفة خاصة آمنة"}</div>
                  </div>
                </div>
              </div>

              <div className="mt-9 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
                {PIPELINE.map((step, idx) => (
                  <button
                    key={step.n}
                    type="button"
                    onClick={() => setFlowIdx(idx)}
                    className={`rounded-xl border p-3.5 text-center transition-transform ${
                      idx === flowIdx
                        ? "-translate-y-1 border-[var(--primary)] bg-[var(--primary)] text-white shadow-lg"
                        : "border-[var(--border)] bg-[var(--card)]"
                    }`}
                  >
                    <div className="font-mono text-[11px] opacity-75">{step.n}</div>
                    <div className="mt-1 text-sm font-bold">{isEn ? step.titleEn : step.title}</div>
                  </button>
                ))}
              </div>
              <div className="mt-4 h-1 overflow-hidden rounded-full bg-[var(--border)]">
                <div
                  className="h-full bg-[var(--primary)] transition-all duration-500"
                  style={{ width: `${((flowIdx + 1) / PIPELINE.length) * 100}%` }}
                />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
                <div>
                  <div className="font-mono text-xs font-bold text-[var(--primary)]">
                    {flowIdx + 1} / {PIPELINE.length}
                  </div>
                  <h3 className="text-lg font-bold">{isEn ? activeFlow.titleEn : activeFlow.title}</h3>
                  <p className="text-sm text-[var(--muted-fg)]">{isEn ? activeFlow.descEn : activeFlow.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setFlowPaused((v) => !v)}
                  aria-label={flowPaused ? "تشغيل الخطوات" : "إيقاف الخطوات"}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--muted)]"
                >
                  {flowPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </section>
        )}

        {/* 6. LIVE MULTI-CAM */}
        {isVisible("live") && (
          <section id="live" className="bg-[var(--muted)] py-20 lg:py-28">
            <div className="pm-reveal mx-auto max-w-[1280px] px-4 sm:px-8">
              <div className="mb-8">
                <div className="text-xs font-bold text-[var(--primary)]">{isEn ? "Live Coverage" : "التغطية المباشرة"}</div>
                <h2 className="mt-1 text-3xl font-extrabold sm:text-4xl">
                  {isEn ? "Multi-Cam Live" : "البث المباشر"}
                  <span className="mt-1 block text-xl font-bold text-[var(--primary)] sm:text-2xl">
                    {isEn ? "Every camera… a new angle of the story." : "كل كاميرا… زاوية جديدة للحكاية."}
                  </span>
                </h2>
              </div>

              <div className="flex flex-col gap-3 sm:h-[340px] sm:flex-row">
                {LIVE_CAMS.map((cam, idx) => {
                  const isLive = idx === liveCam;
                  const isNext = idx === (liveCam + 1) % LIVE_CAMS.length;
                  return (
                    <button
                      key={cam.title}
                      type="button"
                      onClick={() => setLiveCam(idx)}
                      className={`relative min-h-[160px] overflow-hidden rounded-2xl border-2 text-right transition-all duration-500 ${
                        isLive
                          ? "flex-[2.6] border-[#ef4444]"
                          : isNext
                            ? "flex-1 border-[#16a34a]"
                            : "flex-1 border-[var(--border)]"
                      }`}
                    >
                      <img
                        src={cam.img}
                        alt={cam.title}
                        width={600}
                        height={360}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      <span
                        className={`absolute top-3 right-3 rounded-full px-3 py-1 text-[11px] font-bold text-white ${
                          isLive ? "bg-[#ef4444]" : isNext ? "bg-[#16a34a]" : "bg-black/65"
                        }`}
                      >
                        {isLive ? `مباشر · CAM ${idx + 1}` : isNext ? `التالي · CAM ${idx + 1}` : `CAM ${idx + 1}`}
                      </span>
                      <div className="absolute inset-x-3 bottom-3 flex justify-between text-xs font-bold text-white drop-shadow">
                        <span>{cam.title}</span>
                        <span dir="ltr">{cam.lens}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* 7. STUDIO + LENS FOCUS SCALE */}
        {isVisible("studio") && (
          <section id="studio" className="py-20 lg:py-28">
            <div className="pm-reveal mx-auto max-w-[1280px] px-4 sm:px-8">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="text-xs font-bold text-[var(--primary)]">{isEn ? "The Studio" : "الاستوديو"}</div>
                  <h2 className="mt-1 text-3xl font-extrabold sm:text-4xl">
                    {isEn ? "Our Studio" : "الاستوديو"}
                    <span className="mt-1 block text-xl font-bold text-[var(--primary)] sm:text-2xl">
                      {isEn ? "Your vision, crafted in every detail." : "فكرتك، مرسومة بكل تفاصيلها."}
                    </span>
                  </h2>
                </div>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center rounded-full bg-[var(--primary)] px-6 text-sm font-bold text-white"
                >
                  {isEn ? "Book the Studio →" : "احجز الاستوديو ←"}
                </a>
              </div>

              <div className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {STUDIO_CORNERS.map((c, idx) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => {
                      setCornerIdx(idx);
                      setShotIdx(0);
                    }}
                    className={`flex items-center gap-3 rounded-xl border p-2 text-right transition-colors ${
                      idx === cornerIdx
                        ? "border-[var(--primary)] bg-[var(--accent)]"
                        : "border-[var(--border)] bg-[var(--card)]"
                    }`}
                  >
                    <img src={c.img} alt="" width={54} height={40} className="h-10 w-14 rounded-lg object-cover" />
                    <span className="text-xs font-bold sm:text-sm">{c.name}</span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4 sm:h-[360px]">
                {STUDIO_SHOTS.map((sh, idx) => (
                  <button
                    key={sh.label}
                    type="button"
                    onClick={() => setShotIdx(idx)}
                    className={`relative h-56 overflow-hidden rounded-2xl bg-black sm:h-full ${
                      idx === shotIdx ? "ring-3 ring-[var(--primary)]" : "opacity-75"
                    }`}
                  >
                    <img
                      src={activeCorner.img}
                      alt={sh.label}
                      width={400}
                      height={360}
                      className="h-full w-full object-cover transition-transform duration-700"
                      style={{ objectPosition: sh.pos, transform: `scale(${sh.scale})` }}
                    />
                    <span className="absolute right-3 bottom-3 text-xs font-bold text-white drop-shadow">
                      {sh.label}
                    </span>
                  </button>
                ))}
                <div className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
                  <div>
                    <div className="text-xs font-bold text-[var(--primary)]">
                      {activeCorner.name} · اللقطة {shotIdx + 1} من 3
                    </div>
                    <h3 className="mt-2 text-xl font-extrabold">لكل تفصيلة حسابها.</h3>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShotIdx((s) => (s + 2) % 3)}
                      aria-label="اللقطة السابقة"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)]"
                    >
                      →
                    </button>
                    <button
                      type="button"
                      onClick={() => setShotIdx((s) => (s + 1) % 3)}
                      aria-label="اللقطة التالية"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)]"
                    >
                      ←
                    </button>
                  </div>
                </div>
              </div>

              {/* Lens Focus Distance Scale */}
              <div className="relative mt-5 rounded-xl border border-[var(--border)] bg-[var(--card)] px-5 py-3.5">
                <div className="flex justify-between font-mono text-xs font-semibold text-[var(--muted-fg)]" dir="ltr">
                  <span>0.5</span>
                  <span>0.7</span>
                  <span>1</span>
                  <span>1.5</span>
                  <span>2</span>
                  <span>3</span>
                  <span>5</span>
                  <span>∞ م</span>
                </div>
                <div
                  aria-hidden="true"
                  className="absolute top-1.5 bottom-1.5 w-[3px] rounded-full bg-[#ef4444] shadow-[0_0_10px_#ef4444] transition-all duration-500"
                  style={{ right: `${activeShot.needle}%` }}
                />
              </div>
            </div>
          </section>
        )}

        {/* 8. CLIENT PORTAL SHOWCASE */}
        {isVisible("portalshow") && (
          <section id="portalshow" className="bg-[var(--muted)] py-20 lg:py-28">
            <div className="pm-reveal mx-auto max-w-[1280px] px-4 sm:px-8">
              <div className="mb-8">
                <div className="text-xs font-bold text-[var(--primary)]">{isEn ? "Client Portal" : "بوابة العملاء"}</div>
                <h2 className="mt-1 text-3xl font-extrabold sm:text-4xl">
                  {isEn ? "Your Private Archive" : "أرشيفك الخاص"}
                  <span className="mt-1 block text-xl font-bold text-[var(--primary)] sm:text-2xl">
                    {isEn ? "Your photos & 4K videos… unlocked with your personal code." : "صورك وفيديوهاتك… برمز دخول لك وحدك."}
                  </span>
                </h2>
              </div>

              <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-xl">
                <div className="flex items-center gap-2 border-b border-[var(--border)] bg-[var(--muted)] px-4 py-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-strong)]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-strong)]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-strong)]" />
                  <span className="mx-auto rounded-full bg-[var(--card)] px-4 py-1 font-mono text-xs text-[var(--muted-fg)]" dir="ltr">
                    photomedia / portal
                  </span>
                </div>
                <div className="grid grid-cols-1 items-center gap-8 bg-gradient-to-l from-[var(--p50)] to-[var(--card)] p-6 sm:p-12 lg:grid-cols-12">
                  <div className="space-y-4 lg:col-span-7">
                    <h3 className="text-2xl font-extrabold leading-snug sm:text-3xl">
                      {isEn
                        ? "A personal access code for every graduate & client, with permissions you control."
                        : "رمز دخول لكل خريج وعميل، وصلاحيات تُمنح بقرارك."}
                    </h3>
                    <p className="text-sm text-[var(--muted-fg)] sm:text-base">
                      {isEn
                        ? "Activate your code on first login with your name & phone, browse 4K photos and videos, select album favorites, and rate the service."
                        : "فعّل رمزك لأول مرة بالاسم ورقم الهاتف، تصفّح صورك وفيديوهاتك بدقة 4K، اختر المفضلة للألبوم، وقيّم الخدمة مباشرة."}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {(isEn
                        ? ["First-Login Verification", "4K Photos & Video", "Details Folder", "Shared Honors", "Album Favorites"]
                        : ["تفعيل أول دخول", "صور وفيديو 4K", "مجلد التفاصيل", "تكريم عام ومشترك", "المفضلة للألبوم"]
                      ).map(
                        (chip) => (
                          <span
                            key={chip}
                            className="rounded-full border border-[var(--border)] bg-[var(--card)] px-3.5 py-1.5 text-xs font-bold text-[var(--primary)]"
                          >
                            {chip}
                          </span>
                        )
                      )}
                    </div>
                    <div className="pt-2">
                      <Link
                        href="/portal"
                        className="inline-flex h-11 items-center rounded-full bg-[var(--primary)] px-6 text-sm font-bold text-white"
                      >
                        {isEn ? "Open Client Portal →" : "افتح بوابة العملاء ←"}
                      </Link>
                    </div>
                  </div>
                  <div className="relative flex items-center justify-center py-4 lg:col-span-5">
                    <div aria-hidden="true" className="anim-spin-slow absolute h-72 w-72 rounded-full border-2 border-dashed border-[var(--primary)]/35" />
                    <Tilt3DCard className="anim-float relative w-64 rounded-2xl border border-[var(--primary)]/30 bg-[#0b0b0d] p-3 shadow-2xl">
                      <img
                        src="/3d/cloud-vault.jpg"
                        alt="أرشيف فوتوميديا السحابي الآمن"
                        width={400}
                        height={400}
                        loading="lazy"
                        className="aspect-square w-full rounded-xl object-contain bg-[#0b0b0d]"
                      />
                      <div className="mt-2 flex items-center justify-between px-1 text-[11px] font-bold text-white">
                        <span>أرشيفك الخاص المشفّر</span>
                        <span className="font-mono text-[var(--primary)]" dir="ltr">4K VAULT</span>
                      </div>
                    </Tilt3DCard>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 9. STORY (من نحن) + PUBLISHED REVIEWS */}
        {isVisible("story") && (
          <section id="story" className="py-20 lg:py-28">
            <div className="pm-reveal mx-auto max-w-[1280px] px-4 sm:px-8">
              <div className="mb-6 flex items-end justify-between gap-4">
                <div>
                  <div className="text-xs font-bold text-[var(--primary)]">{isEn ? "About Us" : "من نحن"}</div>
                  <h2 className="mt-1 text-3xl font-extrabold sm:text-4xl">
                    {isEn ? "We don't just count years" : "لسنا نعدّ الأعوام"}
                    <span className="mt-1 block text-xl font-bold text-[var(--primary)] sm:text-2xl">
                      {isEn ? "we leave stories worth telling." : "بل نترك فيها أثراً يُروى."}
                    </span>
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setYearPaused((v) => !v)}
                  aria-label={yearPaused ? "تشغيل الأعوام" : "إيقاف الأعوام"}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)]"
                >
                  {yearPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                </button>
              </div>

              <div className="font-mono text-7xl font-extrabold leading-none text-[var(--primary)] opacity-15 tabular-nums sm:text-9xl">
                {activeYear.year}
              </div>

              <div className="mt-4 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <span className="inline-block -rotate-1 rounded-xl bg-[var(--primary)] px-5 py-2 text-sm font-bold text-white shadow-lg">
                    {activeYear.title}
                  </span>
                  <p className="mt-4 max-w-lg text-base text-[var(--muted-fg)] sm:text-lg">
                    {activeYear.text}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {STORY_YEARS.map((y, idx) => (
                      <button
                        key={y.year}
                        type="button"
                        onClick={() => setYearIdx(idx)}
                        className={`rounded-full border px-4 py-1.5 font-mono text-xs font-bold ${
                          idx === yearIdx
                            ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                            : "border-[var(--border)] bg-[var(--card)]"
                        }`}
                      >
                        {y.year}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[var(--border)] bg-[var(--muted)] p-5 lg:col-span-6">
                  {[
                    { img: IM.a, cap: "الكادر الأول", rot: "-rotate-2" },
                    { img: IM.b, cap: "أول تخرج", rot: "rotate-2 mt-4" },
                    { img: IM.d, cap: "عدن", rot: "rotate-1" },
                    { img: IM.c, cap: "الاستوديو", rot: "-rotate-2 -mt-2" },
                  ].map((p) => (
                    <div key={p.cap} className={`rounded-md bg-white p-2 pb-6 shadow-md transition-transform hover:rotate-0 ${p.rot}`}>
                      <img src={p.img} alt={p.cap} width={280} height={210} className="aspect-[4/3] w-full object-cover" />
                      <span className="mt-1.5 block text-[11px] font-bold text-[#0a1b3d]">{p.cap}</span>
                    </div>
                  ))}
                </div>
              </div>

              {reviews.length > 0 && (
                <div className="mt-16 grid grid-cols-1 gap-4 md:grid-cols-2">
                  {reviews.slice(0, 4).map((r) => (
                    <article key={r.id} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xs">
                      <div className="text-base text-amber-500" aria-label={`${r.stars} من 5 نجوم`}>
                        {"★".repeat(r.stars)}
                      </div>
                      <p className="mt-2 text-sm leading-relaxed">“{r.comment}”</p>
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

        {/* 10. DUAL 50/50 CTA CARD */}
        {isVisible("contact") && (
          <section id="contact" className="pb-16">
            <div className="pm-reveal mx-auto max-w-[1280px] px-4 sm:px-8">
              <div className="grid grid-cols-1 overflow-hidden rounded-[28px] border border-[var(--border)] shadow-lg md:grid-cols-2">
                <div className="flex flex-col justify-between gap-6 bg-[var(--p50)] p-8 sm:p-12">
                  <div>
                    <h2 className="text-2xl font-extrabold sm:text-3xl">{isEn ? "Contact Us" : "تواصل معنا"}</h2>
                    <p className="mt-2 text-sm text-[var(--muted-fg)]">
                      {isEn
                        ? "Book your next production or event coverage in Aden directly on WhatsApp."
                        : "احجز تغطيتك القادمة في عدن مباشرة عبر واتساب."}
                    </p>
                  </div>
                  <div className="font-mono text-xl font-bold text-[var(--primary)]" dir="ltr">
                    +967 {whatsappClean}
                  </div>
                  <div>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 items-center rounded-full bg-[var(--primary)] px-6 text-sm font-bold text-white"
                    >
                      {isEn ? "Message Us →" : "راسلنا ←"}
                    </a>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-6 bg-[var(--card)] p-8 sm:p-12">
                  <div>
                    <h2 className="text-2xl font-extrabold sm:text-3xl">{isEn ? "Client Archive" : "أرشيف العملاء"}</h2>
                    <p className="mt-2 text-sm text-[var(--muted-fg)]">
                      {isEn
                        ? "Open your private photos & videos folder with your code or submit a verification request."
                        : "افتح مجلد صورك وفيديوهاتك برمزك الخاص أو قدّم طلب توثيق."}
                    </p>
                  </div>
                  <div>
                    <Link
                      href="/portal"
                      className="inline-flex h-11 items-center rounded-full bg-[var(--primary)] px-6 text-sm font-bold text-white"
                    >
                      {isEn ? "Client Portal →" : "بوابة العملاء ←"}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* ROUNDED BRAND FOOTER WITH HIDDEN ADMIN COPYRIGHT TRIGGER */}
      <footer className="mx-auto mb-6 max-w-[1280px] px-4 sm:px-8">
        <div className="rounded-[30px] bg-[var(--primary)] px-6 py-12 text-white sm:px-12">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <span className="inline-block rounded-full bg-[#000a19] px-4 py-2">
                <img src="/brand/photomedia-logo.png" alt="فوتوميديا" width={96} height={28} className="h-7 w-auto" />
              </span>
              <p className="mt-3 text-sm text-white/90">
                {isEn
                  ? "Cinema production, graduation, wedding & event coverage in Aden with a private cloud archive for every client."
                  : "فريق إنتاج مرئي وتغطية تخرجات وأعراس وفعاليات في عدن، مع أرشيف سحابي خاص لكل عميل."}
              </p>
            </div>
            <div>
              <h3 className="mb-3 text-sm font-bold">{isEn ? "Pages" : "صفحات"}</h3>
              <div className="flex flex-col gap-2 text-sm text-white/85">
                <Link href="/#hero" className="hover:text-white">{isEn ? "Home" : "الرئيسية"}</Link>
                <Link href="/#works" className="hover:text-white">{isEn ? "Works" : "أعمالنا"}</Link>
                <Link href="/#services" className="hover:text-white">{isEn ? "Services" : "خدماتنا"}</Link>
                <Link href="/#studio" className="hover:text-white">{isEn ? "Studio" : "الاستوديو"}</Link>
                <Link href="/#story" className="hover:text-white">{isEn ? "About Us" : "من نحن"}</Link>
              </div>
            </div>
            <div>
              <h3 className="mb-3 text-sm font-bold">{isEn ? "Cloud Services" : "الخدمات السحابية"}</h3>
              <div className="flex flex-col gap-2 text-sm text-white/85">
                <Link href="/portal" className="hover:text-white">{isEn ? "Client Portal" : "بوابة العملاء"}</Link>
                <Link href="/#workflow" className="hover:text-white">{isEn ? "Workflow" : "آلية عملنا"}</Link>
                <Link href="/#contact" className="hover:text-white">{isEn ? "Contact" : "تواصل"}</Link>
              </div>
            </div>
            <div>
              <h3 className="mb-3 text-sm font-bold">{isEn ? "Contact Us" : "تواصل معنا"}</h3>
              <div className="flex flex-col gap-2 text-sm text-white/85">
                {contacts.map((c) => (
                  <a key={c.label + c.value} href={c.url} target={c.url.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="hover:text-white">
                    {c.label}: <span dir="ltr">{c.value}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/25 pt-5 text-xs text-white/90">
            {/* Hidden Admin Entry inside Copyright Text */}
            <button
              type="button"
              onClick={() => router.push("/admin")}
              className="cursor-default select-none text-right hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {isEn
                ? "© 2026 Photomedia — Aden, Yemen. All rights reserved."
                : "© 2026 فوتوميديا — عدن، اليمن. جميع الحقوق محفوظة."}
            </button>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggleLang}
                aria-label={isEn ? "Switch to Arabic" : "التبديل إلى الإنجليزية"}
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/35 bg-black/20 px-3.5 text-xs font-bold text-white transition-colors hover:bg-black/35"
              >
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{lang === "ar" ? "English" : "العربية"}</span>
              </button>
              <span>{isEn ? "Aden · Yemen" : "عدن · اليمن"}</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Back to Top */}
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="العودة للأعلى"
          className="fixed bottom-6 left-6 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--primary)] text-white shadow-lg transition-transform hover:-translate-y-1"
        >
          <ArrowUp className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
