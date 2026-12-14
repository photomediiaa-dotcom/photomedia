import { NextResponse } from "next/server";

// Fictional non-real demo preview credentials (never exposes any real student!)
export async function GET() {
  return NextResponse.json({
    code: "PM-DEMO-2026",
    nameHint: "مستخدم تجريبي للمعاينة",
    phoneHint: "770000000",
  });
}
