import type { Metadata, Viewport } from "next";
import { Alexandria, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { getSiteSettings } from "@/lib/db";
import { buildThemeCss, DEFAULT_THEME_CONFIG, normalizeThemeConfig } from "@/lib/theme";
import { LanguageProvider } from "@/components/LanguageProvider";

const alexandria = Alexandria({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-alexandria",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "فوتوميديا | Photomedia — الرئيسية",
  description:
    "فريق فوتوميديا للإنتاج السينمائي، التصوير الفوتوغرافي، تغطية حفلات التخرج والأعراس، وأرشيف العملاء السحابي الآمن في عدن.",
};

export const viewport: Viewport = {
  themeColor: "#c85d0e",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let themeCss = buildThemeCss(DEFAULT_THEME_CONFIG);
  try {
    const s = await getSiteSettings();
    const cfg = normalizeThemeConfig(s.theme_json, s.primary_color);
    themeCss = buildThemeCss(cfg);
  } catch {
    // fallback default
  }

  return (
    <html
      lang="ar"
      dir="rtl"
      data-theme="light"
      className={`${alexandria.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <style id="pm-custom-theme" dangerouslySetInnerHTML={{ __html: themeCss }} />
      </head>
      <body className="min-h-screen antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:right-4 focus:z-[200] focus:rounded-full focus:bg-[var(--primary)] focus:px-5 focus:py-2.5 focus:text-sm focus:font-bold focus:text-white"
        >
          الانتقال إلى المحتوى الرئيسي
        </a>
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
