"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { InteractiveModel3D, type ModelPresetId } from "./InteractiveModel3D";
import { useLang } from "./LanguageProvider";

export interface ScrollServiceSlide {
  id: ModelPresetId;
  nleIndex: number;
  tag: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  chipsAr: string[];
  chipsEn: string[];
  bgImg: string;
  renderImg: string;
}

export const SCROLL_SERVICE_SLIDES: ScrollServiceSlide[] = [
  {
    id: "cloud-vault",
    nleIndex: 0,
    tag: "01 · EVENTS & ARCHIVE",
    titleAr: "تغطية الفعاليات والمناسبات",
    titleEn: "Events & Occasions Coverage",
    descAr:
      "تغطية ميدانية شاملة للفعاليات الكبرى والمؤتمرات والورش والافتتاحات بعدة كاميرات، مع أرشيف سحابي منظم لكل ضيف أو جهة.",
    descEn:
      "Full multi-camera coverage for flagship events, conferences, workshops, and grand openings with an organized cloud archive.",
    chipsAr: ["مؤتمرات", "ورش تدريبية", "افتتاحات", "بوابة أرشيف"],
    chipsEn: ["Conferences", "Workshops", "Grand Openings", "Cloud Archive"],
    bgImg: "/portfolio/services/events.jpg",
    renderImg: "/3d/cloud-vault.jpg",
  },
  {
    id: "graduation-cap",
    nleIndex: 2,
    tag: "02 · GRADUATIONS",
    titleAr: "حفلات التخرج",
    titleEn: "Graduation Ceremonies",
    descAr:
      "توثيق سينمائي كامل لدفع التخرج مع مجلد خاص ورمز دخول مستقل لكل خريج، وصلاحيات اختيارية لمجلد التفاصيل والتكريم العام.",
    descEn:
      "Complete cinematic graduation coverage with a private folder and personal access code for every graduate plus optional shared folders.",
    chipsAr: ["رمز لكل خريج", "مجلد التفاصيل", "تكريم عام ومشترك", "بطاقات QR"],
    chipsEn: ["Personal Code", "Details Folder", "Shared Honors", "QR Access Cards"],
    bgImg: "/portfolio/services/graduations.jpg",
    renderImg: "/3d/graduation-cap.jpg",
  },
  {
    id: "wedding-rings",
    nleIndex: 1,
    tag: "03 · WEDDINGS",
    titleAr: "تغطية الأعراس الفاخرة",
    titleEn: "Luxury Wedding Coverage",
    descAr:
      "تصوير سينمائي وفوتوغرافي راقٍ لحفلات الزفاف بخصوصية قصوى، وإضاءة دافئة تبرز جمال التفاصيل مع تسليم سحابي مشفّر للعائلة.",
    descEn:
      "Refined cinematic and editorial wedding photography with maximum privacy, warm studio lighting, and encrypted family delivery.",
    chipsAr: ["خصوصية قصوى", "إضاءة سينمائية", "ألبومات فاخرة", "أرشيف عائلي"],
    chipsEn: ["Full Privacy", "Cinema Lighting", "Luxury Albums", "Family Vault"],
    bgImg: "/portfolio/services/weddings.jpg",
    renderImg: "/3d/wedding-rings.jpg",
  },
  {
    id: "commercial-clapper",
    nleIndex: 6,
    tag: "04 · COMMERCIALS & CAMPAIGNS",
    titleAr: "الإعلانات والحملات التجارية",
    titleEn: "Commercials & Ad Campaigns",
    descAr:
      "إخراج إعلانات تجارية احترافية وإدارة الحملات الإعلانية الرقمية وتصميم الهويات الجرافيكية لرفع حضور علامتك ومبيعاتك.",
    descEn:
      "High-impact commercial film production, managed digital ad campaigns, and graphic design built to elevate brand growth.",
    chipsAr: ["إعلانات تجارية", "إدارة حملات", "تصميم جرافيكي", "موشن جرافيك"],
    chipsEn: ["Commercial Ads", "Campaign Management", "Graphic Design", "Motion Graphics"],
    bgImg: "/portfolio/services/commercials.jpg",
    renderImg: "/3d/commercial-clapper.jpg",
  },
  {
    id: "cinema-camera",
    nleIndex: 10,
    tag: "05 · VIDEO & BROADCAST",
    titleAr: "إنتاج الفيديو والبرامج والصوت",
    titleEn: "Video, TV Shows & Audio Studio",
    descAr:
      "إنتاج الفيديو المتكامل بدقة 4K، وتصوير برامج السوشل ميديا والتلفزيون والمقابلات، وهندسة الإنتاج الصوتي داخل الاستوديو.",
    descEn:
      "End-to-end 4K video production, social media & TV interview shows, and broadcast-grade audio engineering in our studio.",
    chipsAr: ["إنتاج الفيديو 4K", "برامج ومقابلات", "إنتاج صوتي", "تلوين سينمائي"],
    chipsEn: ["4K Video Production", "TV & Social Shows", "Audio Studio", "Color Grading"],
    bgImg: "/portfolio/services/tv-interviews.jpg",
    renderImg: "/3d/cinema-camera.jpg",
  },
  {
    id: "aerial-drone",
    nleIndex: 7,
    tag: "06 · PROJECTS & AERIAL",
    titleAr: "توثيق المشاريع والتصوير الجوي",
    titleEn: "Project Documentation & Aerial",
    descAr:
      "توثيق ميداني وجوي دقيق لمراحل تنفيذ المشاريع الهندسية والتنموية بلقطات درون 4K وتقارير مرئية جاهزة للعرض الرسمي.",
    descEn:
      "Precise field and aerial 4K drone documentation for architectural and development projects with executive visual reports.",
    chipsAr: ["توثيق المشاريع", "تصوير جوي 4K", "تقارير مرئية", "متابعة المراحل"],
    chipsEn: ["Project Docs", "4K Aerial Drone", "Visual Reports", "Milestone Tracking"],
    bgImg: "/portfolio/services/projects.jpg",
    renderImg: "/3d/aerial-drone.jpg",
  },
];

