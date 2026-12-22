import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { execSql, getSiteSettings, invalidateSettingsCache } from "@/lib/db";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  }
  return NextResponse.json({ settings: await getSiteSettings() });
}

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const allowedKeys = [
      "studio_name",
      "city",
      "whatsapp",
      "instagram",
      "tagline",
      "primary_color",
      "theme_json",
      "logo_variant",
      "content_json",
      "splash_enabled",
      "vault_view_mode",
      "portal_login_mode",
      "portal_phone_prompt_mode",
      "reviews_visible",
      "sections_json",
      "contacts_json",
      "stats_json",
      "services_json",
    ];

    for (const key of allowedKeys) {
      if (body[key] !== undefined) {
        const val = typeof body[key] === "string" ? body[key] : JSON.stringify(body[key]);
        await execSql(
          `INSERT INTO site_settings (key, value) VALUES (?, ?)
           ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
          [key, val]
        );
      }
    }

    invalidateSettingsCache();
    return NextResponse.json({ ok: true, settings: await getSiteSettings(true) });
  } catch (err) {
    console.error("Settings update error:", err);
    return NextResponse.json({ error: "تعذر حفظ الإعدادات." }, { status: 500 });
  }
}
