import { NextResponse } from "next/server";
import { getSiteSettings, queryAll } from "@/lib/db";

export async function GET() {
  const settings = await getSiteSettings();
  const archives = await queryAll(
    `SELECT a.id, a.title, a.slug, a.event_date, a.location,
            (SELECT COUNT(*) FROM students s WHERE s.archive_id = a.id) as student_count
     FROM archives a WHERE a.is_active = 1 ORDER BY a.id DESC`
  );

  return NextResponse.json({
    studioName: settings.studio_name || "فوتوميديا | Photomedia",
    city: settings.city || "عدن، اليمن",
    whatsapp: settings.whatsapp || "770697976",
    instagram: settings.instagram || "https://www.instagram.com/hassanfilmmaker/",
    primaryColor: settings.primary_color || "#5569f5",
    splashEnabled: settings.splash_enabled !== "0",
    archives,
  });
}