interface ServicesScrollStageProps {
  whatsappUrl: string;
  onActiveServiceChange?: (nleIndex: number) => void;
}

export function ServicesScrollStage({
  whatsappUrl,
  onActiveServiceChange,
}: ServicesScrollStageProps) {
  const { isEn } = useLang();
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [scrollAngle, setScrollAngle] = useState(0);
  const lastIdxRef = useRef(0);

  useEffect(() => {
    let raf = 0;

    const update = () => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const passed = Math.min(scrollable, Math.max(0, -rect.top));
      const p = passed / scrollable;

      setProgress(p);
      setScrollAngle(p * Math.PI * 6);

      const nextIdx = Math.min(
        SCROLL_SERVICE_SLIDES.length - 1,
        Math.floor(p * SCROLL_SERVICE_SLIDES.length)
      );

      if (nextIdx !== lastIdxRef.current) {
        lastIdxRef.current = nextIdx;
        setActiveIdx(nextIdx);
        onActiveServiceChange?.(SCROLL_SERVICE_SLIDES[nextIdx].nleIndex);
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [onActiveServiceChange]);

  const jumpToSlide = (idx: number) => {
    const track = trackRef.current;
    if (!track) return;
    const trackTop = track.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    const targetY = trackTop + (idx / SCROLL_SERVICE_SLIDES.length + 0.02) * scrollable;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  const activeSlide = SCROLL_SERVICE_SLIDES[activeIdx];

  return (
    <div ref={trackRef} className="relative mb-14 min-h-[340vh] lg:min-h-[420vh]">
      <div className="sticky top-[74px] flex min-h-[calc(100svh-86px)] flex-col justify-between overflow-hidden rounded-[28px] border border-white/10 bg-[#08080b] text-white shadow-[0_24px_80px_rgba(0,0,0,0.45)]">
        {/* Ambient Crossfading Real Service Photography Backdrop */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {SCROLL_SERVICE_SLIDES.map((s, idx) => (
            <img
              key={s.id}
              src={s.bgImg}
              alt=""
              className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                idx === activeIdx ? "scale-105 opacity-25" : "scale-115 opacity-0"
              }`}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-t from-[#08080b] via-[#08080b]/82 to-[#08080b]/70" />
          <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_45%,rgba(232,122,36,0.16),transparent_72%)]" />
        </div>

        {/* Top Progress Strip */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-black/35 px-5 py-3 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-[var(--primary)]" />
            <span className="font-mono text-xs font-bold tracking-wider text-[var(--primary)]" dir="ltr">
              {String(activeIdx + 1).padStart(2, "0")} / {String(SCROLL_SERVICE_SLIDES.length).padStart(2, "0")}
            </span>
            <span className="text-xs font-semibold text-white/70">
              {isEn ? "Interactive 3D Services Showcase" : "العرض التقديمي التفاعلي 3D للخدمات"}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {SCROLL_SERVICE_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                aria-label={isEn ? s.titleEn : s.titleAr}
                onClick={() => jumpToSlide(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === activeIdx
                    ? "w-8 bg-[var(--primary)]"
                    : "w-2 bg-white/25 hover:bg-white/50"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Center Split-Slide Choreography Stage */}
        <div className="relative z-10 grid flex-1 grid-cols-1 items-center gap-6 px-5 py-6 sm:px-10 lg:grid-cols-12 lg:gap-10">
          {/* TEXT COLUMN: Slides left/right with fade on transition */}
          <div className="relative min-h-[260px] lg:col-span-6 lg:min-h-[340px]">
            {SCROLL_SERVICE_SLIDES.map((slide, idx) => {
              const isActive = idx === activeIdx;
              const isPast = idx < activeIdx;
              const slideTransform = isActive
                ? "translate-x-0 opacity-100 blur-0 pointer-events-auto"
                : isPast
                  ? isEn
                    ? "-translate-x-16 opacity-0 blur-[4px] pointer-events-none"
                    : "translate-x-16 opacity-0 blur-[4px] pointer-events-none"
                  : isEn
                    ? "translate-x-16 opacity-0 blur-[4px] pointer-events-none"
                    : "-translate-x-16 opacity-0 blur-[4px] pointer-events-none";

              return (
                <div
                  key={slide.id}
                  aria-hidden={!isActive}
                  className={`absolute inset-0 flex flex-col justify-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${slideTransform}`}
                >
                  <span
                    dir="ltr"
                    className="inline-flex w-fit items-center rounded-full border border-[var(--primary)]/40 bg-[var(--primary)]/15 px-3.5 py-1 font-mono text-[11px] font-bold tracking-wider text-[var(--primary)]"
                  >
                    {slide.tag}
                  </span>
                  <h3 className="mt-4 text-2xl font-extrabold leading-tight text-white sm:text-4xl lg:text-[42px]">
                    {isEn ? slide.titleEn : slide.titleAr}
                  </h3>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#c9c0b8] sm:text-base">
                    {isEn ? slide.descEn : slide.descAr}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {(isEn ? slide.chipsEn : slide.chipsAr).map((chip) => (
                      <span
                        key={chip}
                        className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-bold text-white/90"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 items-center rounded-full bg-[var(--primary)] px-6 text-xs font-bold text-white shadow-lg transition-transform hover:-translate-y-0.5 sm:text-sm"
                    >
                      {isEn ? "Book This Service →" : "احجز هذه الخدمة ←"}
                    </a>
                    <span className="inline-flex items-center gap-1.5 text-xs text-white/60">
                      <ChevronDown className="h-4 w-4 animate-bounce text-[var(--primary)]" aria-hidden="true" />
                      <span>
                        {activeIdx < SCROLL_SERVICE_SLIDES.length - 1
                          ? isEn
                            ? "Scroll down for next service"
                            : "اسحب للأسفل للخدمة التالية"
                          : isEn
                            ? "Continue scrolling to all 14 services"
                            : "تابع السحب لاستعراض جميع الخدمات الـ 14"}
                      </span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 3D INTERACTIVE STAGE COLUMN: Opposite horizontal slide + live scroll-driven 3D rotation */}
          <div className="relative lg:col-span-6">
            <div
              key={activeSlide.id}
              className="animate-[navin_0.65s_cubic-bezier(0.22,1,0.36,1)]"
            >
              <InteractiveModel3D
                preset={activeSlide.id}
                title={isEn ? activeSlide.titleEn : activeSlide.titleAr}
                scrollAngle={scrollAngle}
                subtitle={
                  isEn
                    ? "Auto-rotates as you scroll · Drag to inspect 360° or load your Cinema 4D .glb"
                    : "يتحرك تلقائياً مع السحب للأسفل · اسحب للتدوير 360° أو جرّب ملف GLB من Cinema 4D"
                }
              />
            </div>

            {/* Subtle real 3D studio render preview badge in corner */}
            <div className="mt-3 flex items-center justify-between gap-2 overflow-x-auto pb-1">
              {SCROLL_SERVICE_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => jumpToSlide(idx)}
                  className={`flex shrink-0 items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition-all ${
                    idx === activeIdx
                      ? "border-[var(--primary)] bg-[var(--primary)]/20 text-white"
                      : "border-white/10 bg-white/5 text-white/60 hover:border-white/25 hover:text-white"
                  }`}
                >
                  <img
                    src={s.renderImg}
                    alt=""
                    width={28}
                    height={28}
                    className="h-7 w-7 rounded-md object-cover bg-black"
                  />
                  <span className="hidden sm:inline">{isEn ? s.titleEn : s.titleAr}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Scrub Bar */}
        <div className="relative z-20 h-1.5 w-full bg-white/10">
          <div
            className="h-full bg-[var(--primary)] transition-all duration-100"
            style={{ width: `${Math.max(4, progress * 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
