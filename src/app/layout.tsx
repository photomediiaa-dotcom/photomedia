import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Noto_Kufi_Arabic } from "next/font/google";
import "./globals.css";
import { getSiteSettings } from "@/lib/db";
import { buildThemeCss, DEFAULT_THEME_CONFIG, normalizeThemeConfig } from "@/lib/theme";
import { LanguageProvider } from "@/components/LanguageProvider";

const notoKufi = Noto_Kufi_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-kufi",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "https://photomedia-sgkr.vercel.app");

export async function generateMetadata(): Promise<Metadata> {
  let isOld = false;
  try {
    const s = await getSiteSettings();
    if (s.logo_variant === "old") isOld = true;
  } catch {
    // fallback default
  }

  const iconUrl = isOld ? "/brand/photomedia-logo-old.png" : "/brand/photomedia-logo-new.png";
  const coverUrl = isOld ? "/brand/og-cover-old.png" : "/brand/og-cover.png";

  return {
    metadataBase: new URL(siteUrl),
    title: "فوتو ميديا | PHOTO MEDIA — الصورة تحكي القصة",
    description:
      "فريق فوتوميديا المتكامل في عدن لتغطية الفعاليات والأعراس وحفلات التخرج والمؤتمرات، الإعلانات التجارية، إنتاج الفيديو والموشن جرافيك والصوت، وأرشيف العملاء السحابي الآمن.",
    icons: {
      icon: iconUrl,
      shortcut: iconUrl,
      apple: iconUrl,
    },
    openGraph: {
      type: "website",
      locale: "ar_YE",
      siteName: "فوتو ميديا | PHOTO MEDIA",
      title: "فوتو ميديا | PHOTO MEDIA — الصورة تحكي القصة",
      description: "تغطية سينمائية وإنتاج إبداعي وأرشيف عملاء سحابي آمن في عدن.",
      images: [
        {
          url: coverUrl,
          width: 1200,
          height: 630,
          alt: "واجهة موقع فوتو ميديا | PHOTO MEDIA",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "فوتو ميديا | PHOTO MEDIA — الصورة تحكي القصة",
      description: "تغطية سينمائية وإنتاج إبداعي وأرشيف عملاء سحابي آمن في عدن.",
      images: [coverUrl],
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#ff6b00",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let themeCss = buildThemeCss(DEFAULT_THEME_CONFIG);
  let logoVariant: "new" | "old" = "new";
  try {
    const s = await getSiteSettings();
    const cfg = normalizeThemeConfig(s.theme_json, s.primary_color);
    themeCss = buildThemeCss(cfg);
    if (s.logo_variant === "old") logoVariant = "old";
  } catch {
    // fallback default
  }

  return (
    <html
      lang="ar"
      dir="rtl"
      data-theme="dark"
      className={`${notoKufi.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <style id="pm-custom-theme" dangerouslySetInnerHTML={{ __html: themeCss }} />
      </head>
      <body className="min-h-screen antialiased selection:bg-[#FF6B00]/25">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:right-4 focus:z-[200] focus:rounded-full focus:bg-[var(--primary)] focus:px-5 focus:py-2.5 focus:text-sm focus:font-bold focus:text-white"
        >
          الانتقال إلى المحتوى الرئيسي
        </a>
        <LanguageProvider initialLogoVariant={logoVariant}>{children}</LanguageProvider>
      </body>
    </html>
  );
}
