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
}

const FALLBACK_SECTIONS: NavSectionItem[] = [
  { id: "hero", navLabel: "الرئيسية", visible: true },
  { id: "works", navLabel: "أعمالنا", visible: true },
  { id: "services", navLabel: "خدماتنا", visible: true },
  { id: "studio", navLabel: "الاستوديو", visible: true },
  { id: "story", navLabel: "من نحن", visible: true },
  { id: "contact", navLabel: "تواصل", visible: true },
];

const EN_NAV_MAP: Record<string, string> = {
  hero: "Home",
  works: "Works",
  services: "Services",
  studio: "Studio",
  story: "About",
  contact: "Contact",
};

export function Navbar({ solid = false, sections = FALLBACK_SECTIONS }: NavbarProps) {
  const { lang, toggleLang, isEn } = useLang();
  const [scrolled, setScrolled] = useState(solid);
  const [dark, setDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("pm_theme");
    if (saved === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
      setDark(true);
    }
    if (solid) {
      setScrolled(true);
      return;
    }
    const onScroll = () => setScrolled(window.scrollY > 56);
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
    (s) => s.visible && ["hero", "works", "services", "studio", "story", "contact"].includes(s.id)
  );

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 h-[68px] transition-colors duration-300 ${
        scrolled
          ? "border-b border-[var(--border)] bg-[var(--background)]/90 text-[var(--foreground)] backdrop-blur-md"
          : "bg-transparent text-white"
      }`}
    >
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-8">
        <Link
          href="/"
          aria-label="فوتوميديا الرئيسية"
          className="inline-flex items-center rounded-full border border-white/15 bg-[#000a19] px-4 py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
        >
          <img
            src="/brand/photomedia-logo.png"
            alt="شعار فوتوميديا"
            width={92}
            height={28}
            className="h-7 w-auto object-contain"
          />
        </Link>

        <nav aria-label="التنقل الرئيسي" className="hidden items-center gap-1 md:flex">
          {visibleNav.map((item) => (
            <Link
              key={item.id}
              href={`/#${item.id}`}
              className="rounded-xl px-3.5 py-2 text-sm font-medium opacity-85 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            >
              {isEn ? EN_NAV_MAP[item.id] || item.navLabel : item.navLabel}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/portal"
            className="inline-flex h-10 items-center justify-center rounded-full bg-[var(--primary)] px-4 text-xs font-bold text-white shadow-md transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:px-5 sm:text-sm"
          >
            {isEn ? "Client Portal" : "بوابة العملاء"}
          </Link>
          <button
            type="button"
            onClick={toggleLang}
            aria-label={isEn ? "Switch to Arabic" : "التبديل إلى الإنجليزية"}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-current/25 px-3 text-xs font-bold transition-colors hover:border-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          >
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === "ar" ? "EN" : "عربي"}</span>
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={dark ? (isEn ? "Switch to light mode" : "تفعيل الوضع النهاري") : (isEn ? "Switch to dark mode" : "تفعيل الوضع الليلي")}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-current/25 transition-colors hover:border-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          >
            {dark ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-current/25 md:hidden"
          >
            {menuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="mx-3 mt-2 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3 text-[var(--foreground)] shadow-xl md:hidden">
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
