"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Globe, Menu, Moon, Sun, X } from "lucide-react";
import { useLang } from "./LanguageProvider";

export interface NavSectionItem {
  id: string;
  navLabel: string;
  visible: boolean;
}

interface NavbarProps {
  solid?: boolean;
  sections?: NavSectionItem[];
  activeSection?: string;
}

const FALLBACK_SECTIONS: NavSectionItem[] = [
  { id: "hero", navLabel: "الرئيسية", visible: true },
  { id: "services", navLabel: "خدماتنا", visible: true },
  { id: "works", navLabel: "الأعمال", visible: true },
  { id: "portalshow", navLabel: "الأرشيف", visible: true },
  { id: "story", navLabel: "من نحن", visible: true },
  { id: "contact", navLabel: "تواصل", visible: true },
];

const EN_NAV_MAP: Record<string, string> = {
  hero: "Home",
  services: "Services",
  features: "Features",
  works: "Works",
  portalshow: "Portal",
  calculator: "Quote",
  story: "About",
  contact: "Contact",
};

export function Navbar({
  solid = false,
  sections = FALLBACK_SECTIONS,
  activeSection = "hero",
}: NavbarProps) {
  const { lang, toggleLang, isEn, logoSrc } = useLang();
  const [dark, setDark] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const saved = localStorage.getItem("pm_theme");
    const isDarkInit = saved ? saved === "dark" : true;
    document.documentElement.setAttribute("data-theme", isDarkInit ? "dark" : "light");
    setDark(isDarkInit);

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [solid]);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.setAttribute("data-theme", next ? "dark" : "light");
    localStorage.setItem("pm_theme", next ? "dark" : "light");
  }

  const visibleNav = sections.filter(
    (s) =>
      s.visible &&
      ["hero", "services", "features", "works", "portalshow", "calculator", "story", "contact"].includes(s.id)
  );

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[var(--border)] bg-[var(--background)]/85 text-[var(--foreground)] backdrop-blur-xl transition-colors duration-300">
      <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-8">
        <Link
          href="/"
          aria-label="فوتو ميديا الرئيسية"
          className="inline-flex shrink-0 items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
        >
          <span
            className={`inline-flex items-center rounded-xl px-2.5 py-1 transition-colors ${
              dark ? "bg-transparent p-0" : "bg-[#111015] shadow-xs"
            }`}
          >
            <img
              src={logoSrc}
              alt="شعار فوتوميديا PHOTO MEDIA"
              width={104}
              height={40}
              className="h-9 w-auto object-contain sm:h-10"
              style={{ filter: "drop-shadow(0 4px 12px rgba(255,107,0,0.28))" }}
            />
          </span>
        </Link>

        <nav aria-label={isEn ? "Main Navigation" : "التنقل الرئيسي"} className="hidden items-center gap-5 lg:flex">
          {visibleNav.map((item) => (
            <Link
              key={item.id}
              href={`/#${item.id}`}
              className={`nav-link whitespace-nowrap text-xs font-semibold xl:text-sm ${
                activeSection === item.id
                  ? "active"
                  : "text-[var(--muted-fg)] hover:text-[var(--foreground)]"
              }`}
            >
              {isEn ? EN_NAV_MAP[item.id] || item.navLabel : item.navLabel}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleLang}
            aria-label={isEn ? "Switch to Arabic" : "التبديل إلى الإنجليزية"}
            className="adaptive-glass inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          >
            <Globe className="h-3.5 w-3.5 text-[#ff6b00]" aria-hidden="true" />
            <span>{lang === "ar" ? "EN" : "عربي"}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              dark
                ? isEn
                  ? "Switch to light mode"
                  : "تفعيل الوضع النهاري"
                : isEn
                  ? "Switch to dark mode"
                  : "تفعيل الوضع الليلي"
            }
            className="adaptive-glass inline-flex h-10 w-10 items-center justify-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          >
            {dark ? (
              <Sun className="h-4 w-4 text-[#ff8533]" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-[#8b35f6]" aria-hidden="true" />
            )}
          </button>

          <Link
            href="/portal"
            className="gradient-btn inline-flex h-10 items-center justify-center rounded-xl px-4 text-xs font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] sm:px-5 sm:text-sm"
          >
            {isEn ? "Client Portal" : "بوابة العملاء"}
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            className="adaptive-glass inline-flex h-10 w-10 items-center justify-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] lg:hidden"
          >
            {menuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Optical Gradient Scroll Progress Line */}
      <div className="h-[2px] w-full bg-transparent">
        <div
          className="h-full bg-gradient-to-l from-[#ff6b00] via-[#e05030] to-[#8b35f6] transition-[width] duration-75"
          style={{ width: `${scrollPct}%` }}
        />
      </div>

      {menuOpen && (
        <div className="adaptive-glass-glow mx-3 mt-2 rounded-2xl p-3 lg:hidden">
          <nav aria-label="قائمة الجوال" className="flex flex-col gap-1">
            {visibleNav.map((item) => (
              <Link
                key={item.id}
                href={`/#${item.id}`}
                onClick={() => setMenuOpen(false)}
                className="flex h-11 items-center rounded-xl px-3 text-sm font-semibold hover:bg-[var(--muted)]"
              >
                {isEn ? EN_NAV_MAP[item.id] || item.navLabel : item.navLabel}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
