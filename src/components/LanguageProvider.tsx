"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type Lang = "ar" | "en";
export type LogoVariant = "new" | "old";

interface LanguageContextValue {
  lang: Lang;
  setLang: (next: Lang) => void;
  toggleLang: () => void;
  isEn: boolean;
  logoVariant: LogoVariant;
  setLogoVariant: (next: LogoVariant) => void;
  logoSrc: string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "ar",
  setLang: () => {},
  toggleLang: () => {},
  isEn: false,
  logoVariant: "new",
  setLogoVariant: () => {},
  logoSrc: "/brand/photomedia-logo-new.png",
});

export function LanguageProvider({
  children,
  initialLogoVariant = "new",
}: {
  children: React.ReactNode;
  initialLogoVariant?: LogoVariant;
}) {
  const [lang, setLangState] = useState<Lang>("ar");
  const [logoVariant, setLogoVariant] = useState<LogoVariant>(initialLogoVariant);

  useEffect(() => {
    const saved = localStorage.getItem("pm_lang");
    if (saved === "en" || saved === "ar") {
      setLangState(saved);
      document.documentElement.lang = saved;
      document.documentElement.dir = saved === "en" ? "ltr" : "rtl";
    }
  }, []);

  const setLang = (next: Lang) => {
    setLangState(next);
    localStorage.setItem("pm_lang", next);
    document.documentElement.lang = next;
    document.documentElement.dir = next === "en" ? "ltr" : "rtl";
  };

  const toggleLang = () => setLang(lang === "ar" ? "en" : "ar");
  const logoSrc =
    logoVariant === "old"
      ? "/brand/photomedia-logo-old.png"
      : "/brand/photomedia-logo-new.png";

  useEffect(() => {
    let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = logoSrc;
  }, [logoSrc]);

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        isEn: lang === "en",
        logoVariant,
        setLogoVariant,
        logoSrc,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  return useContext(LanguageContext);
}
