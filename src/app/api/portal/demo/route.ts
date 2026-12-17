import { NextResponse } from "next/server";
import { getSiteSettings } from "@/lib/db";

// Fictional non-real demo preview credentials (never exposes any real student!)
export async function GET() {
  const settings = await getSiteSettings();
  return NextResponse.json({
    code: "PM-DEMO-2026",
    nameHint: "مستخدم تجريبي للمعاينة",
    phoneHint: "770000000",
    loginMode: settings.portal_login_mode || "identity_students_code_specials",
  });
}
