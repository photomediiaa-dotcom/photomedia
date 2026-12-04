import type { Metadata, Viewport } from "next";
import { Alexandria, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { getSiteSettings } from "@/lib/db";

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
  icons: {
    icon: "/brand/photomedia-logo.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#5569f5",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let primaryColor = "#5569f5";
  try {
    const s = await getSiteSettings();
    if (s.primary_color) primaryColor = s.primary_color;
  } catch {
    // fallback default
  }

  return (
    <html
      lang="ar"
      dir="rtl"
      data-theme="light"
      className={`${alexandria.variable} ${jetbrainsMono.variable}`}
      style={{ ["--primary" as string]: primaryColor }}
    >
      <body className="min-h-screen antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:right-4 focus:z-[200] focus:rounded-full focus:bg-[var(--primary)] focus:px-5 focus:py-2.5 focus:text-sm focus:font-bold focus:text-white"
        >
          الانتقال إلى المحتوى الرئيسي
        </a>
        {children}
      </body>
    </html>
  );
}
